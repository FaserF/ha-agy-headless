"""WebSocket commands for Scrum board and QuotaNap proxy operations."""

from __future__ import annotations

from typing import Any, cast
from urllib.parse import unquote

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .exceptions import InvalidAuthError
from .fleet_discovery import async_get_fleet_links
from .ws_chat import _resolve_rt


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/scrum_state",
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.async_response
async def ws_scrum_state(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return live Scrum board state and discovered repositories."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"],
            {
                "ok": False,
                "offline": True,
                "tasks": [],
                "repos": [],
                "error": "no_instance",
            },
        )
        return
    try:
        try:
            scrum = await rt.client.async_scrum_request("GET", "api/scrum/state")
        except InvalidAuthError:
            raise
        except Exception:  # noqa: BLE001
            scrum = await rt.client.async_scrum_request("GET", "api/scrum/tasks")
        repos = await rt.client.async_scrum_request("GET", "api/repos")
        fleet_links = await async_get_fleet_links(hass)
        connection.send_result(
            msg["id"],
            {**scrum, "repos": repos.get("repos", []), "fleet_links": fleet_links},
        )
    except Exception as err:  # noqa: BLE001
        connection.send_result(
            msg["id"],
            {"ok": False, "offline": True, "tasks": [], "repos": [], "error": str(err)},
        )


def _is_safe_scrum_path(raw_path: str) -> bool:
    """Allow only relative api/scrum/* paths without traversal, fragments, or schemes."""
    decoded = raw_path.strip()
    for _ in range(3):
        if (nxt := unquote(decoded)) == decoded:
            break
        decoded = nxt
    path = decoded.lstrip("/")
    if not path or any(tok in path for tok in ("://", "\\", "#")) or any(ord(c) < 32 for c in path):
        return False
    return ".." not in path.split("?", 1)[0].split("/") and (
        path == "api/scrum" or path.startswith("api/scrum/")
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/scrum_action",
            vol.Required("method"): vol.In(["GET", "POST", "PUT", "PATCH", "DELETE"]),
            vol.Required("path"): str,
            vol.Optional("payload"): dict,
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_scrum_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Proxy a Scrum/Subtask/PreFilter/Settings action to the add-on."""
    raw_path = str(msg["path"] or "")
    if not _is_safe_scrum_path(raw_path):
        connection.send_error(msg["id"], "invalid_path", "Only api/scrum/* paths are allowed")
        return
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_error(msg["id"], "not_found", "No active Antigravity instance")
        return
    try:
        res = await rt.client.async_scrum_request(
            msg["method"], raw_path.strip().lstrip("/"), payload=msg.get("payload")
        )
        connection.send_result(msg["id"], res)
    except Exception as err:  # noqa: BLE001
        connection.send_error(msg["id"], "scrum_error", str(err))


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/quotanap_action",
            vol.Required("action"): vol.In(
                ["status", "checkpoint", "poll", "resume", "handoff"]
            ),
            vol.Optional("entry_id"): str,
            vol.Optional("payload"): dict,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_quotanap_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Proxy QuotaNap status/checkpoint/poll/resume/handoff calls to the instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"], {"ok": False, "offline": True, "error": "no_instance"}
        )
        return
    action = msg["action"]
    method = "GET" if action in ("status", "handoff") else "POST"
    try:
        res = await rt.client.async_scrum_request(
            method,
            f"api/quotanap/{action}",
            payload=None if method == "GET" else msg.get("payload"),
        )
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {"data": res})}
        )
    except Exception as err:  # noqa: BLE001
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})
