"""WebSocket commands for CLI sessions, FTS search, history, and prompt dispatch."""

from __future__ import annotations

from typing import Any, cast
from urllib.parse import urlencode

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import DOMAIN


def _resolve_rt(hass: HomeAssistant, entry_id: str | None) -> Any:
    entries = hass.data.get(DOMAIN, {})
    if entry_id and entry_id in entries and hasattr(entries[entry_id], "client"):
        return entries[entry_id]
    for eid, rt in entries.items():
        if not str(eid).startswith("_") and hasattr(rt, "client"):
            return rt
    return None


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/sessions",
            vol.Optional("entry_id"): str,
            vol.Optional("q"): str,
            vol.Optional("project"): str,
            vol.Optional("include_empty"): bool,
            vol.Optional("limit"): int,
        },
    )
)
@websocket_api.async_response
async def ws_sessions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return merged CLI + live ACP sessions, projects, models, and settings."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"],
            {
                "ok": False,
                "sessions": [],
                "projects": [],
                "models": {},
                "settings": {},
                "total": 0,
                "empty_count": 0,
            },
        )
        return
    params: dict[str, Any] = {
        "include_empty": "true" if msg.get("include_empty") else "false",
        "limit": int(msg.get("limit") or 200),
    }
    if msg.get("q"):
        params["q"] = str(msg["q"]).strip()
    if msg.get("project"):
        params["project"] = str(msg["project"]).strip()
    qs = urlencode(params)

    sessions_payload: dict[str, Any] = {}
    try:
        res = await rt.client.async_scrum_request("GET", f"api/sessions?{qs}")
        if isinstance(res, dict):
            sessions_payload = res
    except Exception:
        sessions_payload = {}

    raw_sessions: list[Any] = (
        sessions_payload.get("sessions")
        if isinstance(sessions_payload.get("sessions"), list)
        else []
    )
    if not raw_sessions:
        try:
            threads = await rt.client.async_scrum_request("GET", "api/threads")
            if isinstance(threads, dict):
                raw_sessions = threads.get("threads") or threads.get("sessions") or []
            elif isinstance(threads, list):
                raw_sessions = threads
        except Exception:
            raw_sessions = []

    projects: list[Any] = []
    try:
        proj_res = await rt.client.async_scrum_request(
            "GET",
            f"api/projects?include_empty={'true' if msg.get('include_empty') else 'false'}",
        )
        if isinstance(proj_res, dict) and isinstance(proj_res.get("projects"), list):
            projects = proj_res["projects"]
    except Exception:
        projects = []

    try:
        models = await rt.client.async_scrum_request("GET", "api/models")
    except Exception:
        models = {}
    try:
        settings = await rt.client.async_scrum_request("GET", "api/settings")
    except Exception:
        settings = {}

    connection.send_result(
        msg["id"],
        {
            "ok": True,
            "sessions": raw_sessions,
            "projects": projects,
            "total": int(sessions_payload.get("total") or len(raw_sessions)),
            "total_db": int(sessions_payload.get("total_db") or len(raw_sessions)),
            "empty_count": int(sessions_payload.get("empty_count") or 0),
            "models": models if isinstance(models, dict) else {},
            "settings": settings if isinstance(settings, dict) else {},
        },
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/session_history",
            vol.Required("session_id"): str,
            vol.Optional("entry_id"): str,
            vol.Optional("limit"): int,
        },
    )
)
@websocket_api.async_response
async def ws_session_history(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Fetch conversation messages from transcript.jsonl or FTS archive."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"], {"ok": False, "messages": [], "error": "no_instance"}
        )
        return
    sid = str(msg["session_id"]).strip()
    limit = int(msg.get("limit") or 200)
    try:
        res = await rt.client.async_scrum_request(
            "GET", f"api/sessions/{sid}?limit={limit}"
        )
        connection.send_result(
            msg["id"],
            res if isinstance(res, dict) else {"ok": False, "messages": []},
        )
    except Exception as err:
        connection.send_result(
            msg["id"], {"ok": False, "messages": [], "error": str(err)}
        )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/session_action",
            vol.Required("action"): vol.In(["pin", "rename", "delete"]),
            vol.Required("session_id"): str,
            vol.Optional("entry_id"): str,
            vol.Optional("pinned"): bool,
            vol.Optional("title"): str,
        },
    )
)
@websocket_api.async_response
async def ws_session_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Pin, rename, or delete a live session on the add-on."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    sid = str(msg["session_id"]).strip()
    action = str(msg["action"])
    try:
        if action == "delete":
            res = await rt.client.async_scrum_request("DELETE", f"api/sessions/{sid}")
        elif action == "pin":
            res = await rt.client.async_scrum_request(
                "PATCH", f"api/sessions/{sid}", payload={"pinned": bool(msg.get("pinned"))}
            )
        else:
            res = await rt.client.async_scrum_request(
                "PATCH", f"api/sessions/{sid}", payload={"title": str(msg.get("title") or "")}
            )
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {})}
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/send_prompt",
            vol.Required("prompt"): str,
            vol.Optional("entry_id"): str,
            vol.Optional("model"): str,
            vol.Optional("cwd"): str,
        },
    )
)
@websocket_api.async_response
async def ws_send_prompt(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Dispatch a prompt from the native HA Chat UI to the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    payload: dict[str, Any] = {"prompt": str(msg["prompt"])}
    if msg.get("model"):
        payload["model"] = str(msg["model"])
    if msg.get("cwd"):
        payload["cwd"] = str(msg["cwd"])
    try:
        res = await rt.client.async_scrum_request(
            "POST", "api/sdk/run", payload=payload
        )
        connection.send_result(
            msg["id"],
            {"ok": True, **(res if isinstance(res, dict) else {"output": str(res)})},
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})
