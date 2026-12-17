"""WebSocket snapshot API for the Antigravity Headless panel."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN


@websocket_api.websocket_command(cast(Any, {vol.Required("type"): "agy_headless/snapshot"}))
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

    def _build_account_items(quota_data: dict[str, Any], active_em: str | None) -> list[dict[str, Any]]:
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
        for em in ordered_emails:
            info = {**(pool_map.get(em) or {}), **(summary_q.get(em) or {}), **(local_q.get(em) or {})}
            tos_ok = bool(info.get("tos_healthy", True))
            g_rem = info.get("gemini_rem")
            gw_rem = info.get("gemini_weekly_rem")
            if isinstance(g_rem, (int, float)):
                pct: float | None = round(float(g_rem) * 100.0, 1) if float(g_rem) <= 1.0 else round(float(g_rem), 1)
            else:
                pct = None
            if isinstance(gw_rem, (int, float)):
                gw_pct = round(float(gw_rem) * 100.0, 1) if float(gw_rem) <= 1.0 else round(float(gw_rem), 1)
                pct = gw_pct if pct is None else min(pct, gw_pct)
            c_rem = info.get("claude_rem")
            c_pct = (
                (round(float(c_rem) * 100.0, 1) if float(c_rem) <= 1.0 else round(float(c_rem), 1))
                if isinstance(c_rem, (int, float))
                else None
            )
            if not tos_ok:
                pct = 0.0
                c_pct = 0.0
            items.append(
                {
                    "email": em,
                    "active": bool(active_em and em == active_em),
                    "quota_pct": pct,
                    "claude_pct": c_pct,
                    "tier": info.get("subscription") or "Ready",
                    "plan_tier": info.get("plan_tier") or "unknown",
                    "weekly_budget_usd": info.get("weekly_budget_usd"),
                    "five_hour_budget_usd": info.get("five_hour_budget_usd"),
                    "rate_limited": bool(info.get("quota_exhausted", False)) or (pct is not None and pct <= 5.0),
                    "tos_healthy": tos_ok,
                    "tos_status": info.get("tos_status") or "ok",
                    "tos_source_account": info.get("tos_source_account"),
                    "family_group": info.get("family_group"),
                    "cooldown_until": info.get("gemini_reset"),
                }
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
            f"/hassio/ingress/{addon_slug}" if inst_type == "addon" and addon_slug else None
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
                "plan_tier": quota.get("plan_tier"),
                "subscription": quota.get("subscription"),
                "weekly_budget_usd": quota.get("weekly_budget_usd"),
                "five_hour_budget_usd": quota.get("five_hour_budget_usd"),
                "tos_status": quota.get("tos_status") or health.get("tos_status"),
                "tos_healthy": bool(quota.get("tos_healthy", True)),
                "healthy_accounts": quota.get("healthy_accounts"),
                "total_accounts": quota.get("total_accounts"),
                "family_groups": quota.get("family_groups") or {},
                "last_task_summary": health.get("last_task_summary"),
                "last_diagnosis": health.get("last_diagnosis"),
                "accounts": _build_account_items(quota, active_em),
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
            msg["id"], {"ok": False, "offline": True, "tasks": [], "repos": [], "error": "no_instance"}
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
        res = await rt.client.async_scrum_request(msg["method"], msg["path"], payload=msg.get("payload"))
        connection.send_result(msg["id"], res)
    except Exception as err:
        connection.send_error(msg["id"], "scrum_error", str(err))


@websocket_api.websocket_command(
    cast(
        Any,
        {
            vol.Required("type"): "agy_headless/quotanap_action",
            vol.Required("action"): vol.In(["status", "checkpoint", "poll", "resume", "handoff"]),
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
        connection.send_result(msg["id"], {"ok": False, "offline": True, "error": "no_instance"})
        return
    action = msg["action"]
    method = "GET" if action in ("status", "handoff") else "POST"
    try:
        res = await rt.client.async_scrum_request(method, f"api/quotanap/{action}", payload=msg.get("payload"))
        connection.send_result(msg["id"], {"ok": True, **(res if isinstance(res, dict) else {"data": res})})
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
    hass.data[f"{DOMAIN}_ws_registered"] = True
