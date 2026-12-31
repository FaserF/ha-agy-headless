"""WebSocket commands for listing and responding to AGY Headless permission requests."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .ws_chat import _resolve_rt


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/list_permissions",
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.async_response
async def ws_list_permissions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """List pending permission requests from the target AGY Headless instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"], {"ok": False, "permissions": [], "error": "no_instance"}
        )
        return
    try:
        perms = await rt.client.async_list_permissions()
        connection.send_result(msg["id"], {"ok": True, "permissions": perms})
    except Exception as err:
        connection.send_result(
            msg["id"], {"ok": False, "permissions": [], "error": str(err)}
        )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/respond_permission",
            vol.Required("request_id"): str,
            vol.Required("decision"): vol.In(["allow", "deny", "reply"]),
            vol.Optional("answer"): str,
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_respond_permission(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Respond to a pending permission request on the target AGY Headless instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    try:
        res = await rt.client.async_respond_permission(
            request_id=str(msg["request_id"]).strip(),
            decision=str(msg["decision"]).strip().lower(),
            answer=str(msg["answer"]) if msg.get("answer") is not None else None,
        )
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {})}
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})
