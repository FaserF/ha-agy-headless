"""Fleet-wide shared account quota pool and Google Family grouping cache."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import Any

from .cache_common import (
    _CLEARABLE_FIELDS,
    _NON_TOS_STATUSES,
    _parse_iso_ts,
    _to_percent,
)
from .cache_pool_scoring import (
    ClaimLeaseStore,
    apply_account_tier_override,
    explain_switch_reason,
    export_tier_overrides_map,
    plan_tier_rank,
    select_best_candidate,
    select_best_candidate_with_family,
)


class AccountPoolCache:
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
                unban_sources: set[str] = getattr(self, "_recent_unbans", set())
                unban_sources.add(email.lower())
                self._recent_unbans = unban_sources

            if info.get("gemini_rem") is None and prev.get("quota_exhausted"):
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
                has_q = any(
                    inf.get(k) is not None
                    for k in ("gemini_rem", "claude_rem", "gemini_weekly_rem", "claude_weekly_rem")
                )
                if has_q and ts >= freshest_ts:
                    freshest_ts = ts
                    freshest_info = inf

            freshest_exhausted = (
                bool(freshest_info.get("quota_exhausted")) if freshest_info else False
            )
            active_ban = banned_source is not None

            unbans: set[str] = getattr(self, "_recent_unbans", set())
            if unbans and any(m.lower() in unbans for m in members):
                for m in members:
                    minf = self._accounts.get(m)
                    if isinstance(minf, dict) and str(minf.get("tos_status") or "").lower() == "family_tos_ban":
                        minf.update({
                            "tos_healthy": True,
                            "tos_status": "unbanned",
                            "tos_source_account": None,
                            "quota_exhausted": freshest_exhausted,
                        })
                active_ban = active_ban and (banned_source is not None and banned_source[0].lower() not in unbans)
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
                        fval = freshest_info.get(qk)
                        if fval is not None and (cur_ts < freshest_ts or inf.get(qk) is None):
                            inf[qk] = fval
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
