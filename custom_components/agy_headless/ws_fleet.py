"""WebSocket commands for unified Fleet Command Center sessions and actions."""

from __future__ import annotations

from typing import Any, cast
from urllib.parse import quote

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .fleet_sessions import FleetSessionTracker, async_collect_fleet_sessions


def _get_tracker(hass: HomeAssistant) -> FleetSessionTracker:
    store = hass.data.setdefault(DOMAIN, {})
    tracker = store.get("_fleet_tracker")
    if not isinstance(tracker, FleetSessionTracker):
        tracker = FleetSessionTracker(hass)
        store["_fleet_tracker"] = tracker
    return tracker


def _resolve_rt(hass: HomeAssistant, entry_id: str | None) -> Any:
    entries = hass.data.get(DOMAIN, {})
    if entry_id:
        rt = entries.get(entry_id)
        return rt if rt is not None and hasattr(rt, "client") else None
    for eid, rt in entries.items():
        if not str(eid).startswith("_") and hasattr(rt, "client"):
            return rt
    return None


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/fleet_sessions",
            vol.Optional("include_archived", default=False): bool,
            vol.Optional("q", default=""): str,
            vol.Optional("project", default=""): str,
            vol.Optional("source", default=""): str,
            vol.Optional("limit", default=200): int,
        },
    )
)
@websocket_api.async_response
async def ws_fleet_sessions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return unified multi-node + Paseo + Hermes sessions with triage counts."""
    data = await async_collect_fleet_sessions(
        hass,
        include_archived=bool(msg.get("include_archived", False)),
        query=str(msg.get("q") or ""),
        project=str(msg.get("project") or ""),
        source=str(msg.get("source") or ""),
        limit=int(msg.get("limit") or 200),
    )
    connection.send_result(msg["id"], {"ok": True, **data})


@websocket_api.websocket_command(
    cast(Any, {vol.Required("type"): "agy_headless/subscribe_fleet"})
)
@callback
def ws_subscribe_fleet(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Subscribe to live fleet_sessions_delta push frames."""
    tracker = _get_tracker(hass)
    sub_id = msg["id"]

    def _push(payload: dict[str, Any]) -> None:
        connection.send_message(websocket_api.event_message(sub_id, payload))

    unsub = tracker.add_subscriber(_push)
    connection.subscriptions[sub_id] = unsub
    connection.send_result(sub_id)


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/answer_session",
            vol.Required("session_id"): str,
            vol.Optional("entry_id"): str,
            vol.Optional("source"): str,
            vol.Optional("text"): str,
            vol.Optional("option_indices"): list,
            vol.Optional("approve"): bool,
            vol.Optional("mode"): str,
            vol.Optional("model"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_answer_session(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Answer, approve, or steer a session across any fleet node."""
    from urllib.parse import quote

    sid = str(msg["session_id"]).strip()
    if not sid:
        connection.send_result(msg["id"], {"ok": False, "error": "invalid_session_id"})
        return
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    body: dict[str, Any] = {}
    for key in ("text", "option_indices", "approve", "mode", "model"):
        if key in msg and msg[key] is not None:
            body[key] = msg[key]
    try:
        res = await rt.client.async_scrum_request("POST", f"api/sessions/{quote(sid, safe='')}/answer", payload=body)
        if not isinstance(res, dict) or not res.get("ok", True):
            fallback_text = str(body.get("text") or "").strip()
            if not fallback_text and "approve" in body:
                fallback_text = "Approved." if body["approve"] else "Rejected."
            if fallback_text:
                res = await rt.client.async_run_prompt(fallback_text, session_id=sid, model=body.get("model"))
        ok = isinstance(res, dict) and bool(res.get("ok", True))
        if ok:
            hass.bus.async_fire(f"{DOMAIN}_session_resolved", {"session_id": sid, "entry_id": msg.get("entry_id") or ""})
        connection.send_result(msg["id"], {"ok": ok, **(res if isinstance(res, dict) else {})})
    except Exception as err:  # noqa: BLE001
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/session_lifecycle",
            vol.Required("session_id"): str,
            vol.Required("action"): vol.In(
                ["pin", "unpin", "archive", "unarchive", "mute", "unmute", "cancel", "compact", "handoff", "delete", "rename"]
            ),
            vol.Optional("entry_id"): str,
            vol.Optional("source"): str,
            vol.Optional("target"): str,
            vol.Optional("title"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_session_lifecycle(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Run lifecycle operations (pin/archive/mute/cancel/compact/handoff/delete/rename)."""
    sid = str(msg["session_id"]).strip()
    if not sid:
        connection.send_result(msg["id"], {"ok": False, "error": "session_id_required"})
        return
    sid_q = quote(sid, safe="")
    action = str(msg["action"])
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    try:
        if action in ("pin", "unpin"):
            res = await rt.client.async_scrum_request("PATCH", f"api/sessions/{sid_q}", payload={"pinned": action == "pin"})
        elif action in ("archive", "unarchive"):
            res = await rt.client.async_scrum_request("PATCH", f"api/sessions/{sid_q}", payload={"archived": action == "archive"})
            tracker = _get_tracker(hass)
            if action == "archive":
                tracker.mark_archived(sid)
            else:
                tracker.unmark_archived(sid)
        elif action in ("mute", "unmute"):
            res = await rt.client.async_scrum_request("PATCH", f"api/sessions/{sid_q}", payload={"muted": action == "mute"})
        elif action == "rename":
            res = await rt.client.async_scrum_request("PATCH", f"api/sessions/{sid_q}", payload={"title": str(msg.get("title") or "")})
        elif action == "cancel":
            res = await rt.client.async_scrum_request("POST", f"api/sessions/{sid_q}/cancel")
        elif action == "compact":
            res = await rt.client.async_compact_session(sid)
        elif action == "handoff":
            res = await rt.client.async_scrum_request("POST", f"api/sessions/{sid_q}/handoff", payload={"target": str(msg.get("target") or "paseo")})
        else:
            res = await rt.client.async_scrum_request("DELETE", f"api/sessions/{sid_q}")
        connection.send_result(msg["id"], {"ok": True, **(res if isinstance(res, dict) else {})})
    except Exception as err:  # noqa: BLE001
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


def async_register_fleet_ws(hass: HomeAssistant) -> None:
    """Register Fleet Command Center WS commands."""
    for cmd in (ws_fleet_sessions, ws_subscribe_fleet, ws_answer_session, ws_session_lifecycle):
        websocket_api.async_register_command(hass, cmd)
