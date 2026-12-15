"""WebSocket snapshot API for the Antigravity Headless panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN


@websocket_api.websocket_command({vol.Required("type"): "agy_headless/snapshot"})
@callback
def ws_snapshot(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return aggregated health and quota snapshot for all active instances."""
    instances: list[dict[str, Any]] = []
    entries = hass.data.get(DOMAIN, {})
    for entry_id, rt in entries.items():
        if str(entry_id).startswith("_") or not hasattr(rt, "health_coordinator"):
            continue
        health = rt.health_coordinator.data or {}
        quota = rt.quota_coordinator.data or {}
        instances.append(
            {
                "entry_id": entry_id,
                "name": getattr(rt.device_info, "name", None) or "Antigravity Headless",
                "instance_type": getattr(rt, "instance_type", "addon"),
                "healthy": bool(rt.health_coordinator.last_update_success),
                "version": health.get("version"),
                "active_account": quota.get("active_account") or health.get("active_account"),
                "tos_status": health.get("tos_status"),
                "last_task_summary": health.get("last_task_summary"),
                "last_diagnosis": health.get("last_diagnosis"),
                "accounts": quota.get("accounts") or [],
            }
        )
    connection.send_result(msg["id"], {"instances": instances})


def async_register_ws_api(hass: HomeAssistant) -> None:
    """Register agy_headless WebSocket commands once."""
    if hass.data.get(f"{DOMAIN}_ws_registered"):
        return
    websocket_api.async_register_command(hass, ws_snapshot)
    hass.data[f"{DOMAIN}_ws_registered"] = True
