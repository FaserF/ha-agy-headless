"""ToS-safe persistent TTL & negative cache for Antigravity Headless."""

from __future__ import annotations

import time
from typing import Any

from .cache_common import (
    _CLEARABLE_FIELDS,
    _NON_TOS_STATUSES,
    _parse_iso_ts,
    _to_percent,
)


class QuotaCache:
    """In-memory + serializable cache with positive TTL and negative error backoff."""

    def __init__(self, initial: dict[str, Any] | None = None) -> None:
        self._data: dict[str, dict[str, Any]] = dict(initial or {})

    def export(self) -> dict[str, dict[str, Any]]:
        """Return a JSON-serializable snapshot of cached entries."""
        return dict(self._data)

    def get_valid(
        self, key: str, ttl_seconds: int, now: float | None = None
    ) -> dict[str, Any] | None:
        """Return cached payload if within positive TTL or active negative backoff."""
        entry = self._data.get(key)
        if not isinstance(entry, dict):
            return None
        ts = float(entry.get("ts", 0))
        cur = time.time() if now is None else now
        if entry.get("negative"):
            backoff_until = float(entry.get("backoff_until", 0))
            if cur < backoff_until:
                return entry.get("payload")
            return None
        if (cur - ts) < max(0, ttl_seconds):
            return entry.get("payload")
        return None

    def set_success(
        self, key: str, payload: dict[str, Any], now: float | None = None
    ) -> None:
        """Store a successful probe result."""
        cur = time.time() if now is None else now
        self._data[key] = {"ts": cur, "negative": False, "payload": dict(payload)}

    def set_negative(
        self,
        key: str,
        payload: dict[str, Any],
        backoff_seconds: int,
        now: float | None = None,
    ) -> None:
        """Store a negative/rate-limited result so repeated polls back off."""
        cur = time.time() if now is None else now
        self._data[key] = {
            "ts": cur,
            "negative": True,
            "backoff_until": cur + max(60, backoff_seconds),
            "payload": dict(payload),
        }


from .cache_pool import AccountPoolCache, plan_tier_rank
from .cache_release import GitHubReleaseCache

__all__ = [
    "AccountPoolCache",
    "GitHubReleaseCache",
    "QuotaCache",
    "_CLEARABLE_FIELDS",
    "_NON_TOS_STATUSES",
    "_parse_iso_ts",
    "_to_percent",
    "plan_tier_rank",
]
