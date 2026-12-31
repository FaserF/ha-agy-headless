"""Fleet Admin Control Center WebSocket commands for Antigravity Headless."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import CONF_CLUSTER_ENABLED, CONF_IS_PRIMARY_NODE, DOMAIN
from .exceptions import AgyHeadlessError


def _get_runtime(hass: HomeAssistant, entry_id: str) -> Any | None:
    entries = hass.data.get(DOMAIN, {})
    rt = entries.get(entry_id)
    if rt is None or str(entry_id).startswith("_"):
        return None
    return rt


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/node_settings_get",
            vol.Required("entry_id"): str,
        },
    )
)
@websocket_api.async_response
async def ws_node_settings_get(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Fetch live CLI settings, plugins, skills, MCP servers, and node options."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    try:
        res = await rt.client.async_get_settings()
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    entry = hass.config_entries.async_get_entry(entry_id)
    cluster_enabled = bool(
        (entry.options if entry else {}).get(
            CONF_CLUSTER_ENABLED,
            (entry.data if entry else {}).get(CONF_CLUSTER_ENABLED, True),
        )
    )
    is_primary_node = bool(
        (entry.options if entry else {}).get(
            CONF_IS_PRIMARY_NODE,
            (entry.data if entry else {}).get(CONF_IS_PRIMARY_NODE, False),
        )
    )
    connection.send_result(
        msg["id"],
        {
            "ok": True,
            "entry_id": entry_id,
            "title": entry.title if entry else entry_id,
            "cluster_enabled": cluster_enabled,
            "is_primary_node": is_primary_node,
            **(res if isinstance(res, dict) else {}),
        },
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/node_settings_set",
            vol.Required("entry_id"): str,
            vol.Required("patch"): dict,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_node_settings_set(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Update CLI settings, plugins/skills, MCP actions, or cluster flag on a node."""
    entry_id = str(msg["entry_id"])
    patch = dict(msg["patch"] or {})
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry is not None and ("cluster_enabled" in patch or "is_primary_node" in patch):
        new_opts = dict(entry.options or {})
        if "cluster_enabled" in patch:
            new_opts[CONF_CLUSTER_ENABLED] = bool(patch["cluster_enabled"])
        if "is_primary_node" in patch:
            enable_primary = bool(patch["is_primary_node"])
            new_opts[CONF_IS_PRIMARY_NODE] = enable_primary
            if enable_primary:
                for other_id in list(hass.data.get(DOMAIN, {})):
                    if str(other_id).startswith("_") or other_id == entry_id:
                        continue
                    other = hass.config_entries.async_get_entry(str(other_id))
                    if other is not None and dict(other.options).get(
                        CONF_IS_PRIMARY_NODE
                    ):
                        hass.config_entries.async_update_entry(
                            other,
                            options={**other.options, CONF_IS_PRIMARY_NODE: False},
                        )
        hass.config_entries.async_update_entry(entry, options=new_opts)
    remote_patch = {
        k: v
        for k, v in patch.items()
        if k not in ("cluster_enabled", "is_primary_node")
    }
    if not remote_patch:
        connection.send_result(
            msg["id"], {"ok": True, "entry_id": entry_id, "result": {"ok": True}}
        )
        return
    try:
        res = await rt.client.async_update_settings(remote_patch)
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    connection.send_result(msg["id"], {"ok": True, "entry_id": entry_id, "result": res})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/node_rename",
            vol.Required("entry_id"): str,
            vol.Required("remote_name"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_node_rename(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Rename a node's `AGY_REMOTE_NAME` and synchronize its HA config entry title."""
    entry_id = str(msg["entry_id"])
    new_name = " ".join(str(msg["remote_name"]).strip().split())
    if not new_name:
        connection.send_error(
            msg["id"], "invalid_name", "remote_name must not be empty"
        )
        return
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    try:
        res = await rt.client.async_rename_node(new_name)
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry is not None:
        hass.config_entries.async_update_entry(entry, title=new_name)
    if hasattr(rt.health_coordinator, "async_request_refresh"):
        await rt.health_coordinator.async_request_refresh()
    connection.send_result(
        msg["id"],
        {"ok": True, "entry_id": entry_id, "remote_name": new_name, "result": res},
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/node_force_quota",
            vol.Required("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_node_force_quota(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Trigger an immediate live quota probe on the node and refresh HA coordinator."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    try:
        res = await rt.client.async_force_quota_probe()
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    if hasattr(rt.quota_coordinator, "async_force_refresh"):
        await rt.quota_coordinator.async_force_refresh()
    elif hasattr(rt.quota_coordinator, "async_request_refresh"):
        await rt.quota_coordinator.async_request_refresh()
    if hasattr(rt.health_coordinator, "async_refresh"):
        await rt.health_coordinator.async_refresh()
    connection.send_result(msg["id"], {"ok": True, "entry_id": entry_id, "quotas": res})


def _resolve_os_update_entity_id(hass: HomeAssistant, entry_id: str) -> str | None:
    try:
        from homeassistant.helpers import entity_registry as er

        return er.async_get(hass).async_get_entity_id(
            "update", DOMAIN, f"{entry_id}_os_system_update"
        )
    except Exception:
        return None


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/os_updates_check",
            vol.Required("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_os_updates_check(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Trigger an immediate OS & system package update check on a node."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    try:
        res = await rt.client.async_check_os_updates()
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    if hasattr(rt.health_coordinator, "async_request_refresh"):
        await rt.health_coordinator.async_request_refresh()
    connection.send_result(
        msg["id"], {"ok": True, "entry_id": entry_id, "os_updates": res}
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/os_updates_install",
            vol.Required("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_os_updates_install(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Trigger silent OS & system package upgrades via HA UpdateEntity (or direct client)."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    entity_id = _resolve_os_update_entity_id(hass, entry_id)
    if entity_id:
        try:
            await hass.services.async_call(
                "update", "install", {"entity_id": entity_id}, blocking=True
            )
            connection.send_result(
                msg["id"], {"ok": True, "entry_id": entry_id, "entity_id": entity_id}
            )
            return
        except Exception as err:
            connection.send_error(msg["id"], "install_failed", str(err))
            return
    try:
        res = await rt.client.async_install_os_updates()
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    if hasattr(rt.health_coordinator, "async_request_refresh"):
        await rt.health_coordinator.async_request_refresh()
    connection.send_result(
        msg["id"],
        {"ok": bool(res.get("ok", True)), "entry_id": entry_id, "os_updates": res},
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/os_updates_skip",
            vol.Required("entry_id"): str,
            vol.Optional("clear", default=False): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_os_updates_skip(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Skip or clear-skip the current pending OS update set on HA's UpdateEntity."""
    entry_id = str(msg["entry_id"])
    clear = bool(msg.get("clear", False))
    entity_id = _resolve_os_update_entity_id(hass, entry_id)
    if not entity_id:
        connection.send_error(
            msg["id"], "not_found", f"OS update entity not found for {entry_id}"
        )
        return
    service = "clear_skipped" if clear else "skip"
    try:
        await hass.services.async_call(
            "update", service, {"entity_id": entity_id}, blocking=True
        )
    except Exception as err:
        connection.send_error(msg["id"], "skip_failed", str(err))
        return
    connection.send_result(
        msg["id"],
        {"ok": True, "entry_id": entry_id, "entity_id": entity_id, "cleared": clear},
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/providers_status",
            vol.Required("entry_id"): str,
            vol.Optional("refresh", default=False): bool,
        },
    )
)
@websocket_api.async_response
async def ws_providers_status(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return cached or refreshed provider health (AGX, OmniRoute, Local Qwen)."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    try:
        res = await rt.client.async_get_provider_status(refresh=bool(msg.get("refresh", False)))
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    connection.send_result(msg["id"], {"entry_id": entry_id, **res})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/sync_providers",
            vol.Required("entry_id"): str,
            vol.Optional("force", default=False): bool,
            vol.Optional("restart_acp", default=True): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sync_providers(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Trigger provider model sync and return updated provider health."""
    entry_id = str(msg["entry_id"])
    rt = _get_runtime(hass, entry_id)
    if rt is None:
        connection.send_error(msg["id"], "not_found", f"Unknown entry_id: {entry_id}")
        return
    try:
        res = await rt.client.async_sync_providers(
            force=bool(msg.get("force", False)),
            restart_acp=bool(msg.get("restart_acp", True)),
        )
    except AgyHeadlessError as err:
        connection.send_error(msg["id"], "request_failed", str(err))
        return
    connection.send_result(msg["id"], {"entry_id": entry_id, **res})


def async_register_admin_ws(hass: HomeAssistant) -> None:
    """Register Fleet Admin WebSocket commands."""
    for cmd in (
        ws_node_settings_get,
        ws_node_settings_set,
        ws_node_rename,
        ws_node_force_quota,
        ws_os_updates_check,
        ws_os_updates_install,
        ws_os_updates_skip,
        ws_providers_status,
        ws_sync_providers,
    ):
        websocket_api.async_register_command(hass, cmd)
