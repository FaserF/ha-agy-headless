"""Shared quota normalization constants and helpers for AgyHeadless caches."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

_NON_TOS_STATUSES = frozenset(
    {
        "ok",
        "disabled",
        "rate_limited",
        "auth_expired",
        "missing_token",
        "unauthenticated",
        "family_quota_exhausted",
    }
)


_CLEARABLE_FIELDS = frozenset(
    {
        "gemini_reset",
        "claude_reset",
        "gemini_weekly_reset",
        "claude_weekly_reset",
        "claude_rem",
        "claude_weekly_rem",
        "family_group",
        "tos_source_account",
        "tos_appeal_url",
        "tos_reason_detail",
        "tos_next_recheck_ts",
        "tos_recheck_count",
        "tos_confirmed_ban",
    }
)


def _to_percent(val: Any, scale: str | None = None) -> float | None:
    """Normalize a quota value to 0.0..100.0 percentage respecting explicit scale."""
    if not isinstance(val, (int, float)) or isinstance(val, bool):
        return None
    f = float(val)
    norm_scale = str(scale or "").strip().lower()
    if norm_scale == "fraction":
        return f * 100.0
    if norm_scale == "percent":
        return f
    if 0.0 <= f <= 1.0:
        return f * 100.0
    return f


def _parse_iso_ts(val: Any) -> float | None:
    """Parse an ISO-8601 timestamp string into UTC epoch seconds."""
    if not isinstance(val, str) or not val.strip():
        return None
    try:
        dt = datetime.fromisoformat(val.strip().replace("Z", "+00:00"))
    except ValueError:
        return None
    dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
    return dt.timestamp()

