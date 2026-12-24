"""Quota payload normalization helpers for AgyHeadlessClient."""

from __future__ import annotations

import logging
from datetime import UTC, datetime
from typing import Any

from .const import TOS_SIGNAL_REASONS

_LOGGER = logging.getLogger(__name__)


def _parse_reset_iso(value: Any) -> str | None:
    """Convert epoch seconds/ms or ISO string into a JSON-safe UTC ISO-8601 string."""
    if value is None or value == "" or value == 0 or value == 0.0:
        return None
    if isinstance(value, datetime):
        dt = value if value.tzinfo else value.replace(tzinfo=UTC)
        return dt.astimezone(UTC).isoformat()
    if isinstance(value, (int, float)):
        ts = float(value)
        if ts <= 0:
            return None
        if ts > 1e12:
            ts /= 1000.0
        return datetime.fromtimestamp(ts, tz=UTC).isoformat()
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return None
        try:
            return _parse_reset_iso(float(text))
        except ValueError as err:
            _LOGGER.debug("Reset value %r is not epoch float: %s", text, err)
        try:
            dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
            dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
            return dt.astimezone(UTC).isoformat()
        except ValueError:
            return None
    return None


def _normalize_pct(
    raw_val: Any,
    *,
    explicit_pct: Any = None,
    scale: str | None = None,
) -> float | None:
    """Normalize quota remaining value to a 0.0..100.0 percentage."""
    if isinstance(explicit_pct, (int, float)) and not isinstance(explicit_pct, bool):
        return round(float(explicit_pct), 1)
    if not isinstance(raw_val, (int, float)) or isinstance(raw_val, bool):
        return None
    val = float(raw_val)
    norm_scale = str(scale or "").strip().lower()
    if norm_scale == "fraction":
        return round(val * 100.0, 1)
    if norm_scale == "percent":
        return round(val, 1)
    if 0.0 <= val <= 1.0:
        return round(val * 100.0, 1)
    return round(val, 1)


def _normalize_account_entry(
    em: str, info: dict[str, Any], top_scale: str | None
) -> dict[str, Any]:
    """Normalize a single account_quotas entry to percentage scale."""
    scale = str(info.get("quota_scale") or top_scale or "").strip() or None
    return {
        "email": em,
        "quota_scale": "percent",
        "gemini_rem": _normalize_pct(
            info.get("gemini_rem"),
            explicit_pct=(
                info.get("gemini_5h_pct")
                if info.get("gemini_5h_pct") is not None
                else info.get("gemini_rem_pct")
            ),
            scale=scale,
        ),
        "claude_rem": _normalize_pct(
            info.get("claude_rem"),
            explicit_pct=(
                info.get("claude_5h_pct")
                if info.get("claude_5h_pct") is not None
                else info.get("claude_rem_pct")
            ),
            scale=scale,
        ),
        "gemini_weekly_rem": _normalize_pct(
            info.get("gemini_weekly_rem"),
            explicit_pct=(
                info.get("gemini_weekly_pct")
                if info.get("gemini_weekly_pct") is not None
                else info.get("gemini_weekly_rem_pct")
            ),
            scale=scale,
        ),
        "claude_weekly_rem": _normalize_pct(
            info.get("claude_weekly_rem"),
            explicit_pct=(
                info.get("claude_weekly_pct")
                if info.get("claude_weekly_pct") is not None
                else info.get("claude_weekly_rem_pct")
            ),
            scale=scale,
        ),
        "gemini_reset": _parse_reset_iso(info.get("gemini_reset")),
        "claude_reset": _parse_reset_iso(info.get("claude_reset")),
        "gemini_weekly_reset": _parse_reset_iso(info.get("gemini_weekly_reset")),
        "claude_weekly_reset": _parse_reset_iso(info.get("claude_weekly_reset")),
        "tos_healthy": bool(info.get("tos_healthy", True)),
        "tos_status": info.get("tos_status", "ok"),
        "tos_source_account": info.get("tos_source_account"),
        "quota_exhausted": bool(info.get("quota_exhausted", False)),
        "eligible": bool(info.get("eligible", True)),
        "subscription": info.get("subscription"),
        "plan_tier": info.get("plan_tier"),
        "weekly_budget_usd": info.get("weekly_budget_usd"),
        "five_hour_budget_usd": info.get("five_hour_budget_usd"),
        "family_group": info.get("family_group"),
        "assigned_node": info.get("assigned_node"),
        "last_checked": info.get("last_checked"),
        "token_status": info.get("token_status"),
        "token_expires_at": info.get("token_expires_at"),
        "has_refresh_token": info.get("has_refresh_token"),
        "stale": bool(info.get("stale", False)),
        "quota_source": info.get("quota_source"),
    }


def _normalize_quota_payload(
    raw: dict[str, Any], fallback_provider: str
) -> dict[str, Any]:
    """Normalize quota, ToS, and AGY-Context-Plugin fields from any backend payload."""
    raw_usage = raw.get("usage")
    usage: dict[str, Any] = raw_usage if isinstance(raw_usage, dict) else {}

    def _u(key: str, default: Any = None) -> Any:
        val = usage.get(key)
        if val is not None:
            return val
        val = raw.get(key)
        return default if val is None else val

    reason = str(raw.get("reason") or raw.get("reason_code") or "").lower()
    tos_status = str(
        raw.get("tos_status") or ("violation" if reason in TOS_SIGNAL_REASONS else "ok")
    )
    if "tos_healthy" in raw and isinstance(raw["tos_healthy"], bool):
        tos_healthy = raw["tos_healthy"]
        if not tos_healthy and tos_status == "ok":
            tos_status = "violation"
    else:
        tos_healthy = tos_status in {"ok", "disabled"}

    top_scale = str(raw.get("quota_scale") or "").strip() or None
    g_val = _normalize_pct(
        raw.get("gemini_rem"),
        explicit_pct=(
            raw.get("gemini_5h_pct")
            if raw.get("gemini_5h_pct") is not None
            else raw.get("gemini_rem_pct")
        ),
        scale=top_scale,
    )
    gw_val = _normalize_pct(
        raw.get("gemini_weekly_rem"),
        explicit_pct=(
            raw.get("gemini_weekly_pct")
            if raw.get("gemini_weekly_pct") is not None
            else raw.get("gemini_weekly_rem_pct")
        ),
        scale=top_scale,
    )
    c_val = _normalize_pct(
        raw.get("claude_rem"),
        explicit_pct=(
            raw.get("claude_5h_pct")
            if raw.get("claude_5h_pct") is not None
            else raw.get("claude_rem_pct")
        ),
        scale=top_scale,
    )
    cw_val = _normalize_pct(
        raw.get("claude_weekly_rem"),
        explicit_pct=(
            raw.get("claude_weekly_pct")
            if raw.get("claude_weekly_pct") is not None
            else raw.get("claude_weekly_rem_pct")
        ),
        scale=top_scale,
    )

    exhausted = bool(raw.get("quota_exhausted", False))
    if isinstance(g_val, (int, float)) and g_val <= 5.0:
        exhausted = True
    if g_val is None and exhausted:
        g_val = 0.0

    backoff_state = str(
        raw.get("backoff_state")
        or ("paused" if not tos_healthy else ("fallback" if exhausted else "active"))
    )
    active_account = raw.get("active_account") or raw.get("email")
    raw_accounts = raw.get("accounts")
    accounts: list[Any] = (
        raw_accounts
        if isinstance(raw_accounts, list)
        else ([active_account] if active_account else [])
    )
    accounts_count = int(raw.get("accounts_count") or len(accounts))
    raw_quotas = raw.get("account_quotas")
    account_quotas: dict[str, dict[str, Any]] = {}
    if isinstance(raw_quotas, dict):
        for em, info in raw_quotas.items():
            if isinstance(info, dict):
                account_quotas[em] = _normalize_account_entry(em, info, top_scale)

    ctx_avail = bool(raw.get("context_plugin_available") or usage.get("available"))
    cost_today = _u("cost_today_usd")
    if cost_today is None:
        cost_today = _u("today_cost_usd")
    if cost_today is None and ctx_avail:
        cost_today = 0.0

    sub_stats = _u("subagent_stats")
    return {
        "quota_scale": "percent",
        "active_account": active_account,
        "subscription": raw.get("subscription"),
        "plan_tier": raw.get("plan_tier"),
        "weekly_budget_usd": raw.get("weekly_budget_usd"),
        "five_hour_budget_usd": raw.get("five_hour_budget_usd"),
        "accounts": accounts,
        "accounts_count": accounts_count,
        "account_quotas": account_quotas,
        "gemini_rem": g_val,
        "gemini_weekly_rem": gw_val,
        "claude_rem": c_val,
        "claude_weekly_rem": cw_val,
        "gemini_reset": _parse_reset_iso(raw.get("gemini_reset")),
        "claude_reset": _parse_reset_iso(raw.get("claude_reset")),
        "gemini_weekly_reset": _parse_reset_iso(raw.get("gemini_weekly_reset")),
        "claude_weekly_reset": _parse_reset_iso(raw.get("claude_weekly_reset")),
        "tos_status": tos_status,
        "tos_healthy": tos_healthy,
        "quota_exhausted": exhausted,
        "quota_exhausted_source": raw.get("quota_exhausted_source"),
        "backoff_state": backoff_state,
        "fallback_provider": fallback_provider
        if (exhausted and fallback_provider and fallback_provider.lower() != "none")
        else None,
        "reason": reason or None,
        "last_probe": _parse_reset_iso(raw.get("last_probe")),
        "context_plugin_available": ctx_avail,
        "context_usage_pct": _u("context_usage_pct", 0.0 if ctx_avail else None),
        "context_tokens_used": _u("context_tokens_used", 0 if ctx_avail else None),
        "context_limit": _u("context_limit", 0 if ctx_avail else None),
        "prompt_cache_hit_pct": _u("prompt_cache_hit_pct", 0.0 if ctx_avail else None),
        "cached_tokens": int(_u("cached_tokens", 0) or 0),
        "fresh_tokens": int(_u("fresh_tokens", 0) or 0),
        "cache_freshness": _u("cache_freshness"),
        "cache_ttl_remaining_sec": _u("cache_ttl_remaining_sec"),
        "efficiency_score": _u("efficiency_score", 0.0 if ctx_avail else None),
        "burn_rate_eta": _u("burn_rate_eta") or ("Idle" if ctx_avail else None),
        "cost_today_usd": cost_today,
        "cost_30d_usd": _u("cost_30d_usd", 0.0 if ctx_avail else None),
        "cost_session_quota_pct": _u(
            "cost_session_quota_pct", 0.0 if ctx_avail else None
        ),
        "active_conversations": _u("active_conversations", 0 if ctx_avail else None),
        "accounts_usage": _u("accounts_usage", {} if ctx_avail else None),
        "total_sessions": int(_u("total_sessions", 0) or 0),
        "days_active": int(_u("days_active", 0) or 0),
        "longest_streak_days": int(_u("longest_streak_days", 0) or 0),
        "tool_calls_total": int(_u("tool_calls_total", 0) or 0),
        "errors_total": int(_u("errors_total", 0) or 0),
        "unfinished_tasks_count": int(raw.get("unfinished_tasks_count") or 0),
        "unfinished_task_id": raw.get("unfinished_task_id"),
        "unfinished_task_age_minutes": raw.get("unfinished_task_age_minutes"),
        "unfinished_task_reason": raw.get("unfinished_task_reason"),
        "auto_resume_enabled": bool(raw.get("auto_resume_enabled", True)),
        "last_resumed_task_id": raw.get("last_resumed_task_id"),
        "last_resumed_at": raw.get("last_resumed_at"),
        "tokens_per_second": _u("tps")
        if _u("tps") is not None
        else _u("tokens_per_second"),
        "ttft_ms": _u("ttft_ms"),
        "cache_hit_rate_pct": _u("cache_hit_rate_pct"),
        "today_tokens": int(_u("today_tokens", 0) or 0),
        "usage_7d": _u("usage_7d") if isinstance(_u("usage_7d"), dict) else {},
        "usage_30d": _u("usage_30d") if isinstance(_u("usage_30d"), dict) else {},
        "top_models": _u("top_models") if isinstance(_u("top_models"), list) else [],
        "top_projects": _u("top_projects")
        if isinstance(_u("top_projects"), list)
        else [],
        "subagent_stats": sub_stats if isinstance(sub_stats, dict) else {},
        "active_session_tokens": int(_u("active_session_tokens", 0) or 0),
        "usage_available": bool(usage.get("available", False))
        if usage
        else bool(raw.get("usage_available", False)),
        "hardware": _u("hardware") if isinstance(_u("hardware"), dict) else None,
        "auto_switch_diagnostics": raw.get("auto_switch_diagnostics"),
        "cluster_summary": raw.get("cluster_summary"),
    }
