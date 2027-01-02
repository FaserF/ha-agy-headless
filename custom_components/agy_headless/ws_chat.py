"""WebSocket commands for CLI sessions, FTS search, history, and prompt dispatch."""

from __future__ import annotations

import asyncio
import logging
from typing import Any, cast
from urllib.parse import quote, urlencode

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .scrum_cache import async_cached_scrum_get

_LOGGER = logging.getLogger(__name__)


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

    try:
        sessions_r = await rt.client.async_scrum_request("GET", f"api/sessions?{qs}")
        sessions_payload: dict[str, Any] = sessions_r if isinstance(sessions_r, dict) else {}
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("ws_sessions api/sessions failed: %s", err)
        sessions_payload = {}

    raw_sessions_val = (
        sessions_payload.get("sessions")
        if isinstance(sessions_payload.get("sessions"), list)
        else []
    )
    raw_sessions: list[Any] = (
        raw_sessions_val if isinstance(raw_sessions_val, list) else []
    )
    if not raw_sessions:
        try:
            threads = await rt.client.async_scrum_request("GET", "api/threads")
            if isinstance(threads, dict):
                raw_sessions = threads.get("threads") or threads.get("sessions") or []
            elif isinstance(threads, list):
                raw_sessions = threads
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("ws_sessions api/threads fallback failed: %s", err)
            raw_sessions = []

    proj_r, models_r, settings_r = await asyncio.gather(
        rt.client.async_scrum_request(
            "GET",
            f"api/projects?include_empty={'true' if msg.get('include_empty') else 'false'}",
        ),
        async_cached_scrum_get(rt.client, "api/models"),
        rt.client.async_scrum_request("GET", "api/settings"),
        return_exceptions=True,
    )

    if isinstance(proj_r, BaseException):
        _LOGGER.debug("ws_sessions api/projects failed: %s", proj_r)
        projects: list[Any] = []
    elif isinstance(proj_r, dict) and isinstance(proj_r.get("projects"), list):
        projects = proj_r["projects"]
    else:
        projects = []

    if isinstance(models_r, BaseException):
        _LOGGER.debug("ws_sessions api/models failed: %s", models_r)
        models: Any = {}
    else:
        models = models_r
    if isinstance(settings_r, BaseException):
        _LOGGER.debug("ws_sessions api/settings failed: %s", settings_r)
        settings: Any = {}
    else:
        settings = settings_r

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
    if not sid:
        connection.send_result(
            msg["id"], {"ok": False, "messages": [], "error": "session_id_required"}
        )
        return
    limit = int(msg.get("limit") or 200)
    try:
        res = await rt.client.async_scrum_request(
            "GET", f"api/sessions/{quote(sid, safe='')}?limit={limit}"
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
@websocket_api.require_admin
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
    from urllib.parse import quote

    sid = str(msg["session_id"]).strip()
    if not sid:
        connection.send_result(msg["id"], {"ok": False, "error": "invalid_session_id"})
        return
    qsid = quote(sid, safe="")
    action = str(msg["action"])
    try:
        if action == "delete":
            res = await rt.client.async_scrum_request("DELETE", f"api/sessions/{qsid}")
        elif action == "pin":
            res = await rt.client.async_scrum_request(
                "PATCH",
                f"api/sessions/{qsid}",
                payload={"pinned": bool(msg.get("pinned"))},
            )
        else:
            res = await rt.client.async_scrum_request(
                "PATCH",
                f"api/sessions/{qsid}",
                payload={"title": str(msg.get("title") or "")},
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
            vol.Optional("session_id"): str,
            vol.Optional("conversation_id"): str,
            vol.Optional("auto_compact_threshold_pct"): vol.Coerce(float),
        },
    )
)
@websocket_api.require_admin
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
    session_id = msg.get("session_id") or msg.get("conversation_id")
    threshold = msg.get("auto_compact_threshold_pct")
    try:
        res = await rt.client.async_run_prompt(
            str(msg["prompt"]),
            model=str(msg["model"]) if msg.get("model") else None,
            cwd=str(msg["cwd"]) if msg.get("cwd") else None,
            session_id=str(session_id) if session_id else None,
            auto_compact_threshold_pct=float(threshold)
            if threshold is not None
            else None,
        )
        connection.send_result(
            msg["id"],
            res if isinstance(res, dict) else {"ok": True, "output": str(res)},
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/compact_session",
            vol.Required("session_id"): str,
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_compact_session(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Compact an active conversation session on the target instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    sid = str(msg["session_id"]).strip()
    try:
        res = await rt.client.async_compact_session(sid)
        connection.send_result(
            msg["id"],
            {"ok": True, **(res if isinstance(res, dict) else {})},
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/cleanup_sessions",
            vol.Optional("entry_id"): str,
            vol.Optional("dry_run", default=True): bool,
            vol.Optional("older_than_days", default=7): int,
            vol.Optional("delete_spam", default=True): bool,
            vol.Optional("delete_archived_repos", default=True): bool,
            vol.Optional("archived_repos"): list,
            vol.Optional("active_repos"): list,
            vol.Optional("include_desktop_store", default=True): bool,
            vol.Optional("ingest_to_pgvector", default=False): bool,
            vol.Optional("require_ingest_success", default=True): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_cleanup_sessions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Preview or run cleanup of expired, spam, and archived-repo conversations."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    payload: dict[str, Any] = {
        "dry_run": bool(msg.get("dry_run", True)),
        "older_than_days": max(0, int(msg.get("older_than_days", 7))),
        "delete_spam": bool(msg.get("delete_spam", True)),
        "delete_archived_repos": bool(msg.get("delete_archived_repos", True)),
        "include_desktop_store": bool(msg.get("include_desktop_store", True)),
        "ingest_to_pgvector": bool(msg.get("ingest_to_pgvector", False)),
        "require_ingest_success": bool(msg.get("require_ingest_success", True)),
    }
    if msg.get("archived_repos") is not None:
        payload["archived_repos"] = [str(r) for r in msg["archived_repos"]]
    if msg.get("active_repos") is not None:
        payload["active_repos"] = [str(r) for r in msg["active_repos"]]
    try:
        res = await rt.client.async_scrum_request(
            "POST", "api/sessions/cleanup", payload=payload
        )
        connection.send_result(
            msg["id"],
            res
            if isinstance(res, dict)
            else {"ok": False, "error": "invalid_response"},
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})
