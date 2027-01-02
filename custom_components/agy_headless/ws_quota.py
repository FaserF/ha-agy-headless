"""WebSocket commands for Scrum, QuotaNap, OAuth, usage stats, and account ops."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .fleet_discovery import async_get_fleet_links
from .scrum_cache import async_cached_scrum_get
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
        except Exception:  # noqa: BLE001
            scrum = await rt.client.async_scrum_request("GET", "api/scrum/tasks")
        repos = await rt.client.async_scrum_request("GET", "api/repos")
        fleet_links = await async_get_fleet_links(hass)
        connection.send_result(
            msg["id"],
            {**scrum, "repos": repos.get("repos", []), "fleet_links": fleet_links},
        )
    except Exception as err:
        connection.send_result(
            msg["id"],
            {"ok": False, "offline": True, "tasks": [], "repos": [], "error": str(err)},
        )


def _is_safe_scrum_path(raw_path: str) -> bool:
    """Allow only relative api/scrum/* paths without traversal, fragments, or schemes."""
    from urllib.parse import unquote

    decoded = raw_path.strip()
    for _ in range(3):
        if (nxt := unquote(decoded)) == decoded:
            break
        decoded = nxt
    path = decoded.lstrip("/")
    if not path or any(tok in path for tok in ("://", "\\", "#")) or any(ord(c) < 32 for c in path):
        return False
    return ".." not in path.split("?", 1)[0].split("/") and (path == "api/scrum" or path.startswith("api/scrum/"))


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
    except Exception as err:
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
            method, f"api/quotanap/{action}", payload=None if method == "GET" else msg.get("payload")
        )
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {"data": res})}
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/oauth_login",
            vol.Required("action"): vol.In(["start", "status", "cancel", "code"]),
            vol.Optional("entry_id"): str,
            vol.Optional("code"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_oauth_login(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Drive Google OAuth sign-in natively from the HA panel (no iframe)."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    action = str(msg["action"])
    try:
        if action == "code":
            res = await rt.client.async_scrum_request(
                "POST",
                "api/accounts/login/code",
                payload={"code": str(msg.get("code") or "")},
            )
        else:
            res = await rt.client.async_scrum_request(
                "POST", "api/accounts/login", payload={"action": action}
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
            vol.Required("type"): "agy_headless/usage",
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.async_response
async def ws_usage(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Fetch local-first Usage & CLI DB stats from the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"], {"ok": False, "summary": {"available": False}, "sessions": []}
        )
        return
    try:
        summary = await async_cached_scrum_get(rt.client, "api/usage/summary")
    except Exception:
        summary = {"available": False}
    try:
        sessions = await async_cached_scrum_get(rt.client, "api/usage/sessions")
    except Exception:
        sessions = {"sessions": []}
    connection.send_result(
        msg["id"],
        {
            "ok": True,
            "summary": summary if isinstance(summary, dict) else {"available": False},
            "sessions": (sessions.get("sessions") if isinstance(sessions, dict) else [])
            or [],
        },
    )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/update_settings",
            vol.Optional("entry_id"): str,
            vol.Optional("updates"): dict,
            vol.Optional("action"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_update_settings(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Update Antigravity settings or trigger CLI update on the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    try:
        action = msg.get("action")
        if action == "force_update":
            res = await rt.client.async_scrum_request("POST", "update-cli", payload={})
        elif action in (None, "", "update"):
            res = await rt.client.async_scrum_request(
                "POST", "api/settings", payload={"updates": msg.get("updates") or {}}
            )
        else:
            connection.send_error(msg["id"], "invalid_action", f"Unknown action: {action}")
            return
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {})}
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/switch_account",
            vol.Required("account"): str,
            vol.Optional("entry_id"): str,
            vol.Optional("auto_resume"): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_switch_account(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Manually switch the active Google account on the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    email = str(msg["account"]).strip()
    auto_resume = bool(
        msg["auto_resume"]
        if "auto_resume" in msg
        else getattr(rt.quota_coordinator, "auto_resume_enabled", True)
    )
    try:
        res = await rt.client.async_scrum_request(
            "POST",
            "api/accounts/switch",
            payload={"account": email, "reason": "manual_panel", "auto_resume": auto_resume, "force": True},
        )
        await rt.quota_coordinator.async_force_refresh()
        if hasattr(rt.health_coordinator, "async_refresh"):
            await rt.health_coordinator.async_refresh()
        connection.send_result(
            msg["id"],
            {
                "ok": True,
                **(res if isinstance(res, dict) else {"active_account": email}),
            },
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/recheck_tos",
            vol.Required("account"): str,
            vol.Optional("entry_id"): str,
            vol.Optional("manual_unban", default=False): bool,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_recheck_tos(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Recheck (or manually unban) a ToS-banned account on the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    email = str(msg["account"]).strip()
    manual_unban = bool(msg.get("manual_unban", False))
    try:
        res = await rt.client.async_scrum_request(
            "POST",
            "api/accounts/tos/recheck",
            payload={"account": email, "manual_unban": manual_unban},
        )
        await rt.quota_coordinator.async_force_refresh()
        if hasattr(rt.health_coordinator, "async_refresh"):
            await rt.health_coordinator.async_refresh()
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {})}
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/logout_account",
            vol.Required("account"): str,
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_logout_account(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Remove a Google account from the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(msg["id"], {"ok": False, "error": "no_instance"})
        return
    email = str(msg["account"]).strip()
    try:
        res = await rt.client.async_scrum_request(
            "POST", "api/accounts/logout", payload={"account": email}
        )
        await rt.quota_coordinator.async_force_refresh()
        connection.send_result(
            msg["id"], {"ok": True, **(res if isinstance(res, dict) else {})}
        )
    except Exception as err:
        connection.send_result(msg["id"], {"ok": False, "error": str(err)})


@websocket_api.websocket_command(
    cast(Any, {vol.Required("type"): "agy_headless/cluster_sync_tokens"})
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_cluster_sync_tokens(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Trigger bidirectional OAuth token and quota sync across all cluster nodes."""
    from .cluster_ops import async_sync_cluster_tokens

    res = await async_sync_cluster_tokens(hass)
    connection.send_result(msg["id"], res)


@websocket_api.websocket_command(
    cast(Any, {vol.Required("type"): "agy_headless/cluster_rebalance"})
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_cluster_rebalance(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Rebalance active accounts across all online cluster nodes."""
    from .cluster_ops import async_rebalance_cluster

    res = await async_rebalance_cluster(hass)
    connection.send_result(msg["id"], res)


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/quota_overview",
            vol.Optional("entry_id"): str,
            vol.Optional("provider", default="all"): str,
            vol.Optional("status", default="all"): str,
            vol.Optional("node", default=""): str,
            vol.Optional("q", default=""): str,
            vol.Optional("sort", default="priority"): str,
            vol.Optional("events_limit", default=30): int,
        },
    )
)
@websocket_api.async_response
async def ws_quota_overview(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return filterable central account quota/health overview and switch/re-auth events."""
    from urllib.parse import urlencode

    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"],
            {
                "ok": False,
                "counts": {},
                "accounts": [],
                "events": [],
                "error": "no_instance",
            },
        )
        return
    qs = urlencode(
        {
            "provider": str(msg.get("provider") or "all"),
            "status": str(msg.get("status") or "all"),
            "node": str(msg.get("node") or ""),
            "q": str(msg.get("q") or ""),
            "sort": str(msg.get("sort") or "priority"),
            "events_limit": int(msg.get("events_limit") or 30),
        }
    )
    try:
        res = await rt.client.async_scrum_request(
            "GET", f"api/usage/accounts/overview?{qs}"
        )
        connection.send_result(msg["id"], res)
    except Exception as err:
        connection.send_result(
            msg["id"],
            {
                "ok": False,
                "counts": {},
                "accounts": [],
                "events": [],
                "error": str(err),
            },
        )
