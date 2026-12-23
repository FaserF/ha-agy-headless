"""Quota payload normalization helpers for AgyHeadlessClient."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from .const import TOS_SIGNAL_REASONS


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
        except ValueError:
            pass
        try:
            dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
            dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
            return dt.astimezone(UTC).isoformat()
        except ValueError:
            return None
    return None


def _normalize_quota_payload(
    raw: dict[str, Any], fallback_provider: str
) -> dict[str, Any]:
    """Normalize quota, ToS, and AGY-Context-Plugin fields from any backend payload."""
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
    exhausted = bool(raw.get("quota_exhausted", False))
    gemini_rem = raw.get("gemini_rem")
    claude_rem = raw.get("claude_rem")
    if isinstance(gemini_rem, (int, float)) and gemini_rem <= 0.05:
        exhausted = True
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
            if not isinstance(info, dict):
                continue
            g = info.get("gemini_rem")
            c = info.get("claude_rem")
            account_quotas[em] = {
                "email": em,
                "gemini_rem": round(float(g) * 100, 1)
                if isinstance(g, (int, float)) and g <= 1.0
                else g,
                "claude_rem": round(float(c) * 100, 1)
                if isinstance(c, (int, float)) and c <= 1.0
                else c,
                "gemini_reset": _parse_reset_iso(info.get("gemini_reset")),
                "claude_reset": _parse_reset_iso(info.get("claude_reset")),
                "gemini_weekly_reset": _parse_reset_iso(
                    info.get("gemini_weekly_reset")
                ),
                "claude_weekly_reset": _parse_reset_iso(
                    info.get("claude_weekly_reset")
                ),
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
                "gemini_weekly_rem": info.get("gemini_weekly_rem"),
                "claude_weekly_rem": info.get("claude_weekly_rem"),
                "assigned_node": info.get("assigned_node"),
                "last_checked": info.get("last_checked"),
                "token_status": info.get("token_status"),
                "token_expires_at": info.get("token_expires_at"),
                "has_refresh_token": info.get("has_refresh_token"),
                "stale": bool(info.get("stale", False)),
                "quota_source": info.get("quota_source"),
            }
    ctx_avail = bool(raw.get("context_plugin_available", False))
    g_val = (
        round(float(gemini_rem) * 100, 1)
        if isinstance(gemini_rem, (int, float)) and gemini_rem <= 1.0
        else gemini_rem
    )
    if g_val is None and exhausted:
        g_val = 0.0
    c_val = (
        round(float(claude_rem) * 100, 1)
        if isinstance(claude_rem, (int, float)) and claude_rem <= 1.0
        else claude_rem
    )
    return {
        "active_account": active_account,
        "subscription": raw.get("subscription"),
        "plan_tier": raw.get("plan_tier"),
        "weekly_budget_usd": raw.get("weekly_budget_usd"),
        "five_hour_budget_usd": raw.get("five_hour_budget_usd"),
        "accounts": accounts,
        "accounts_count": accounts_count,
        "account_quotas": account_quotas,
        "gemini_rem": g_val,
        "claude_rem": c_val,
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
        "context_usage_pct": raw.get("context_usage_pct")
        if raw.get("context_usage_pct") is not None
        else (0.0 if ctx_avail else None),
        "context_tokens_used": raw.get("context_tokens_used")
        if raw.get("context_tokens_used") is not None
        else (0 if ctx_avail else None),
        "context_limit": raw.get("context_limit")
        if raw.get("context_limit") is not None
        else (0 if ctx_avail else None),
        "prompt_cache_hit_pct": raw.get("prompt_cache_hit_pct")
        if raw.get("prompt_cache_hit_pct") is not None
        else (0.0 if ctx_avail else None),
        "efficiency_score": raw.get("efficiency_score")
        if raw.get("efficiency_score") is not None
        else (0.0 if ctx_avail else None),
        "burn_rate_eta": raw.get("burn_rate_eta") or ("Idle" if ctx_avail else None),
        "cost_today_usd": raw.get("cost_today_usd")
        if raw.get("cost_today_usd") is not None
        else (0.0 if ctx_avail else None),
        "cost_30d_usd": raw.get("cost_30d_usd")
        if raw.get("cost_30d_usd") is not None
        else (0.0 if ctx_avail else None),
        "cost_session_quota_pct": raw.get("cost_session_quota_pct")
        if raw.get("cost_session_quota_pct") is not None
        else (0.0 if ctx_avail else None),
        "active_conversations": raw.get("active_conversations")
        if raw.get("active_conversations") is not None
        else (0 if ctx_avail else None),
        "accounts_usage": raw.get("accounts_usage")
        if raw.get("accounts_usage") is not None
        else ({} if ctx_avail else None),
        "unfinished_tasks_count": int(raw.get("unfinished_tasks_count") or 0),
        "unfinished_task_id": raw.get("unfinished_task_id"),
        "unfinished_task_age_minutes": raw.get("unfinished_task_age_minutes"),
        "unfinished_task_reason": raw.get("unfinished_task_reason"),
        "auto_resume_enabled": bool(raw.get("auto_resume_enabled", True)),
        "last_resumed_task_id": raw.get("last_resumed_task_id"),
        "last_resumed_at": raw.get("last_resumed_at"),
        "tokens_per_second": (raw.get("usage") or {}).get("tps")
        if isinstance(raw.get("usage"), dict)
        else raw.get("tokens_per_second"),
        "ttft_ms": (raw.get("usage") or {}).get("ttft_ms")
        if isinstance(raw.get("usage"), dict)
        else raw.get("ttft_ms"),
        "cache_hit_rate_pct": (raw.get("usage") or {}).get("cache_hit_rate_pct")
        if isinstance(raw.get("usage"), dict)
        else raw.get("cache_hit_rate_pct"),
        "today_tokens": int(
            (
                (raw.get("usage") or {}).get("today_tokens")
                if isinstance(raw.get("usage"), dict)
                else raw.get("today_tokens")
            )
            or 0
        ),
        "usage_7d": (raw.get("usage") or {}).get("usage_7d")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("usage_7d") or {}),
        "usage_30d": (raw.get("usage") or {}).get("usage_30d")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("usage_30d") or {}),
        "top_models": (raw.get("usage") or {}).get("top_models")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("top_models") or []),
        "top_projects": (raw.get("usage") or {}).get("top_projects")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("top_projects") or []),
        "subagent_stats": (raw.get("usage") or {}).get("subagent_stats")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("subagent_stats") or {}),
        "active_session_tokens": int(
            (
                (raw.get("usage") or {}).get("active_session_tokens")
                if isinstance(raw.get("usage"), dict)
                else raw.get("active_session_tokens")
            )
            or 0
        ),
        "usage_available": bool((raw.get("usage") or {}).get("available", False))
        if isinstance(raw.get("usage"), dict)
        else bool(raw.get("usage_available", False)),
        "auto_switch_diagnostics": raw.get("auto_switch_diagnostics"),
        "cluster_summary": raw.get("cluster_summary"),
    }
