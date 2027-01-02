"""Fleet-wide shared account quota pool and Google Family grouping cache."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import Any

from .cache_common import (
    _CLEARABLE_FIELDS,
    _NON_TOS_STATUSES,
)
from .cache_pool_family import AccountPoolFamilyMixin
from .cache_pool_scoring import (
    ClaimLeaseStore,
    apply_account_tier_override,
    explain_switch_reason,
    export_tier_overrides_map,
    plan_tier_rank,
    select_best_candidate,
    select_best_candidate_with_family,
)


class AccountPoolCache(AccountPoolFamilyMixin):
    """Fleet-wide shared account quota & ToS cache across all HA entries."""

    def __init__(self, initial: dict[str, dict[str, Any]] | None = None) -> None:
        self._accounts: dict[str, dict[str, Any]] = dict(initial or {})
        self._claims = ClaimLeaseStore()

    @property
    def accounts(self) -> dict[str, dict[str, Any]]:
        """Live mutable backing mapping for fleet account state."""
        return self._accounts

    def claim_account(self, email: str, node_id: str, ttl: float = 300.0, now: float | None = None) -> None:
        self._claims.claim(email, node_id, ttl=ttl, now=now)

    def release_claim(self, node_id: str) -> None:
        self._claims.release(node_id)

    def active_claims(self, now: float | None = None) -> dict[str, str]:
        return self._claims.active(now=now)

    def claimed_by_others(self, node_id: str, now: float | None = None) -> set[str]:
        return self._claims.claimed_by_others(node_id, now=now)
    def set_account_tier(self, email: str, plan_tier: str | None, *, source: str = "manual", updated_at: float | None = None) -> None:
        apply_account_tier_override(self._accounts, email, plan_tier, source=source, updated_at=updated_at)

    def export_tier_overrides(self) -> dict[str, dict[str, Any]]:
        return export_tier_overrides_map(self._accounts)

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
    def merge_accounts(self, account_quotas: dict[str, dict[str, Any]], now: float | None = None) -> None:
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
                or info.get("claude_rem") is not None
                or info.get("claude_weekly_rem") is not None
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
            if incoming_tos_ban:
                unban_sources: set[str] | None = getattr(self, "_recent_unbans", None)
                if isinstance(unban_sources, set):
                    unban_sources.discard(email.lower())
            for k, v in info.items():
                if k == "last_checked":
                    continue
                if k in ("plan_tier", "subscription") and merged.get("tier_source") == "manual" and info.get("tier_source") != "manual":
                    continue
                if v is None and merged.get(k) is not None:
                    if allow_clear and k in _CLEARABLE_FIELDS:
                        merged[k] = None
                    continue
                if preserve_prev_quota and merged.get(k) is not None:
                    continue
                merged[k] = v

            # Confirmed ToS ban must not be masked by quota-only 100%,
            # but explicit "unbanned" or fresh local tos_confirmed_ban=False clears stale latches.
            inc_st = str(info.get("tos_status") or "").strip().lower()
            inc_local_ok = (
                not incoming_stale and info.get("tos_healthy") is True
                and info.get("tos_confirmed_ban") is False
                and str(info.get("quota_source") or "").strip().lower() == "local"
                and inc_st in {"ok", "unbanned"}
            )
            incoming_unbanned = info_ts > prev_ts and (inc_st == "unbanned" or inc_local_ok)
            if prev_tos_ban and not incoming_tos_ban and not incoming_unbanned:
                merged.update({"tos_healthy": False, "tos_status": prev.get("tos_status") or "tos_violation", "eligible": False, "quota_exhausted": True, "gemini_rem": 0.0})
            elif incoming_unbanned:
                merged.update({"tos_healthy": True, "tos_status": "ok" if inc_st == "ok" else "unbanned", "tos_source_account": None, "tos_appeal_url": None, "tos_reason_detail": None, "tos_next_recheck_ts": None, "tos_recheck_count": 0, "tos_confirmed_ban": False, "quota_exhausted": bool(info.get("quota_exhausted", False))})
                recent_unbans = getattr(self, "_recent_unbans", None)
                if not isinstance(recent_unbans, set):
                    recent_unbans = set()
                recent_unbans.add(email.lower())
                self._recent_unbans = recent_unbans

            if (
                info.get("gemini_rem") is None
                and prev.get("quota_exhausted")
                and (incoming_stale or "quota_exhausted" not in info)
            ):
                merged["quota_exhausted"] = True

            # Keep eligible consistent with exhaustion, ToS health, and quota presence.
            if (
                merged.get("quota_exhausted")
                or merged.get("tos_healthy") is False
                or (
                    merged.get("gemini_rem") is None
                    and merged.get("gemini_weekly_rem") is None
                    and merged.get("claude_rem") is None
                    and merged.get("claude_weekly_rem") is None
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
                entry["eligible"] = tos_healthy and not bool(entry.get("quota_exhausted"))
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
        self, exclude_emails: set[str] | None = None, assigned_emails: set[str] | None = None,
        paid_only: bool = True, allowed_emails: set[str] | None = None,
        prefer_highest_tier: bool = False, prefer_lower_tier: bool = False,
        node_priority: str | None = None,
    ) -> str | None:
        """Select best healthy candidate using unified priority/7d/5h scoring."""
        return self.best_switch_candidate_with_reason(
            exclude_emails=exclude_emails, assigned_emails=assigned_emails,
            paid_only=paid_only, allowed_emails=allowed_emails,
            prefer_highest_tier=prefer_highest_tier, prefer_lower_tier=prefer_lower_tier,
            node_priority=node_priority,
        )[0]

    def best_switch_candidate_with_family(
        self, exclude_emails: set[str] | None = None, assigned_emails: set[str] | None = None,
        paid_only: bool = True, allowed_emails: set[str] | None = None,
        prefer_highest_tier: bool = False, prefer_lower_tier: bool = False,
        node_priority: str | None = None, claude_fallback_threshold: float = 15.0,
    ) -> tuple[str | None, str, str]:
        """Select best healthy candidate and return (email, reason_tag, model_family)."""
        return select_best_candidate_with_family(
            self._accounts, exclude_emails=exclude_emails, assigned_emails=assigned_emails,
            paid_only=paid_only, allowed_emails=allowed_emails,
            prefer_highest_tier=prefer_highest_tier, prefer_lower_tier=prefer_lower_tier,
            node_priority=node_priority, claude_fallback_threshold=claude_fallback_threshold,
        )

    def best_switch_candidate_with_reason(
        self, exclude_emails: set[str] | None = None, assigned_emails: set[str] | None = None,
        paid_only: bool = True, allowed_emails: set[str] | None = None,
        prefer_highest_tier: bool = False, prefer_lower_tier: bool = False,
        node_priority: str | None = None,
    ) -> tuple[str | None, str]:
        """Select best healthy candidate and return (email_or_none, reason_tag)."""
        return select_best_candidate(
            self._accounts, exclude_emails=exclude_emails, assigned_emails=assigned_emails,
            paid_only=paid_only, allowed_emails=allowed_emails,
            prefer_highest_tier=prefer_highest_tier, prefer_lower_tier=prefer_lower_tier,
            node_priority=node_priority,
        )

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

    def summary(self, now: float | None = None) -> dict[str, Any]:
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
        next_rst, next_em = self.next_ready_account(now=now)
        _keys = (
            "gemini_rem", "gemini_weekly_rem", "claude_rem", "claude_weekly_rem",
            "gemini_reset", "gemini_weekly_reset", "claude_reset", "claude_weekly_reset",
            "gemini_exhausted", "claude_exhausted", "last_checked", "plan_tier", "subscription",
            "tier_source", "eligible", "tos_source_account", "tos_appeal_url", "tos_reason_detail",
            "tos_next_recheck_ts", "tos_recheck_count", "assigned_node",
        )
        return {
            "healthy_accounts": len(healthy), "total_accounts": len(self._accounts),
            "next_account_ready": next_rst, "next_available_account": next_em, "family_groups": groups,
            "accounts_summary": {
                em: {**{k: inf.get(k) for k in _keys}, "tos_healthy": inf.get("tos_healthy", True), "tos_status": inf.get("tos_status", "ok"), "quota_exhausted": inf.get("quota_exhausted", False), "family_group": email_to_group.get(em)}
                for em, inf in sorted(self._accounts.items())
            },
        }


if __package__:
    from .cache_release import GitHubReleaseCache
else:
    import importlib.util as _cu
    import pathlib as _cp
    import sys as _cs
    _cr_path = _cp.Path(__file__).with_name("cache_release.py")
    _cr_spec = _cu.spec_from_file_location("cache_release", _cr_path)
    if _cr_spec is None or _cr_spec.loader is None:
        raise ImportError(f"Could not load {_cr_path}")
    _cr_mod = _cu.module_from_spec(_cr_spec)
    _cs.modules["cache_release"] = _cr_mod
    _cr_spec.loader.exec_module(_cr_mod)
    GitHubReleaseCache = _cr_mod.GitHubReleaseCache  # type: ignore[misc]
__all__ = ["AccountPoolCache", "GitHubReleaseCache", "explain_switch_reason", "plan_tier_rank"]
