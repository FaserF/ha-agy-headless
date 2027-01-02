"""Fleet-level cluster summary aggregation helpers."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import Any

from .quota_reset_watcher import _parse_iso_ts


def _ts_epoch(raw: Any) -> float:
    if isinstance(raw, (int, float)) and not isinstance(raw, bool):
        return float(raw)
    try:
        return float(str(raw or "").strip())
    except ValueError:
        return _parse_iso_ts(raw)


def build_fleet_summary(instances: list[dict[str, Any]]) -> dict[str, Any]:
    """Compute fleet-level health, pool totals, shared accounts, and earliest next reset."""
    usage_by_email: dict[str, list[str]] = {}
    auth_error_nodes: list[str] = []
    nodes_online = 0

    for inst in instances:
        name = str(inst.get("name") or inst.get("entry_id") or "node")
        if inst.get("healthy"):
            nodes_online += 1
        diag = inst.get("auto_switch_diagnostics") or {}
        if isinstance(diag, dict) and diag.get("state") == "auth_error":
            auth_error_nodes.append(name)
        act = str(inst.get("active_account") or "").strip()
        if act:
            usage_by_email.setdefault(act, []).append(name)

    # Deduplicate accounts across instances by email using the freshest snapshot.
    seen_accounts: dict[str, dict[str, Any]] = {}
    for inst in instances:
        for acc in inst.get("accounts") or []:
            em = str(acc.get("email") or "").strip()
            if not em:
                continue
            prev = seen_accounts.get(em)
            if prev is None or _ts_epoch(acc.get("last_checked")) > _ts_epoch(
                prev.get("last_checked")
            ):
                seen_accounts[em] = acc

    healthy = sum(1 for a in seen_accounts.values() if a.get("status") == "ok")
    exhausted = sum(
        1 for a in seen_accounts.values() if a.get("status") == "quota_exhausted"
    )
    tos_banned = sum(
        1 for a in seen_accounts.values() if a.get("status") == "tos_violation"
    )
    expired_tokens = sum(
        1
        for a in seen_accounts.values()
        if str(a.get("token_status") or "")
        in ("expired_refreshable", "expired_no_refresh", "corrupt")
    )
    shared_accounts = {
        em: nodes for em, nodes in usage_by_email.items() if len(nodes) > 1
    }

    next_reset_at: str | None = None
    next_reset_ts: float | None = None
    next_reset_email: str | None = None
    now_ts = time.time()
    for em, a in seen_accounts.items():
        if a.get("status") != "quota_exhausted":
            continue
        rst = (
            a.get("available_at")
            or a.get("gemini_weekly_reset")
            or a.get("cooldown_until")
        )
        rst_ts = _ts_epoch(rst)
        if rst_ts > now_ts and (next_reset_ts is None or rst_ts < next_reset_ts):
            next_reset_at = (
                rst
                if isinstance(rst, str) and rst and not rst.strip().replace(".", "", 1).isdigit()
                else datetime.fromtimestamp(rst_ts, tz=UTC).isoformat().replace("+00:00", "Z")
            )
            next_reset_ts = rst_ts
            next_reset_email = em

    return {
        "nodes_total": len(instances),
        "nodes_online": nodes_online,
        "total_accounts": len(seen_accounts),
        "healthy_accounts": healthy,
        "exhausted_accounts": exhausted,
        "tos_banned_accounts": tos_banned,
        "expired_tokens": expired_tokens,
        "shared_accounts": shared_accounts,
        "auth_error_nodes": auth_error_nodes,
        "usage_by_email": usage_by_email,
        "next_reset_at": next_reset_at,
        "next_reset_email": next_reset_email,
    }
