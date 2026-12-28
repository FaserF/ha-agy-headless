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
    """Return (5h_pct, weekly_pct, binding_min_pct)."""
    scale = info.get("quota_scale")
    g5 = _to_percent(info.get("gemini_rem"), scale)
    gw = _to_percent(info.get("gemini_weekly_rem"), scale)
    vals = [v for v in (g5, gw) if v is not None]
    eff = min(vals) if vals else 0.0
    return g5, gw, round(eff, 1)


def _reset_sort_key(raw: Any, now: float) -> tuple[int, float]:
    """Prefer started/future reset windows (0, soonest ts) ahead of unstarted (1, 0.0)."""
    ts = _parse_iso_ts(raw)
    if ts is not None and ts > now:
        return (0, ts)
    return (1, 0.0)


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
    now: float | None = None,
) -> tuple[str | None, str]:
    """Select best healthy candidate using priority-smart, started-7d-first, 5h-tie-break scoring."""
    cur_ts = time.time() if now is None else now
    excluded = {e.lower() for e in (exclude_emails or set()) if e}
    assigned = {e.lower() for e in (assigned_emails or set()) if e}
    allowed = {e.lower() for e in allowed_emails if e} if allowed_emails else None
    mode = str(node_priority or "").strip().lower()
    if mode not in {"high", "normal"}:
        mode = "high" if prefer_highest_tier else "normal"
    is_high = mode == "high" or prefer_highest_tier

    rows: list[dict[str, Any]] = []
    for email, info in accounts.items():
        if allowed is not None and email.lower() not in allowed:
            continue
        if email.lower() in excluded:
            continue
        if not bool(info.get("tos_healthy", True)) or not bool(
            info.get("eligible", True)
        ):
            continue
        if bool(info.get("quota_exhausted", False)) or is_token_dead(info):
            continue
        free = is_free_tier(info)
        if paid_only and free:
            continue
        g5, gw, eff_pct = effective_quota_pcts(info)
        if g5 is not None and g5 <= min_pct:
            continue
        if gw is not None and gw <= min_pct:
            continue
        tier_rank = plan_tier_rank(info.get("plan_tier"), info.get("subscription"))
        started_7d = _reset_sort_key(info.get("gemini_weekly_reset"), cur_ts)
        h5_reset = _reset_sort_key(info.get("gemini_reset"), cur_ts)
        rows.append(
            {
                "email": email,
                "unassigned": 1 if email.lower() in assigned else 0,
                "tok_rank": token_health_rank(info),
                "paid_rank": 1 if free else 0,
                "is_ultra": 1 if tier_rank >= 4 else 0,
                "tier_rank": tier_rank,
                "unknown_quota": 0 if (g5 is not None or gw is not None) else 1,
                "started_7d": started_7d,
                "h5_reset": h5_reset,
                "eff_pct": eff_pct,
                "free": free,
            }
        )
    if not rows:
        return None, "no_candidate"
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
    best = rows[0]
    if best["free"]:
        reason = "fallback_free"
    elif is_high:
        reason = "high_tier_7d_urgent" if best["started_7d"][0] == 0 else "high_tier_headroom"
    elif best["is_ultra"]:
        reason = "normal_ultra_fallback"
    elif best["started_7d"][0] == 0:
        reason = "normal_7d_urgent"
    else:
        reason = "smart_headroom"
    return str(best["email"]), reason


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
