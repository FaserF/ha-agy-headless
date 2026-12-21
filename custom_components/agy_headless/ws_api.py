"""WebSocket snapshot API for the Antigravity Headless panel."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN


def _parse_ts(val: Any) -> float | None:
    """Parse ISO-8601 string or epoch seconds/ms into UTC epoch seconds."""
    if val in (None, "", 0):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    try:
        s = str(val).strip()
        if not s:
            return None
        try:
            f = float(s)
            return f / 1000.0 if f > 1e12 else f
        except ValueError:
            pass
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
        return dt.timestamp()
    except ValueError:
        return None


def _future_iso(val: Any, now_ts: float) -> str | None:
    """Return UTC ISO-8601 string only if timestamp is strictly in the future."""
    ts = _parse_ts(val)
    if ts is None or ts <= now_ts:
        return None
    return datetime.fromtimestamp(ts, UTC).isoformat().replace("+00:00", "Z")


def _merge_account_sources(*sources: dict[str, Any] | None) -> dict[str, Any]:
    """Merge account dicts ordered by last_checked ascending so freshest wins without clobbering with None."""
    valid = [s for s in sources if isinstance(s, dict) and s]
    valid.sort(key=lambda d: float(d.get("last_checked") or 0))
    merged: dict[str, Any] = {}
    for src in valid:
        for k, v in src.items():
            if v is None and merged.get(k) is not None:
                continue
            merged[k] = v
    return merged


@websocket_api.websocket_command(
    cast(Any, {vol.Required("type"): "agy_headless/snapshot"})
)
@callback
def ws_snapshot(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return aggregated health and quota snapshot for all active instances."""
    instances: list[dict[str, Any]] = []
    entries = hass.data.get(DOMAIN, {})
    pool_obj = entries.get("_account_pool")
    raw_pool = pool_obj.export() if pool_obj and hasattr(pool_obj, "export") else {}
    pool_map: dict[str, dict[str, Any]] = raw_pool if isinstance(raw_pool, dict) else {}

    def _build_account_items(
        quota_data: dict[str, Any], active_em: str | None
    ) -> list[dict[str, Any]]:
        raw_lq = quota_data.get("account_quotas")
        local_q: dict[str, Any] = raw_lq if isinstance(raw_lq, dict) else {}
        raw_sq = quota_data.get("accounts_summary")
        summary_q: dict[str, Any] = raw_sq if isinstance(raw_sq, dict) else {}
        raw_accs = quota_data.get("accounts")
        raw_list: list[Any] = raw_accs if isinstance(raw_accs, list) else []
        ordered_emails: list[str] = []
        seen: set[str] = set()
        for em in [*raw_list, *local_q.keys(), *summary_q.keys(), *pool_map.keys()]:
            s = str(em).strip()
            if s and s not in seen:
                seen.add(s)
                ordered_emails.append(s)
        items: list[dict[str, Any]] = []
        now_ts = time.time()
        for em in ordered_emails:
            info = _merge_account_sources(
                pool_map.get(em), summary_q.get(em), local_q.get(em)
            )
            tos_ok = bool(info.get("tos_healthy", True))
            g_rem = info.get("gemini_rem")
            gw_rem = info.get("gemini_weekly_rem")
            if isinstance(g_rem, (int, float)):
                pct: float | None = (
                    round(float(g_rem) * 100.0, 1)
                    if float(g_rem) <= 1.0
                    else round(float(g_rem), 1)
                )
            else:
                pct = None
            if isinstance(gw_rem, (int, float)):
                gw_pct = (
                    round(float(gw_rem) * 100.0, 1)
                    if float(gw_rem) <= 1.0
                    else round(float(gw_rem), 1)
                )
                pct = gw_pct if pct is None else min(pct, gw_pct)
            else:
                gw_pct = None
            c_rem = info.get("claude_rem")
            c_pct = (
                (
                    round(float(c_rem) * 100.0, 1)
                    if float(c_rem) <= 1.0
                    else round(float(c_rem), 1)
                )
                if isinstance(c_rem, (int, float))
                else None
            )
            exhausted = bool(info.get("quota_exhausted", False)) or (
                pct is not None and pct <= 0.01
            )
            if not tos_ok:
                pct = 0.0
                gw_pct = 0.0 if gw_pct is not None else None
                c_pct = 0.0
            elif exhausted:
                pct = 0.0
                gw_pct = 0.0 if gw_pct is not None else None
            no_data = g_rem is None and gw_rem is None and not exhausted
            if not tos_ok:
                eff_status = "tos_violation"
            elif exhausted:
                eff_status = "quota_exhausted"
            elif no_data:
                eff_status = "unknown"
            else:
                eff_status = "ok"
            tier_labels = {
                "ultra": "Ultra",
                "pro": "Pro",
                "plus": "Plus",
                "pro_trial": "Pro Trial",
                "free": "Free",
            }
            plan_tier = str(info.get("plan_tier") or "unknown").lower()
            tier_label = (
                info.get("subscription") or tier_labels.get(plan_tier) or "Unknown"
            )
            wk_reset = (
                None
                if not tos_ok
                else _future_iso(info.get("gemini_weekly_reset"), now_ts)
            )
            cooldown_until = (
                None if not tos_ok else _future_iso(info.get("gemini_reset"), now_ts)
            )
            avail_at = (
                _future_iso(
                    info.get("available_at")
                    or info.get("gemini_weekly_reset")
                    or info.get("gemini_reset"),
                    now_ts,
                )
                if (exhausted and tos_ok)
                else None
            )
            rank_tier = (
                4
                if eff_status == "tos_violation"
                else 3
                if eff_status == "unknown"
                else 2
                if eff_status == "quota_exhausted"
                else (0 if not wk_reset else 1)
            )
            items.append(
                {
                    "email": em,
                    "active": bool(active_em and em == active_em),
                    "quota_pct": pct,
                    "gemini_weekly_pct": gw_pct,
                    "claude_pct": c_pct,
                    "tier": tier_label,
                    "plan_tier": plan_tier,
                    "status": eff_status,
                    "rank_tier": rank_tier,
                    "weekly_started": bool(wk_reset),
                    "gemini_weekly_reset": wk_reset,
                    "available_at": avail_at,
                    "weekly_budget_usd": info.get("weekly_budget_usd"),
                    "five_hour_budget_usd": info.get("five_hour_budget_usd"),
                    "rate_limited": exhausted or (pct is not None and pct <= 5.0),
                    "tos_healthy": tos_ok,
                    "tos_status": info.get("tos_status") or "ok",
                    "tos_source_account": info.get("tos_source_account"),
                    "family_group": info.get("family_group"),
                    "cooldown_until": cooldown_until,
                    "last_checked": info.get("last_checked"),
                }
            )
        # Default deterministic 7d-first priority sort
        items.sort(
            key=lambda x: (
                int(x.get("rank_tier", 3)),
                str(
                    x.get("gemini_weekly_reset")
                    or x.get("available_at")
                    or "9999-12-31T23:59:59Z"
                ),
                str(x.get("email") or "").lower(),
            )
        )
        return items

    for entry_id, rt in entries.items():
        if str(entry_id).startswith("_") or not hasattr(rt, "health_coordinator"):
            continue
        health = rt.health_coordinator.data or {}
        quota = rt.quota_coordinator.data or {}
        active_em = quota.get("active_account") or health.get("active_account")
        inst_type = getattr(rt, "instance_type", "addon")
        addon_slug = getattr(getattr(rt, "client", None), "addon_slug", None)
        ingress_url = health.get("ingress_url") or (
            f"/hassio/ingress/{addon_slug}"
            if inst_type == "addon" and addon_slug
            else None
        )
        account_items = _build_account_items(quota, active_em)
        active_account_quota = next((a for a in account_items if a.get("active")), None)
        healthy_accounts = sum(1 for a in account_items if a.get("status") == "ok")
        total_accounts = len(account_items)
        eff_tos_healthy = (
            bool(active_account_quota.get("tos_healthy", True))
            if active_account_quota
            else bool(quota.get("tos_healthy", True))
        )
        eff_exhausted = (
            active_account_quota.get("status") == "quota_exhausted"
            if active_account_quota
            else bool(quota.get("quota_exhausted", False))
        )
        eff_tos_status = (
            active_account_quota.get("tos_status") or "tos_violation"
            if active_account_quota and not eff_tos_healthy
            else "rate_limited"
            if eff_exhausted
            else quota.get("tos_status") or health.get("tos_status") or "ok"
        )
        instances.append(
            {
                "entry_id": entry_id,
                "name": getattr(rt.device_info, "name", None) or "Antigravity Headless",
                "instance_type": inst_type,
                "ingress_url": ingress_url,
                "healthy": bool(rt.health_coordinator.last_update_success),
                "version": health.get("version"),
                "active_account": active_em,
                "active_account_quota": active_account_quota,
                "quota_exhausted": eff_exhausted,
                "plan_tier": quota.get("plan_tier"),
                "subscription": quota.get("subscription"),
                "weekly_budget_usd": quota.get("weekly_budget_usd"),
                "five_hour_budget_usd": quota.get("five_hour_budget_usd"),
                "tos_status": eff_tos_status,
                "tos_healthy": eff_tos_healthy,
                "healthy_accounts": healthy_accounts,
                "total_accounts": total_accounts,
                "family_groups": quota.get("family_groups") or {},
                "last_task_summary": health.get("last_task_summary"),
                "last_diagnosis": health.get("last_diagnosis"),
                "accounts": account_items,
            }
        )
    connection.send_result(msg["id"], {"instances": instances})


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
        scrum = await rt.client.async_scrum_request("GET", "api/scrum/tasks")
        repos = await rt.client.async_scrum_request("GET", "api/repos")
        connection.send_result(msg["id"], {**scrum, "repos": repos.get("repos", [])})
    except Exception as err:
        connection.send_result(
            msg["id"],
            {"ok": False, "offline": True, "tasks": [], "repos": [], "error": str(err)},
        )


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/scrum_action",
            vol.Required("method"): vol.In(["GET", "POST", "PATCH", "DELETE"]),
            vol.Required("path"): str,
            vol.Optional("payload"): dict,
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.async_response
async def ws_scrum_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Proxy a Scrum/Subtask/PreFilter/Settings action to the add-on."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_error(msg["id"], "not_found", "No active Antigravity instance")
        return
    try:
        res = await rt.client.async_scrum_request(
            msg["method"], msg["path"], payload=msg.get("payload")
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
            method, f"api/quotanap/{action}", payload=msg.get("payload")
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
            vol.Required("type"): "agy_headless/sessions",
            vol.Optional("entry_id"): str,
        },
    )
)
@websocket_api.async_response
async def ws_sessions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return sessions/threads, available models, and current settings from the instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"], {"ok": False, "sessions": [], "models": [], "settings": {}}
        )
        return
    try:
        threads = await rt.client.async_scrum_request("GET", "api/threads")
    except Exception:
        threads = {}
    try:
        models = await rt.client.async_scrum_request("GET", "api/models")
    except Exception:
        models = {}
    try:
        settings = await rt.client.async_scrum_request("GET", "api/settings")
    except Exception:
        settings = {}
    raw_sessions = (
        threads.get("threads") or threads.get("sessions") or []
        if isinstance(threads, dict)
        else (threads if isinstance(threads, list) else [])
    )
    connection.send_result(
        msg["id"],
        {
            "ok": True,
            "sessions": raw_sessions,
            "models": models if isinstance(models, dict) else {},
            "settings": settings if isinstance(settings, dict) else {},
        },
    )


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
    """Fetch local-first Usage & Speed Monitor telemetry from the selected instance."""
    rt = _resolve_rt(hass, msg.get("entry_id"))
    if rt is None:
        connection.send_result(
            msg["id"], {"ok": False, "summary": {"available": False}, "sessions": []}
        )
        return
    try:
        summary = await rt.client.async_scrum_request("GET", "api/usage/summary")
    except Exception:
        summary = {"available": False}
    try:
        sessions = await rt.client.async_scrum_request("GET", "api/usage/sessions")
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
        if msg.get("action") == "force_update":
            res = await rt.client.async_scrum_request("POST", "update-cli", payload={})
        else:
            res = await rt.client.async_scrum_request(
                "POST", "api/settings", payload={"updates": msg.get("updates") or {}}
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
            vol.Required("type"): "agy_headless/switch_account",
            vol.Required("account"): str,
            vol.Optional("entry_id"): str,
        },
    )
)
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
    try:
        res = await rt.client.async_scrum_request(
            "POST", "api/accounts/switch", payload={"account": email}
        )
        await rt.quota_coordinator.async_force_refresh()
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
            vol.Required("type"): "agy_headless/logout_account",
            vol.Required("account"): str,
            vol.Optional("entry_id"): str,
        },
    )
)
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


def async_register_ws_api(hass: HomeAssistant) -> None:
    """Register agy_headless WebSocket commands once."""
    if hass.data.get(f"{DOMAIN}_ws_registered"):
        return
    websocket_api.async_register_command(hass, ws_snapshot)
    websocket_api.async_register_command(hass, ws_scrum_state)
    websocket_api.async_register_command(hass, ws_scrum_action)
    websocket_api.async_register_command(hass, ws_quotanap_action)
    websocket_api.async_register_command(hass, ws_sessions)
    websocket_api.async_register_command(hass, ws_send_prompt)
    websocket_api.async_register_command(hass, ws_oauth_login)
    websocket_api.async_register_command(hass, ws_usage)
    websocket_api.async_register_command(hass, ws_update_settings)
    websocket_api.async_register_command(hass, ws_switch_account)
    websocket_api.async_register_command(hass, ws_logout_account)
    hass.data[f"{DOMAIN}_ws_registered"] = True
