"""Unified priority-smart switching scoring and TTL claim leases for AccountPoolCache."""

from __future__ import annotations

import time
from typing import Any

from .cache_common import _parse_iso_ts, _to_percent

DEAD_TOKEN_STATUSES = frozenset({"expired_no_refresh", "corrupt", "missing"})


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


def token_health_rank(info: dict[str, Any]) -> int:
    """Rank token health: valid/ok (0) < expiring_soon (1) < expired_refreshable (2)."""
    tok = str(info.get("token_status") or "").strip().lower()
    if tok == "expiring_soon":
        return 1
    if tok == "expired_refreshable":
        return 2
    return 0


def is_free_tier(info: dict[str, Any]) -> bool:
    """Return True when account is explicitly on the Free plan tier."""
    sub = str(info.get("subscription") or "").strip().lower()
    pt = str(info.get("plan_tier") or "").strip().lower()
    return pt == "free" or (bool(sub) and "free" in sub and "pro" not in sub)


def is_token_dead(info: dict[str, Any]) -> bool:
    """Return True when account token cannot be used or refreshed."""
    return str(info.get("token_status") or "").strip().lower() in DEAD_TOKEN_STATUSES


def effective_quota_pcts(
    info: dict[str, Any],
) -> tuple[float | None, float | None, float]:
    """Return Gemini (5h_pct, weekly_pct, binding_min_pct)."""
    scale = info.get("quota_scale")
    g5 = _to_percent(info.get("gemini_rem"), scale)
    gw = _to_percent(info.get("gemini_weekly_rem"), scale)
    vals = [v for v in (g5, gw) if v is not None]
    eff = min(vals) if vals else 0.0
    return g5, gw, round(eff, 1)


def effective_claude_quota_pcts(
    info: dict[str, Any],
) -> tuple[float | None, float | None, float]:
    """Return Claude (5h_pct, weekly_pct, binding_min_pct)."""
    scale = info.get("quota_scale")
    c5 = _to_percent(info.get("claude_rem"), scale)
    cw = _to_percent(info.get("claude_weekly_rem"), scale)
    vals = [v for v in (c5, cw) if v is not None]
    eff = min(vals) if vals else 0.0
    return c5, cw, round(eff, 1)


def _reset_sort_key(raw: Any, now: float) -> tuple[int, float]:
    """Prefer started/future reset windows (0, soonest ts) ahead of unstarted (1, 0.0)."""
    ts = _parse_iso_ts(raw)
    if ts is not None and ts > now:
        return (0, ts)
    return (1, 0.0)


def _rank_rows(
    rows: list[dict[str, Any]],
    *,
    is_high: bool,
    prefer_lower_tier: bool,
) -> dict[str, Any]:
    """Sort candidate rows using high/normal priority-smart rules and return winner."""
    if is_high:
        rows.sort(
            key=lambda r: (
                r["unassigned"],
                r["tok_rank"],
                r["paid_rank"],
                -r["tier_rank"],
                r["unknown_quota"],
                r["started_7d"],
                r["h5_reset"],
                -r["eff_pct"],
                r["email"].lower(),
            )
        )
    else:
        rows.sort(
            key=lambda r: (
                r["unassigned"],
                r["tok_rank"],
                r["paid_rank"],
                r["is_ultra"],
                r["unknown_quota"],
                r["started_7d"],
                r["h5_reset"],
                -r["eff_pct"],
                r["tier_rank"] if prefer_lower_tier else -r["tier_rank"],
                r["email"].lower(),
            )
        )
    return rows[0]


def _reason_for(best: dict[str, Any], *, is_high: bool) -> str:
    if best["free"]:
        return "fallback_free"
    if is_high:
        return "high_tier_7d_urgent" if best["started_7d"][0] == 0 else "high_tier_headroom"
    if best["is_ultra"]:
        return "normal_ultra_fallback"
    return "normal_7d_urgent" if best["started_7d"][0] == 0 else "smart_headroom"


def select_best_candidate_with_family(
    accounts: dict[str, dict[str, Any]],
    *,
    exclude_emails: set[str] | None = None,
    assigned_emails: set[str] | None = None,
    paid_only: bool = True,
    allowed_emails: set[str] | None = None,
    prefer_highest_tier: bool = False,
    prefer_lower_tier: bool = False,
    node_priority: str | None = None,
    min_pct: float = 5.0,
    claude_fallback_threshold: float = 15.0,
    now: float | None = None,
) -> tuple[str | None, str, str]:
    """3-pass selection: Gemini (>threshold) -> Claude (>min_pct) -> Gemini (min_pct..threshold)."""
    cur_ts = time.time() if now is None else now
    excluded = {e.lower() for e in (exclude_emails or set()) if e}
    assigned = {e.lower() for e in (assigned_emails or set()) if e}
    allowed = {e.lower() for e in allowed_emails if e} if allowed_emails else None
    mode = str(node_priority or "").strip().lower()
    if mode not in {"low", "normal", "high"}:
        mode = "high" if prefer_highest_tier else "normal"
    is_high = mode == "high" or prefer_highest_tier
    thr = max(float(min_pct), float(claude_fallback_threshold))

    gem_high: list[dict[str, Any]] = []
    gem_low: list[dict[str, Any]] = []
    claude_rows: list[dict[str, Any]] = []

    for email, info in accounts.items():
        if allowed is not None and email.lower() not in allowed:
            continue
        if email.lower() in excluded:
            continue
        if not bool(info.get("tos_healthy", True)) or is_token_dead(info):
            continue
        free = is_free_tier(info)
        if paid_only and free:
            continue
        g5, gw, g_eff = effective_quota_pcts(info)
        c5, cw, c_eff = effective_claude_quota_pcts(info)
        has_g = g5 is not None or gw is not None
        has_c = c5 is not None or cw is not None
        g_exh = bool(info.get("gemini_exhausted", False)) or (
            bool(info.get("quota_exhausted", False)) and not (has_c and c_eff > min_pct)
        )
        c_exh = bool(info.get("claude_exhausted", False))
        # Respect explicit ineligible flag unless Claude quota is clearly still usable.
        if not bool(info.get("eligible", True)) and not (
            has_c and not c_exh and (c5 is None or c5 > min_pct) and (cw is None or cw > min_pct)
        ):
            continue

        base = {
            "email": email,
            "unassigned": 1 if email.lower() in assigned else 0,
            "tok_rank": token_health_rank(info),
            "paid_rank": 1 if free else 0,
            "tier_rank": (tr := plan_tier_rank(info.get("plan_tier"), info.get("subscription"))),
            "is_ultra": 1 if tr >= 4 else 0,
            "free": free,
        }
        if not g_exh and (g5 is None or g5 > min_pct) and (gw is None or gw > min_pct):
            g_row = {
                **base,
                "unknown_quota": 0 if has_g else 1,
                "started_7d": _reset_sort_key(info.get("gemini_weekly_reset"), cur_ts),
                "h5_reset": _reset_sort_key(info.get("gemini_reset"), cur_ts),
                "eff_pct": g_eff,
            }
            if (not has_g) or g_eff > thr:
                gem_high.append(g_row)
            else:
                gem_low.append(g_row)
        if has_c and not c_exh and (c5 is None or c5 > min_pct) and (cw is None or cw > min_pct):
            claude_rows.append(
                {
                    **base,
                    "unknown_quota": 0,
                    "started_7d": _reset_sort_key(info.get("claude_weekly_reset"), cur_ts),
                    "h5_reset": _reset_sort_key(info.get("claude_reset"), cur_ts),
                    "eff_pct": c_eff,
                }
            )

    if gem_high:
        best = _rank_rows(gem_high, is_high=is_high, prefer_lower_tier=prefer_lower_tier)
        return str(best["email"]), _reason_for(best, is_high=is_high), "gemini"
    if claude_rows:
        best = _rank_rows(claude_rows, is_high=is_high, prefer_lower_tier=prefer_lower_tier)
        return str(best["email"]), f"claude_fallback_{_reason_for(best, is_high=is_high)}", "claude"
    if gem_low:
        best = _rank_rows(gem_low, is_high=is_high, prefer_lower_tier=prefer_lower_tier)
        return str(best["email"]), f"gemini_low_fallback_{_reason_for(best, is_high=is_high)}", "gemini"
    return None, "no_candidate", "gemini"


def select_best_candidate(
    accounts: dict[str, dict[str, Any]],
    *,
    exclude_emails: set[str] | None = None,
    assigned_emails: set[str] | None = None,
    paid_only: bool = True,
    allowed_emails: set[str] | None = None,
    prefer_highest_tier: bool = False,
    prefer_lower_tier: bool = False,
    node_priority: str | None = None,
    min_pct: float = 5.0,
    claude_fallback_threshold: float = 15.0,
    now: float | None = None,
) -> tuple[str | None, str]:
    """Select best healthy candidate using priority-smart, Gemini-first + Claude fallback scoring."""
    email, reason, _ = select_best_candidate_with_family(
        accounts,
        exclude_emails=exclude_emails,
        assigned_emails=assigned_emails,
        paid_only=paid_only,
        allowed_emails=allowed_emails,
        prefer_highest_tier=prefer_highest_tier,
        prefer_lower_tier=prefer_lower_tier,
        node_priority=node_priority,
        min_pct=min_pct,
        claude_fallback_threshold=claude_fallback_threshold,
        now=now,
    )
    return email, reason


def explain_switch_reason(
    base_reason: str, *, shared_last_survivor: bool = False
) -> str:
    """Return a concise combined switch reason tag."""
    if shared_last_survivor:
        return "shared_last_survivor"
    return base_reason or "smart_headroom"


class ClaimLeaseStore:
    """In-memory TTL lease map preventing concurrent nodes from claiming the same account."""

    def __init__(self) -> None:
        self._leases: dict[str, tuple[str, float]] = {}

    def _prune(self, now: float) -> None:
        for nid in [k for k, (_, exp) in self._leases.items() if exp <= now]:
            self._leases.pop(nid, None)

    def claim(
        self,
        email: str,
        node_id: str,
        *,
        ttl: float = 300.0,
        now: float | None = None,
    ) -> None:
        cur = time.time() if now is None else now
        self._prune(cur)
        em = str(email or "").strip().lower()
        nid = str(node_id or "").strip()
        if em and nid:
            self._leases[nid] = (em, cur + max(1.0, float(ttl)))

    def release(self, node_id: str) -> None:
        self._leases.pop(str(node_id or "").strip(), None)

    def active(self, now: float | None = None) -> dict[str, str]:
        cur = time.time() if now is None else now
        self._prune(cur)
        return {em: nid for nid, (em, _) in self._leases.items()}

    def claimed_by_others(self, node_id: str, now: float | None = None) -> set[str]:
        cur = time.time() if now is None else now
        self._prune(cur)
        nid = str(node_id or "").strip()
        return {em for owner, (em, _) in self._leases.items() if owner != nid}


_TIER_LABELS = {"ultra": "Ultra", "pro": "Pro", "pro_trial": "Pro Trial", "plus": "Plus", "free": "Free"}


def apply_account_tier_override(
    accounts: dict[str, dict[str, Any]],
    email: str,
    plan_tier: str | None,
    *,
    source: str = "manual",
    updated_at: float | None = None,
) -> None:
    """Persist or clear a manual/OmniRoute subscription tier override in accounts map."""
    em = str(email or "").strip()
    if not em:
        return
    cur = dict(accounts.get(em) or {"email": em})
    t_key = str(plan_tier or "").strip().lower()
    if t_key in ("", "auto", "unknown"):
        cur["tier_source"] = None
    else:
        cur.update(
            {
                "plan_tier": t_key,
                "subscription": _TIER_LABELS.get(t_key, t_key.title()),
                "tier_source": source,
                "tier_updated_at": float(updated_at or time.time()),
            }
        )
    accounts[em] = cur


def export_tier_overrides_map(accounts: dict[str, dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """Export manual/OmniRoute tier overrides keyed by lowercase email."""
    return {
        em.lower(): {
            "plan_tier": str(inf["plan_tier"]),
            "subscription": str(inf.get("subscription") or ""),
            "source": str(inf.get("tier_source") or "manual"),
            "updated_at": float(inf.get("tier_updated_at") or 0.0),
        }
        for em, inf in accounts.items()
        if inf.get("plan_tier") and inf.get("tier_source") in ("manual", "omniroute")
    }
