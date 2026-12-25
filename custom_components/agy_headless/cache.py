"""ToS-safe persistent TTL & negative cache for Antigravity Headless."""

from __future__ import annotations

import time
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


def plan_tier_rank(plan_tier: Any = None, subscription: Any = None) -> int:
    """Rank account tiers: Free (0) < Plus (1) < Pro Trial (2) < Pro (3) < Ultra (4)."""
    raw = f"{plan_tier or ''} {subscription or ''}".strip().lower()
    if "ultra" in raw:
        return 4
    if "trial" in raw:
        return 2
    if "pro" in raw:
        return 3
    if "plus" in raw:
        return 1
    return 0


class AccountPoolCache:
    """Fleet-wide shared account quota & ToS cache across all HA entries."""

    def __init__(self, initial: dict[str, dict[str, Any]] | None = None) -> None:
        self._accounts: dict[str, dict[str, Any]] = dict(initial or {})

    def export(self) -> dict[str, dict[str, Any]]:
        """Return JSON-serializable account pool snapshot."""
        return dict(self._accounts)

    def prune_stale(
        self, max_age_seconds: float = 30 * 86400.0, now: float | None = None
    ) -> int:
        """Remove stale account records not checked within max_age_seconds."""
        cur = time.time() if now is None else now
        stale = [
            em
            for em, inf in self._accounts.items()
            if float(inf.get("last_checked") or 0) > 0
            and (cur - float(inf.get("last_checked") or 0)) > max_age_seconds
        ]
        for em in stale:
            self._accounts.pop(em, None)
        return len(stale)

    def merge_accounts(
        self, account_quotas: dict[str, dict[str, Any]], now: float | None = None
    ) -> None:
        """Merge account-level quota/ToS records from any node update without clobbering fresher or known data."""
        cur = time.time() if now is None else now
        for email, info in account_quotas.items():
            if not email or not isinstance(info, dict):
                continue
            prev = self._accounts.get(email, {})
            prev_ts = float(prev.get("last_checked") or 0)
            info_ts = float(info.get("last_checked") or 0)
            incoming_stale = bool(info.get("stale", False))
            is_stale = prev_ts > 0 and (
                (info_ts > 0 and info_ts < prev_ts) or incoming_stale
            )
            has_incoming_quota = (
                info.get("gemini_rem") is not None
                or info.get("gemini_weekly_rem") is not None
            )
            incoming_status_signal = info.get("tos_healthy") is False or bool(
                info.get("quota_exhausted")
            )
            preserve_prev_quota = is_stale or (
                not has_incoming_quota and not incoming_status_signal
            )
            allow_clear = (
                not incoming_stale
                and not is_stale
                and (info_ts > prev_ts or prev_ts == 0)
                and (has_incoming_quota or incoming_status_signal)
            )

            merged = dict(prev)
            prev_tos_ban = (
                prev.get("tos_healthy") is False
                and str(prev.get("tos_status") or "").strip().lower()
                not in _NON_TOS_STATUSES
            )
            incoming_tos_ban = (
                info.get("tos_healthy") is False
                and str(info.get("tos_status") or "").strip().lower()
                not in _NON_TOS_STATUSES
            )
            for k, v in info.items():
                if k == "last_checked":
                    continue
                if v is None and merged.get(k) is not None:
                    if allow_clear and k in _CLEARABLE_FIELDS:
                        merged[k] = None
                    continue
                if preserve_prev_quota and merged.get(k) is not None:
                    continue
                merged[k] = v

            # A confirmed ToS ban must NEVER be downgraded by a quota-only 100% snapshot.
            if (
                prev_tos_ban
                and not incoming_tos_ban
                and not (
                    info_ts > prev_ts
                    and str(info.get("tos_status") or "").lower() == "unbanned"
                )
            ):
                merged["tos_healthy"] = False
                merged["tos_status"] = prev.get("tos_status") or "tos_violation"
                merged["eligible"] = False
                merged["quota_exhausted"] = True
                merged["gemini_rem"] = 0.0

            if info.get("gemini_rem") is None and prev.get("quota_exhausted"):
                merged["quota_exhausted"] = True

            # Keep eligible consistent with exhaustion, ToS health, and quota presence.
            if (
                merged.get("quota_exhausted")
                or merged.get("tos_healthy") is False
                or (
                    merged.get("gemini_rem") is None
                    and merged.get("gemini_weekly_rem") is None
                )
            ):
                merged["eligible"] = False

            merged["email"] = email
            if preserve_prev_quota and prev_ts > 0:
                merged["last_checked"] = prev_ts
            elif prev_ts or info_ts:
                merged["last_checked"] = max(prev_ts, info_ts)
            else:
                merged["last_checked"] = cur
            self._accounts[email] = merged
        self._reconcile_families()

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
        is_tos_ban = (
            tos_healthy is False
            and str(tos_status or "violation").lower() not in _NON_TOS_STATUSES
        )
        targets = [key]
        if propagate_family and (quota_exhausted or is_tos_ban):
            targets.extend(sorted(self.family_siblings(key)))
        for idx, target in enumerate(targets):
            entry = dict(self._accounts.get(target) or {"email": target})
            if quota_exhausted is not None:
                entry["quota_exhausted"] = quota_exhausted
                if quota_exhausted:
                    entry["gemini_rem"] = 0.0
            if tos_healthy is not None and (idx == 0 or is_tos_ban):
                entry["tos_healthy"] = tos_healthy
                entry["eligible"] = tos_healthy
            if tos_status is not None:
                if idx == 0:
                    entry["tos_status"] = tos_status
                elif is_tos_ban:
                    entry["tos_status"] = "family_tos_ban"
                    entry["tos_source_account"] = key
                else:
                    entry["tos_status"] = "family_quota_exhausted"
            entry["last_checked"] = cur
            self._accounts[target] = entry
        self._reconcile_families()

    def _reconcile_families(self) -> None:
        """Propagate ToS bans and shared quota across detected Google Family groups."""
        quota_fields = (
            "gemini_rem",
            "gemini_weekly_rem",
            "claude_rem",
            "claude_weekly_rem",
            "gemini_reset",
            "claude_reset",
            "gemini_weekly_reset",
            "claude_weekly_reset",
        )
        groups = self.family_groups()
        grouped_emails = {em for members in groups.values() for em in members}
        # Clear orphan auto-assigned family labels so accounts don't stay stuck forever.
        for em, inf in self._accounts.items():
            if not isinstance(inf, dict) or em in grouped_emails:
                continue
            fg_old = inf.get("family_group")
            if isinstance(fg_old, str) and fg_old.startswith("family_"):
                inf["family_group"] = None
            if str(inf.get("tos_status") or "").lower() == "family_quota_exhausted":
                inf["tos_status"] = "ok"
            if str(inf.get("tos_status") or "").lower() == "family_tos_ban":
                inf["tos_status"] = "ok"
                inf["tos_healthy"] = True
                inf.pop("tos_source_account", None)

        for gid, members in groups.items():
            banned_source: tuple[str, str, float] | None = None
            freshest_info: dict[str, Any] | None = None
            freshest_ts = -1.0
            for em in members:
                if em not in self._accounts:
                    continue
                inf = self._accounts[em]
                if not isinstance(inf, dict):
                    continue
                ts = float(inf.get("last_checked") or 0)
                st = str(inf.get("tos_status") or "ok").strip().lower()
                if inf.get("tos_healthy") is False and st not in _NON_TOS_STATUSES:
                    if banned_source is None or ts > banned_source[2]:
                        banned_source = (em, st, ts)
                has_q = (
                    inf.get("gemini_rem") is not None
                    or inf.get("claude_rem") is not None
                )
                if has_q and ts >= freshest_ts:
                    freshest_ts = ts
                    freshest_info = inf

            freshest_exhausted = (
                bool(freshest_info.get("quota_exhausted")) if freshest_info else False
            )
            active_ban = banned_source is not None and banned_source[2] >= freshest_ts

            for em in members:
                if em not in self._accounts:
                    continue
                inf = self._accounts[em]
                if not isinstance(inf, dict):
                    continue
                inf["family_group"] = gid
                if freshest_info is not None:
                    cur_ts = float(inf.get("last_checked") or 0)
                    for qk in quota_fields:
                        if cur_ts < freshest_ts or (
                            inf.get(qk) is None and freshest_info.get(qk) is not None
                        ):
                            inf[qk] = freshest_info.get(qk)
                if freshest_exhausted and not active_ban:
                    inf["quota_exhausted"] = True
                    inf["eligible"] = False
                    g_pct = _to_percent(inf.get("gemini_rem"), inf.get("quota_scale"))
                    if g_pct is None or g_pct > 5.0:
                        inf["gemini_rem"] = 0.0
                    if str(inf.get("tos_status") or "ok").lower() == "ok":
                        inf["tos_status"] = "family_quota_exhausted"
                elif (
                    freshest_info is not None
                    and not freshest_exhausted
                    and not active_ban
                ):
                    inf["quota_exhausted"] = False
                    if (
                        str(inf.get("tos_status") or "").lower()
                        == "family_quota_exhausted"
                    ):
                        inf["tos_status"] = "ok"
                if active_ban and banned_source is not None:
                    src_em, src_st, _ = banned_source
                    inf["tos_healthy"] = False
                    inf["eligible"] = False
                    if em != src_em:
                        inf["tos_source_account"] = src_em
                        if str(inf.get("tos_status") or "ok").lower() in (
                            "ok",
                            "family_quota_exhausted",
                        ):
                            inf["tos_status"] = "family_tos_ban"
                    else:
                        inf["tos_status"] = src_st

    def family_groups(self) -> dict[str, list[str]]:
        """Infer Google Family Sharing groups from explicit ID or matching weekly/quota reset timestamps."""
        explicit_groups: dict[str, list[str]] = {}
        buckets: list[tuple[float, list[str]]] = []
        for email in sorted(self._accounts):
            info = self._accounts[email]
            fg = info.get("family_group")
            if isinstance(fg, str) and fg.strip() and not fg.startswith("family_"):
                explicit_groups.setdefault(fg.strip(), []).append(email)
                continue
            rst = _parse_iso_ts(info.get("gemini_weekly_reset")) or _parse_iso_ts(
                info.get("claude_weekly_reset")
            )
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
        groups: dict[str, list[str]] = {
            gid: m for gid, m in explicit_groups.items() if len(m) > 1
        }
        idx = 1
        for _, members in buckets:
            if len(members) > 1:
                while f"family_{idx}" in groups:
                    idx += 1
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

    def get_fresh_account(
        self, email: str, ttl_seconds: int, now: float | None = None
    ) -> dict[str, Any] | None:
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
        prefer_highest_tier: bool = False,
        prefer_lower_tier: bool = False,
    ) -> str | None:
        """Select highest-quota healthy account, with optional Primary Server tier priority."""
        excluded = {e.lower() for e in (exclude_emails or set()) if e}
        assigned = {e.lower() for e in (assigned_emails or set()) if e}
        allowed = {e.lower() for e in allowed_emails if e} if allowed_emails else None
        candidates: list[tuple[int, int, float, int, str]] = []
        for email, info in self._accounts.items():
            if allowed is not None and email.lower() not in allowed:
                continue
            if email.lower() in excluded:
                continue
            if not bool(info.get("tos_healthy", True)) or not bool(
                info.get("eligible", True)
            ):
                continue
            if bool(info.get("quota_exhausted", False)):
                continue
            if paid_only:
                sub = str(info.get("subscription") or "").strip().lower()
                pt = str(info.get("plan_tier") or "").strip().lower()
                if pt == "free" or (sub and "free" in sub and "pro" not in sub):
                    continue
            g_rem = info.get("gemini_rem")
            rem_pct = _to_percent(g_rem, info.get("quota_scale")) or 0.0
            if g_rem is not None and rem_pct <= 5.0:
                continue
            tier_rank = plan_tier_rank(info.get("plan_tier"), info.get("subscription"))
            unassigned_rank = 0 if email.lower() in assigned else 1
            known_quota_rank = 1 if g_rem is not None else 0
            candidates.append(
                (unassigned_rank, known_quota_rank, round(rem_pct, 1), tier_rank, email)
            )
        if not candidates:
            return None
        if prefer_highest_tier:
            candidates.sort(
                key=lambda item: (item[3], item[1], item[2], item[0]), reverse=True
            )
        elif prefer_lower_tier:
            candidates.sort(
                key=lambda item: (item[0], -item[3], item[1], item[2]), reverse=True
            )
        else:
            candidates.sort(
                key=lambda item: (item[0], item[1], item[2], item[3]), reverse=True
            )
        return candidates[0][4]

    def next_ready_account(
        self, now: float | None = None
    ) -> tuple[str | None, str | None]:
        """Return (earliest_future_reset_iso, email) among non-banned accounts waiting for reset."""
        cur = time.time() if now is None else now
        earliest: tuple[float, str, str] | None = None
        for email, info in self._accounts.items():
            if not bool(info.get("tos_healthy", True)):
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
                    "gemini_weekly_rem": inf.get("gemini_weekly_rem"),
                    "claude_rem": inf.get("claude_rem"),
                    "gemini_reset": inf.get("gemini_reset"),
                    "gemini_weekly_reset": inf.get("gemini_weekly_reset"),
                    "last_checked": inf.get("last_checked"),
                    "plan_tier": inf.get("plan_tier"),
                    "subscription": inf.get("subscription"),
                    "eligible": inf.get("eligible"),
                    "tos_healthy": inf.get("tos_healthy", True),
                    "tos_status": inf.get("tos_status", "ok"),
                    "tos_source_account": inf.get("tos_source_account"),
                    "quota_exhausted": inf.get("quota_exhausted", False),
                    "assigned_node": inf.get("assigned_node"),
                    "family_group": email_to_group.get(em),
                }
                for em, inf in sorted(self._accounts.items())
            },
        }


if __package__:
    from .cache_release import GitHubReleaseCache
else:
    import importlib.util as _cr_util
    import pathlib as _cr_pathlib
    import sys as _cr_sys

    _cr_path = _cr_pathlib.Path(__file__).with_name("cache_release.py")
    _cr_spec = _cr_util.spec_from_file_location("cache_release", _cr_path)
    if _cr_spec is None or _cr_spec.loader is None:
        raise ImportError(f"Could not load {_cr_path}")
    _cr_mod = _cr_util.module_from_spec(_cr_spec)
    _cr_sys.modules["cache_release"] = _cr_mod
    _cr_spec.loader.exec_module(_cr_mod)
    GitHubReleaseCache = _cr_mod.GitHubReleaseCache  # type: ignore[misc]

__all__ = ["AccountPoolCache", "GitHubReleaseCache", "QuotaCache"]
