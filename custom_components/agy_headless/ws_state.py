"""Live WebSocket state push, refresh, and node-priority commands."""

from __future__ import annotations

import time
from collections.abc import Callable
from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import Event, HomeAssistant, callback

from .cluster_ops import async_refresh_all_nodes
from .const import CONF_NODE_PRIORITY, DOMAIN
from .exceptions import AgyHeadlessError

_DEBOUNCE_SEC = 0.25


def _get_runtime(hass: HomeAssistant, entry_id: str) -> Any | None:
    rt = hass.data.get(DOMAIN, {}).get(entry_id)
    if rt is None or str(entry_id).startswith("_") or not hasattr(rt, "client"):
        return None
    return rt


@websocket_api.websocket_command(
    cast(Any, {vol.Required("type"): "agy_headless/subscribe_state"})
)
@callback
def ws_subscribe_state(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Push debounced state_changed updates plus account/ToS/resume events."""
    msg_id = msg["id"]
    unsubs: list[Any] = []
    pending_handle: list[Any] = [None]
    closed = [False]

    def _send(payload: dict[str, Any]) -> None:
        if closed[0]:
            return
        try:
            connection.send_message(websocket_api.event_message(msg_id, payload))
        except Exception:  # noqa: BLE001
            closed[0] = True

    @callback
    def _flush_state() -> None:
        pending_handle[0] = None
        _send({"type": "state_changed", "ts": int(time.time())})

    @callback
    def _schedule_state() -> None:
        if closed[0] or pending_handle[0] is not None:
            return
        loop = getattr(hass, "loop", None)
        if loop is not None and hasattr(loop, "call_later"):
            pending_handle[0] = loop.call_later(_DEBOUNCE_SEC, _flush_state)
        else:
            _flush_state()

    entries = hass.data.get(DOMAIN, {})
    if isinstance(entries, dict):
        for eid, rt in entries.items():
            if str(eid).startswith("_") or rt is None:
                continue
            for attr in ("quota_coordinator", "health_coordinator"):
                coord = getattr(rt, attr, None)
                if coord is not None and hasattr(coord, "async_add_listener"):
                    unsubs.append(coord.async_add_listener(_schedule_state))

    def _forward(ev_type: str) -> Callable[[Event], None]:
        @callback
        def _handler(event: Event) -> None:
            _send({"type": ev_type, "data": dict(event.data or {})})
            _schedule_state()

        return _handler

    bus = getattr(hass, "bus", None)
    if bus is not None and hasattr(bus, "async_listen"):
        for ev in (
            "account_switched",
            "resume_failed",
            "tos_alert",
            "account_reactivated",
        ):
            unsubs.append(bus.async_listen(f"{DOMAIN}_{ev}", _forward(ev)))

    @callback
    def _unsub() -> None:
        closed[0] = True
        handle = pending_handle[0]
        pending_handle[0] = None
        if handle is not None and hasattr(handle, "cancel"):
            handle.cancel()
        for fn in unsubs:
            if callable(fn):
                fn()
        unsubs.clear()

    connection.subscriptions[msg_id] = _unsub
    connection.send_result(msg_id, {"subscribed": True})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/refresh_node",
            vol.Required("entry_id"): str,
            vol.Optional("force", default=False): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_refresh_node(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Fast cached coordinator refresh (or optional live probe) on one node."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    force = bool(msg.get("force", False))
    try:
        if force and hasattr(rt.client, "async_force_quota_probe"):
            await rt.client.async_force_quota_probe()
        if hasattr(rt.quota_coordinator, "async_force_refresh"):
            await rt.quota_coordinator.async_force_refresh()
        elif hasattr(rt.quota_coordinator, "async_request_refresh"):
            await rt.quota_coordinator.async_request_refresh()
        if hasattr(rt.health_coordinator, "async_refresh"):
            await rt.health_coordinator.async_refresh()
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    connection.send_result(msg["id"], {"ok": True, "entry_id": entry_id, "force": force})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/refresh_all",
            vol.Optional("force", default=False): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_refresh_all(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Refresh all configured nodes (cached fast refresh or live probe)."""
    res = await async_refresh_all_nodes(hass, force=bool(msg.get("force", False)))
    connection.send_result(msg["id"], res)


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/set_node_priority",
            vol.Required("entry_id"): str,
            vol.Required("priority"): vol.In(["low", "normal", "high"]),
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_node_priority(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Update a node's smart-switching priority (normal | high) in entry options."""
    entry_id = str(msg["entry_id"])
    prio = str(msg["priority"])
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    hass.config_entries.async_update_entry(
        entry, options={**dict(entry.options or {}), CONF_NODE_PRIORITY: prio}
    )
    connection.send_result(
        msg["id"], {"ok": True, "entry_id": entry_id, "priority": prio}
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/set_account_tier",
            vol.Required("email"): str,
            vol.Required("plan_tier"): vol.In(
                ["", "auto", "ultra", "pro", "pro_trial", "plus", "free"]
            ),
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_account_tier(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Persist a manual subscription tier override across HA pool and online nodes."""
    email = str(msg["email"]).strip()
    plan_tier = str(msg["plan_tier"]).strip().lower()
    synced: list[str] = []
    errors: dict[str, str] = {}
    saved_pool = False
    for eid, rt in hass.data.get(DOMAIN, {}).items():
        if str(eid).startswith("_") or not hasattr(rt, "quota_coordinator"):
            continue
        pool = getattr(rt.quota_coordinator, "_account_pool", None)
        if pool is not None and hasattr(pool, "set_account_tier"):
            pool.set_account_tier(email, plan_tier, source="manual")
            save_cb = getattr(rt.quota_coordinator, "_save_pool_cb", None)
            if not saved_pool and callable(save_cb):
                await save_cb()
                saved_pool = True
        if hasattr(rt.client, "async_set_account_tier"):
            try:
                await rt.client.async_set_account_tier(email, plan_tier or "auto")
                synced.append(str(eid))
            except Exception as err:  # noqa: BLE001
                errors[str(eid)] = str(err)
    connection.send_result(
        msg["id"],
        {
            "ok": True,
            "email": email,
            "plan_tier": plan_tier or "auto",
            "synced_nodes": synced,
            "errors": errors,
        },
    )


def async_register_state_ws(hass: HomeAssistant) -> None:
    """Register live state push, refresh, priority, and tier WS commands."""
    for cmd in (
        ws_subscribe_state,
        ws_refresh_node,
        ws_refresh_all,
        ws_set_node_priority,
        ws_set_account_tier,
    ):
        websocket_api.async_register_command(hass, cmd)
