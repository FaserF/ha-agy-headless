"""Zero-dependency pure-Python hardware-, quota-, and domain-aware task router.

Vendored fallback matching the ``faserf_ha_templates.smart_task_router_base`` contract.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class CandidateNode:
    """Normalized routing candidate across Antigravity and Paseo runtimes."""

    entry_id: str
    name: str
    runtime: str  # "agy" | "paseo"
    online: bool = False
    sleeping: bool = False
    busy: bool = False
    quota_exhausted: bool = False
    tos_healthy: bool = True
    quota_pct: float | None = None
    ram_free_mb: float | None = None
    cpu_load_pct: float | None = None
    disk_free_gb: float | None = None
    battery_pct: float | None = None
    thermal_c: float | None = None
    preferred_domains: tuple[str, ...] = field(default_factory=tuple)
    active_session_id: str | None = None
    context_usage_pct: float | None = None
    extra: dict[str, Any] = field(default_factory=dict)


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, val))


def score_candidate(
    node: CandidateNode,
    *,
    domain_hint: str = "",
    workload_type: str = "",
    repo: str = "",
    prefer_runtime: str = "auto",
    target_node: str = "",
) -> dict[str, Any]:
    """Compute transparent, deterministic routing score for a candidate node."""
    reasons: list[str] = []
    score = 0.0
    eligible = True

    if not node.tos_healthy:
        eligible = False
        reasons.append("tos_unhealthy")
        score -= 500.0
    elif not node.online and not node.sleeping:
        eligible = False
        reasons.append("offline")
        score -= 400.0
    elif node.online:
        score += 40.0
        reasons.append("online")
    elif node.sleeping:
        score += 10.0
        reasons.append("sleeping_wakeable")

    if node.quota_exhausted:
        score -= 200.0
        reasons.append("quota_exhausted")
    elif node.quota_pct is not None:
        q_bonus = _clamp(node.quota_pct, 0.0, 100.0) * 0.4
        score += q_bonus
        reasons.append(f"quota:{round(node.quota_pct, 1)}%")
    elif node.runtime == "paseo":
        score += 20.0
        reasons.append("paseo_no_quota_limit")

    if target_node:
        tn = target_node.strip().lower()
        if tn in {node.entry_id.lower(), node.name.lower()} or tn in node.name.lower():
            score += 120.0
            reasons.append("target_match")
        else:
            score -= 20.0

    pref = (prefer_runtime or "auto").strip().lower()
    if pref in {"agy", "paseo"}:
        if node.runtime == pref:
            score += 35.0
            reasons.append(f"prefer_runtime:{pref}")
        else:
            score -= 15.0

    hints = {
        h.strip().lower() for h in (domain_hint, workload_type, repo) if h and h.strip()
    }
    if hints and node.preferred_domains:
        tags = {t.strip().lower() for t in node.preferred_domains if t.strip()}
        hits = [h for h in hints if any(t in h or h in t for t in tags)]
        if hits:
            score += 30.0 * min(len(hits), 2)
            reasons.append(f"domain_match:{','.join(sorted(hits))}")

    wl = (workload_type or "").strip().lower()
    heavy = wl in {"build", "docker", "ci", "test", "compile", "heavy"}
    if node.ram_free_mb is not None:
        if heavy and node.ram_free_mb >= 4096:
            score += 20.0
            reasons.append("high_ram_for_heavy")
        elif node.ram_free_mb < 512:
            score -= 25.0
            reasons.append("low_ram")
        else:
            score += _clamp(node.ram_free_mb / 1024.0, 0.0, 12.0)

    if node.cpu_load_pct is not None:
        if node.cpu_load_pct >= 90.0:
            score -= 25.0
            reasons.append("cpu_saturated")
        else:
            score += _clamp((100.0 - node.cpu_load_pct) * 0.15, 0.0, 15.0)

    if node.disk_free_gb is not None and node.disk_free_gb < 5.0:
        score -= 20.0
        reasons.append("low_disk")

    if node.battery_pct is not None and node.battery_pct < 20.0:
        score -= 30.0
        reasons.append("low_battery")

    if node.thermal_c is not None and node.thermal_c >= 80.0:
        score -= 20.0
        reasons.append("thermal_throttle")

    if node.busy:
        score -= 18.0
        reasons.append("busy")

    if node.context_usage_pct is not None and node.context_usage_pct >= 80.0:
        score -= 5.0
        reasons.append("high_context")

    return {
        "entry_id": node.entry_id,
        "name": node.name,
        "runtime": node.runtime,
        "online": node.online,
        "sleeping": node.sleeping,
        "busy": node.busy,
        "quota_exhausted": node.quota_exhausted,
        "quota_pct": node.quota_pct,
        "eligible": eligible,
        "score": round(score, 2),
        "reasons": reasons,
        "active_session_id": node.active_session_id,
        "context_usage_pct": node.context_usage_pct,
    }


def rank_candidates(
    candidates: list[CandidateNode],
    *,
    domain_hint: str = "",
    workload_type: str = "",
    repo: str = "",
    prefer_runtime: str = "auto",
    target_node: str = "",
) -> list[dict[str, Any]]:
    """Score and rank candidates best-first (eligible before ineligible)."""
    scored = [
        score_candidate(
            c,
            domain_hint=domain_hint,
            workload_type=workload_type,
            repo=repo,
            prefer_runtime=prefer_runtime,
            target_node=target_node,
        )
        for c in candidates
    ]
    scored.sort(key=lambda item: (item["eligible"], item["score"]), reverse=True)
    return scored
