"""ToS-safe persistent TTL & negative cache for Antigravity Headless."""

from __future__ import annotations

import time
from typing import Any


class QuotaCache:
    """In-memory + serializable cache with positive TTL and negative error backoff."""

    def __init__(self, initial: dict[str, Any] | None = None) -> None:
        self._data: dict[str, dict[str, Any]] = dict(initial or {})

    def export(self) -> dict[str, dict[str, Any]]:
        """Return a JSON-serializable snapshot of cached entries."""
        return dict(self._data)

    def get_valid(self, key: str, ttl_seconds: int, now: float | None = None) -> dict[str, Any] | None:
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

    def set_success(self, key: str, payload: dict[str, Any], now: float | None = None) -> None:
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


class AccountPoolCache:
    """Fleet-wide shared account quota & ToS cache across all HA entries."""

    def __init__(self, initial: dict[str, dict[str, Any]] | None = None) -> None:
        self._accounts: dict[str, dict[str, Any]] = dict(initial or {})

    def export(self) -> dict[str, dict[str, Any]]:
        """Return JSON-serializable account pool snapshot."""
        return dict(self._accounts)

    def merge_accounts(self, account_quotas: dict[str, dict[str, Any]], now: float | None = None) -> None:
        """Merge account-level quota/ToS records from any node update."""
        cur = time.time() if now is None else now
        for email, info in account_quotas.items():
            if not email or not isinstance(info, dict):
                continue
            prev = self._accounts.get(email, {})
            merged = {**prev, **info, "email": email, "last_checked": float(info.get("last_checked") or cur)}
            self._accounts[email] = merged

    def get_fresh_account(self, email: str, ttl_seconds: int, now: float | None = None) -> dict[str, Any] | None:
        """Return shared account snapshot if checked recently by any node."""
        entry = self._accounts.get(email)
        if not isinstance(entry, dict):
            return None
        cur = time.time() if now is None else now
        last_checked = float(entry.get("last_checked") or 0)
        if last_checked > 0 and (cur - last_checked) < max(0, ttl_seconds):
            return dict(entry)
        return None

    def best_switch_candidate(
        self,
        exclude_emails: set[str] | None = None,
        assigned_emails: set[str] | None = None,
        paid_only: bool = True,
    ) -> str | None:
        """Select highest-quota healthy account, rejecting ToS-banned, exhausted, and (by default) free accounts."""
        excluded = {e.lower() for e in (exclude_emails or set()) if e}
        assigned = {e.lower() for e in (assigned_emails or set()) if e}
        candidates: list[tuple[int, float, str]] = []
        for email, info in self._accounts.items():
            if email.lower() in excluded:
                continue
            if not bool(info.get("tos_healthy", True)) or not bool(info.get("eligible", True)):
                continue
            if bool(info.get("quota_exhausted", False)):
                continue
            if paid_only:
                sub = str(info.get("subscription") or "").strip().lower()
                if not sub or "free" in sub:
                    continue
            g_rem = info.get("gemini_rem")
            rem = float(g_rem) if isinstance(g_rem, (int, float)) else 0.0
            if rem <= 5.0 and g_rem is not None:
                continue
            unassigned_rank = 0 if email.lower() in assigned else 1
            candidates.append((unassigned_rank, rem, email))
        if not candidates:
            return None
        candidates.sort(key=lambda item: (item[0], item[1]), reverse=True)
        return candidates[0][2]

    def next_ready_account(self) -> tuple[str | None, str | None]:
        """Return (earliest_reset_iso, email) among non-banned accounts waiting for reset."""
        earliest: tuple[str, str] | None = None
        for email, info in self._accounts.items():
            if not bool(info.get("tos_healthy", True)) or not bool(info.get("eligible", True)):
                continue
            if not bool(info.get("quota_exhausted", False)):
                continue
            rst = info.get("gemini_reset") or info.get("claude_reset")
            if isinstance(rst, str) and rst.strip():
                if earliest is None or rst < earliest[0]:
                    earliest = (rst, email)
        return earliest if earliest else (None, None)

    def summary(self) -> dict[str, Any]:
        """Compute fleet-wide account summary for sensors & attributes."""
        healthy = [
            em
            for em, inf in self._accounts.items()
            if bool(inf.get("tos_healthy", True))
            and bool(inf.get("eligible", True))
            and not bool(inf.get("quota_exhausted", False))
        ]
        next_rst, next_em = self.next_ready_account()
        return {
            "healthy_accounts": len(healthy),
            "total_accounts": len(self._accounts),
            "next_account_ready": next_rst,
            "next_available_account": next_em,
            "accounts_summary": {
                em: {
                    "gemini_rem": inf.get("gemini_rem"),
                    "claude_rem": inf.get("claude_rem"),
                    "gemini_reset": inf.get("gemini_reset"),
                    "tos_healthy": inf.get("tos_healthy", True),
                    "quota_exhausted": inf.get("quota_exhausted", False),
                    "assigned_node": inf.get("assigned_node"),
                }
                for em, inf in sorted(self._accounts.items())
            },
        }
