"""ToS-safe persistent TTL & negative cache for Antigravity Headless."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import Any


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

    def prune_stale(self, max_age_seconds: float = 30 * 86400.0, now: float | None = None) -> int:
        """Remove stale account records not checked within max_age_seconds."""
        cur = time.time() if now is None else now
        stale = [
            em
            for em, inf in self._accounts.items()
            if float(inf.get("last_checked") or 0) > 0 and (cur - float(inf.get("last_checked") or 0)) > max_age_seconds
        ]
        for em in stale:
            self._accounts.pop(em, None)
        return len(stale)

    def merge_accounts(self, account_quotas: dict[str, dict[str, Any]], now: float | None = None) -> None:
        """Merge account-level quota/ToS records from any node update without clobbering known data with None."""
        cur = time.time() if now is None else now
        for email, info in account_quotas.items():
            if not email or not isinstance(info, dict):
                continue
            prev = self._accounts.get(email, {})
            merged = dict(prev)
            for k, v in info.items():
                if v is None and merged.get(k) is not None:
                    continue
                merged[k] = v
            if info.get("gemini_rem") is None and prev.get("quota_exhausted"):
                merged["quota_exhausted"] = True
            merged["email"] = email
            merged["last_checked"] = float(info.get("last_checked") or prev.get("last_checked") or cur)
            self._accounts[email] = merged

    def mark_account_status(
        self,
        email: str,
        *,
        quota_exhausted: bool | None = None,
        tos_healthy: bool | None = None,
        tos_status: str | None = None,
        propagate_family: bool = True,
        now: float | None = None,
    ) -> None:
        """Update exhaustion/ToS status for a single account (and optionally its family siblings)."""
        key = str(email or "").strip()
        if not key:
            return
        cur = time.time() if now is None else now
        targets = [key]
        if propagate_family and quota_exhausted:
            targets.extend(sorted(self.family_siblings(key)))
        for idx, target in enumerate(targets):
            entry = dict(self._accounts.get(target) or {"email": target})
            if quota_exhausted is not None:
                entry["quota_exhausted"] = quota_exhausted
                if quota_exhausted:
                    entry["gemini_rem"] = 0.0
            if tos_healthy is not None and idx == 0:
                entry["tos_healthy"] = tos_healthy
                entry["eligible"] = tos_healthy
            if tos_status is not None:
                entry["tos_status"] = tos_status if idx == 0 else "family_quota_exhausted"
            entry["last_checked"] = cur
            self._accounts[target] = entry

    def family_groups(self) -> dict[str, list[str]]:
        """Infer Google Family Sharing groups from matching weekly/quota reset timestamps."""
        buckets: list[tuple[float, list[str]]] = []
        for email in sorted(self._accounts):
            info = self._accounts[email]
            rst = _parse_iso_ts(info.get("gemini_weekly_reset")) or _parse_iso_ts(info.get("claude_weekly_reset"))
            if rst is None:
                continue
            matched = False
            for bucket_ts, members in buckets:
                if abs(bucket_ts - rst) <= 2.0:
                    members.append(email)
                    matched = True
                    break
            if not matched:
                buckets.append((rst, [email]))
        groups: dict[str, list[str]] = {}
        idx = 1
        for _, members in buckets:
            if len(members) > 1:
                groups[f"family_{idx}"] = members
                idx += 1
        return groups

    def family_siblings(self, email: str) -> set[str]:
        """Return other account emails inferred to share a Google Family quota with email."""
        target = str(email or "").strip().lower()
        if not target:
            return set()
        for members in self.family_groups().values():
            lowered = {m.lower() for m in members}
            if target in lowered:
                return {m for m in members if m.lower() != target}
        return set()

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
        allowed_emails: set[str] | None = None,
    ) -> str | None:
        """Select highest-quota healthy account, rejecting ToS-banned, exhausted, and (by default) free accounts."""
        excluded = {e.lower() for e in (exclude_emails or set()) if e}
        assigned = {e.lower() for e in (assigned_emails or set()) if e}
        allowed = {e.lower() for e in allowed_emails if e} if allowed_emails else None
        candidates: list[tuple[int, int, float, str]] = []
        for email, info in self._accounts.items():
            if allowed is not None and email.lower() not in allowed:
                continue
            if email.lower() in excluded:
                continue
            if not bool(info.get("tos_healthy", True)) or not bool(info.get("eligible", True)):
                continue
            if bool(info.get("quota_exhausted", False)):
                continue
            if paid_only:
                sub = str(info.get("subscription") or "").strip().lower()
                if sub and "free" in sub:
                    continue
            g_rem = info.get("gemini_rem")
            rem = float(g_rem) if isinstance(g_rem, (int, float)) else 0.0
            rem_pct = rem * 100.0 if rem <= 1.0 else rem
            if g_rem is not None and rem_pct <= 5.0:
                continue
            unassigned_rank = 0 if email.lower() in assigned else 1
            known_quota_rank = 1 if g_rem is not None else 0
            candidates.append((unassigned_rank, known_quota_rank, rem_pct, email))
        if not candidates:
            return None
        candidates.sort(key=lambda item: (item[0], item[1], item[2]), reverse=True)
        return candidates[0][3]

    def next_ready_account(self, now: float | None = None) -> tuple[str | None, str | None]:
        """Return (earliest_future_reset_iso, email) among non-banned accounts waiting for reset."""
        cur = time.time() if now is None else now
        earliest: tuple[float, str, str] | None = None
        for email, info in self._accounts.items():
            if not bool(info.get("tos_healthy", True)) or not bool(info.get("eligible", True)):
                continue
            if not bool(info.get("quota_exhausted", False)):
                continue
            rst = info.get("gemini_reset") or info.get("claude_reset")
            if isinstance(rst, str) and rst.strip():
                try:
                    dt = datetime.fromisoformat(rst.strip().replace("Z", "+00:00"))
                    dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
                    rst_ts = dt.timestamp()
                except ValueError:
                    continue
                if rst_ts <= cur:
                    continue
                if earliest is None or rst_ts < earliest[0]:
                    earliest = (rst_ts, rst.strip(), email)
        return (earliest[1], earliest[2]) if earliest else (None, None)

    def summary(self) -> dict[str, Any]:
        """Compute fleet-wide account summary for sensors & attributes."""
        healthy = [
            em
            for em, inf in self._accounts.items()
            if bool(inf.get("tos_healthy", True))
            and bool(inf.get("eligible", True))
            and not bool(inf.get("quota_exhausted", False))
        ]
        groups = self.family_groups()
        email_to_group = {em: gid for gid, members in groups.items() for em in members}
        next_rst, next_em = self.next_ready_account()
        return {
            "healthy_accounts": len(healthy),
            "total_accounts": len(self._accounts),
            "next_account_ready": next_rst,
            "next_available_account": next_em,
            "family_groups": groups,
            "accounts_summary": {
                em: {
                    "gemini_rem": inf.get("gemini_rem"),
                    "claude_rem": inf.get("claude_rem"),
                    "gemini_reset": inf.get("gemini_reset"),
                    "tos_healthy": inf.get("tos_healthy", True),
                    "quota_exhausted": inf.get("quota_exhausted", False),
                    "assigned_node": inf.get("assigned_node"),
                    "family_group": email_to_group.get(em),
                }
                for em, inf in sorted(self._accounts.items())
            },
        }


class GitHubReleaseCache:
    """Shared 24-hour persisted cache for GitHub Releases API with ETag and rate-limit backoff."""

    def __init__(self, initial: dict[str, Any] | None = None) -> None:
        self._data: dict[str, Any] = dict(initial or {})

    def export(self) -> dict[str, Any]:
        """Return JSON-serializable cache snapshot."""
        return dict(self._data)

    def should_fetch(self, ttl_seconds: int = 86400, now: float | None = None) -> bool:
        """Return True when TTL (or short retry window if notes are missing) and rate-limit backoff have elapsed."""
        cur = time.time() if now is None else now
        rate_limit_until = float(self._data.get("rate_limit_until") or 0)
        if cur < rate_limit_until:
            return False
        last_checked = float(self._data.get("last_checked") or 0)
        if not self.release_notes:
            return (cur - last_checked) >= min(900, max(60, ttl_seconds))
        return (cur - last_checked) >= max(3600, ttl_seconds)

    @property
    def etag(self) -> str | None:
        val = self._data.get("etag")
        return str(val) if isinstance(val, str) and val else None

    @property
    def release_notes(self) -> str | None:
        val = self._data.get("release_notes")
        return str(val) if isinstance(val, str) and val.strip() else None

    @property
    def latest_version(self) -> str | None:
        val = self._data.get("latest_version")
        return str(val) if isinstance(val, str) and val.strip() else None

    def record_success(
        self,
        *,
        latest_version: str | None = None,
        release_notes: str | None = None,
        etag: str | None = None,
        now: float | None = None,
    ) -> None:
        """Record a successful GitHub/manifest fetch."""
        cur = time.time() if now is None else now
        self._data["last_checked"] = cur
        self._data["rate_limit_until"] = 0
        if latest_version:
            self._data["latest_version"] = latest_version
        if release_notes:
            self._data["release_notes"] = release_notes
        if etag:
            self._data["etag"] = etag

    def record_not_modified(self, now: float | None = None) -> None:
        """Record HTTP 304 Not Modified to reset the 24h timer."""
        cur = time.time() if now is None else now
        self._data["last_checked"] = cur
        self._data["rate_limit_until"] = 0

    def record_rate_limit(self, reset_ts: float | None = None, now: float | None = None) -> None:
        """Record GitHub rate-limit backoff (at least 1 hour, or until X-RateLimit-Reset)."""
        cur = time.time() if now is None else now
        until = max(cur + 3600, float(reset_ts or 0))
        self._data["rate_limit_until"] = until
