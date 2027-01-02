"""WebSocket snapshot API and command registration for Antigravity Headless."""

from __future__ import annotations

import logging
import time
from datetime import UTC, datetime
from typing import Any, cast

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .cluster_ops import build_fleet_summary
from .const import (
    CONF_CLUSTER_ENABLED,
    CONF_IS_PRIMARY_NODE,
    CONF_NODE_PRIORITY,
    DOMAIN,
)
from .ws_admin import async_register_admin_ws
from .ws_chat import (
    ws_cleanup_sessions,
    ws_compact_session,
    ws_send_prompt,
    ws_session_action,
    ws_session_history,
    ws_sessions,
)
from .ws_fleet import async_register_fleet_ws
from .ws_permissions import ws_list_permissions, ws_respond_permission
from .ws_quota import (
    ws_cluster_rebalance,
    ws_cluster_sync_tokens,
    ws_logout_account,
    ws_oauth_login,
    ws_quota_overview,
    ws_quotanap_action,
    ws_recheck_tos,
    ws_scrum_action,
    ws_scrum_state,
    ws_switch_account,
    ws_update_settings,
    ws_usage,
)
from .ws_state import async_register_state_ws

_LOGGER = logging.getLogger(__name__)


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
        except ValueError as err:
            _LOGGER.debug("Timestamp value %r is not epoch float: %s", s, err)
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
    valid.sort(key=lambda d: _parse_ts(d.get("last_checked")) or 0.0)
    merged: dict[str, Any] = {}
    for src in valid:
        for k, v in src.items():
            if v is None and merged.get(k) is not None:
                continue
            merged[k] = v
    return merged


def _resolve_pct(info: dict[str, Any], pct_key: str, rem_key: str) -> float | None:
    """Resolve an exact 0..100 percentage, preferring explicit *_pct fields over legacy fractions."""
    explicit = info.get(pct_key)
    if isinstance(explicit, (int, float)) and not isinstance(explicit, bool):
        return round(max(0.0, min(100.0, float(explicit))), 1)
    raw = info.get(rem_key)
    if not isinstance(raw, (int, float)) or isinstance(raw, bool):
        return None
    f = float(raw)
    norm_scale = str(info.get("quota_scale") or "").strip().lower()
    if norm_scale == "percent":
        return round(max(0.0, min(100.0, f)), 1)
    if norm_scale == "fraction" or (0.0 <= f <= 1.0):
        return round(max(0.0, min(100.0, f * 100.0)), 1)
    return round(max(0.0, min(100.0, f)), 1)


@websocket_api.websocket_command(
    cast(Any, {vol.Required("type"): "agy_headless/snapshot"})
)
@callback
def ws_snapshot(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return aggregated health and dual-bucket quota snapshot for all active instances."""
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
        tier_labels = {
            "ultra": "Ultra",
            "pro": "Pro",
            "plus": "Plus",
            "pro_trial": "Pro Trial",
            "free": "Free",
        }
        for em in ordered_emails:
            info = _merge_account_sources(
                pool_map.get(em), summary_q.get(em), local_q.get(em)
            )
            tos_ok = bool(info.get("tos_healthy", True))
            g5_pct = _resolve_pct(info, "gemini_5h_pct", "gemini_rem")
            gw_pct = _resolve_pct(info, "gemini_weekly_pct", "gemini_weekly_rem")
            c5_pct = _resolve_pct(info, "claude_5h_pct", "claude_rem")
            cw_pct = _resolve_pct(info, "claude_weekly_pct", "claude_weekly_rem")

            # Binding effective pct (for sorting / legacy consumers) WITHOUT overwriting g5_pct
            if g5_pct is not None and gw_pct is not None:
                eff_pct: float | None = min(g5_pct, gw_pct)
            else:
                eff_pct = g5_pct if g5_pct is not None else gw_pct

            exhausted = bool(info.get("quota_exhausted", False)) or (
                eff_pct is not None and eff_pct <= 0.01
            )
            if not tos_ok:
                eff_pct = 0.0
                g5_pct = 0.0 if g5_pct is not None else None
                gw_pct = 0.0 if gw_pct is not None else None
                c5_pct = 0.0 if c5_pct is not None else None
                cw_pct = 0.0 if cw_pct is not None else None
            elif exhausted:
                eff_pct = 0.0
                gw_pct = 0.0 if gw_pct is not None else None

            no_data = g5_pct is None and gw_pct is None and not exhausted
            if not tos_ok:
                eff_status = "tos_violation"
            elif exhausted:
                eff_status = "quota_exhausted"
            elif no_data:
                eff_status = "unknown"
            else:
                eff_status = "ok"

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
                    "quota_pct": eff_pct,
                    "gemini_5h_pct": g5_pct,
                    "gemini_weekly_pct": gw_pct,
                    "claude_pct": c5_pct,
                    "claude_5h_pct": c5_pct,
                    "claude_weekly_pct": cw_pct,
                    "tier": tier_label,
                    "plan_tier": plan_tier,
                    "tier_source": info.get("tier_source"),
                    "status": eff_status,
                    "rank_tier": rank_tier,
                    "weekly_started": bool(wk_reset),
                    "gemini_weekly_reset": wk_reset,
                    "claude_reset": None
                    if not tos_ok
                    else _future_iso(info.get("claude_reset"), now_ts),
                    "claude_weekly_reset": None
                    if not tos_ok
                    else _future_iso(info.get("claude_weekly_reset"), now_ts),
                    "available_at": avail_at,
                    "weekly_budget_usd": info.get("weekly_budget_usd"),
                    "five_hour_budget_usd": info.get("five_hour_budget_usd"),
                    "rate_limited": exhausted
                    or (eff_pct is not None and eff_pct <= 5.0),
                    "tos_healthy": tos_ok,
                    "tos_status": info.get("tos_status") or "ok",
                    "tos_source_account": info.get("tos_source_account"),
                    "tos_appeal_url": info.get("tos_appeal_url"),
                    "tos_reason_detail": info.get("tos_reason_detail"),
                    "tos_next_recheck_ts": info.get("tos_next_recheck_ts"),
                    "tos_recheck_count": info.get("tos_recheck_count"),
                    "family_group": info.get("family_group"),
                    "cooldown_until": cooldown_until,
                    "last_checked": info.get("last_checked"),
                    "token_status": info.get("token_status"),
                    "token_expires_at": info.get("token_expires_at"),
                    "has_refresh_token": info.get("has_refresh_token"),
                    "stale": bool(info.get("stale", False)),
                    "quota_source": info.get("quota_source"),
                }
            )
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
        cfg_entries = getattr(hass, "config_entries", None)
        cfg_entry = (
            cfg_entries.async_get_entry(entry_id) if cfg_entries is not None else None
        )
        entry_opts = (cfg_entry.options if cfg_entry else {}) or {}
        entry_data = (cfg_entry.data if cfg_entry else {}) or {}
        raw_os_updates = health.get("os_updates")
        os_updates_info: dict[str, Any] = (
            dict(raw_os_updates) if isinstance(raw_os_updates, dict) else {}
        )
        os_entity_id: str | None = None
        skipped_version: str | None = None
        os_in_progress = bool(os_updates_info.get("in_progress"))
        try:
            from homeassistant.helpers import entity_registry as er

            ent_reg = er.async_get(hass)
            os_entity_id = ent_reg.async_get_entity_id(
                "update", DOMAIN, f"{entry_id}_os_system_update"
            )
            if os_entity_id:
                st_obj = hass.states.get(os_entity_id)
                if st_obj is not None:
                    sv = st_obj.attributes.get("skipped_version")
                    skipped_version = str(sv).strip() if sv else None
                    os_in_progress = bool(
                        st_obj.attributes.get("in_progress") or os_in_progress
                    )
        except Exception as err:
            _LOGGER.debug(
                "Could not resolve OS update entity for %s: %s", entry_id, err
            )
        latest_os_ver = str(os_updates_info.get("latest_version") or "").strip()
        os_updates_info.setdefault(
            "pending_count", len(os_updates_info.get("updates") or [])
        )
        os_updates_info["entity_id"] = os_entity_id
        os_updates_info["skipped_version"] = skipped_version
        os_updates_info["skipped"] = bool(
            skipped_version and latest_os_ver and skipped_version == latest_os_ver
        )
        os_updates_info["in_progress"] = os_in_progress
        instances.append(
            {
                "entry_id": entry_id,
                "name": getattr(rt.device_info, "name", None) or "Antigravity Headless",
                "instance_type": inst_type,
                "ingress_url": ingress_url,
                "healthy": bool(rt.health_coordinator.last_update_success),
                "cluster_enabled": bool(
                    entry_opts.get(
                        CONF_CLUSTER_ENABLED,
                        entry_data.get(CONF_CLUSTER_ENABLED, True),
                    )
                ),
                "is_primary_node": bool(
                    entry_opts.get(
                        CONF_IS_PRIMARY_NODE,
                        entry_data.get(CONF_IS_PRIMARY_NODE, False),
                    )
                ),
                "node_priority": str(
                    entry_opts.get(CONF_NODE_PRIORITY)
                    or entry_data.get(CONF_NODE_PRIORITY)
                    or (
                        "high"
                        if bool(
                            entry_opts.get(
                                CONF_IS_PRIMARY_NODE,
                                entry_data.get(CONF_IS_PRIMARY_NODE, False),
                            )
                        )
                        else "normal"
                    )
                ),
                "version": health.get("version"),
                "active_account": active_em,
                "active_model_family": str(
                    quota.get("active_model_family")
                    or getattr(rt.quota_coordinator, "_active_model_family", "gemini")
                    or "gemini"
                ),
                "active_model_override": quota.get("active_model_override")
                or getattr(rt.quota_coordinator, "_active_model_override", None),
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
                "busy": bool(health.get("running")),
                "auto_switch_enabled": bool(
                    getattr(rt.quota_coordinator, "auto_switch_enabled", False)
                ),
                "auto_switch_diagnostics": getattr(
                    rt.quota_coordinator, "last_switch_diagnostics", None
                )
                or quota.get("auto_switch_diagnostics"),
                "cluster_summary": quota.get("cluster_summary")
                or health.get("cluster_summary"),
                "last_task_summary": health.get("last_task_summary"),
                "last_diagnosis": health.get("last_diagnosis"),
                "os_updates": os_updates_info,
                "accounts": account_items,
            }
        )
    fleet = build_fleet_summary(instances)
    usage_by_email = fleet.get("usage_by_email") or {}
    for inst in instances:
        for acc in inst.get("accounts") or []:
            em = str(acc.get("email") or "").strip()
            acc["used_by_nodes"] = list(usage_by_email.get(em) or [])
    connection.send_result(msg["id"], {"instances": instances, "fleet": fleet})


def async_register_ws_api(hass: HomeAssistant) -> None:
    """Register agy_headless WebSocket commands once."""
    if hass.data.get(f"{DOMAIN}_ws_registered"):
        return
    for cmd in (
        ws_snapshot,
        ws_scrum_state,
        ws_scrum_action,
        ws_quotanap_action,
        ws_sessions,
        ws_session_history,
        ws_session_action,
        ws_cleanup_sessions,
        ws_compact_session,
        ws_list_permissions,
        ws_respond_permission,
        ws_send_prompt,
        ws_oauth_login,
        ws_usage,
        ws_update_settings,
        ws_switch_account,
        ws_recheck_tos,
        ws_logout_account,
        ws_cluster_sync_tokens,
        ws_cluster_rebalance,
        ws_quota_overview,
    ):
        websocket_api.async_register_command(hass, cmd)
    async_register_admin_ws(hass)
    async_register_fleet_ws(hass)
    async_register_state_ws(hass)
    hass.data[f"{DOMAIN}_ws_registered"] = True
