"""Shared account-switch event payload and fleet snapshot helpers."""

from __future__ import annotations

from typing import Any
from urllib.parse import quote

from .const import (
    ANTIGRAVITY_ANDROID_APP_URI,
    ANTIGRAVITY_ANDROID_PACKAGE,
    DOMAIN,
)

INVALID_ACCOUNT_VALUES = frozenset({"", "unknown", "unavailable", "none", "null"})


def normalize_account_email(value: object) -> str | None:
    """Return normalized lower-case email or None for placeholder values."""
    em = str(value or "").strip().lower()
    if em in INVALID_ACCOUNT_VALUES:
        return None
    return em


def normalize_pct(raw_rem: object, raw_scale: object = "percent") -> float | None:
    """Normalize a 5h quota remaining value to 0..100 rounded to 1 decimal."""
    if not isinstance(raw_rem, (int, float)) or isinstance(raw_rem, bool):
        return None
    rem_f = float(raw_rem)
    scale = str(raw_scale or "percent").strip().lower()
    return round(rem_f * 100.0 if scale == "fraction" else rem_f, 1)


def build_account_chooser_url(email: str) -> str:
    """Build Google AccountChooser URL targeting Antigravity web remote control."""
    clean = str(email or "").strip()
    if not clean or clean.lower() in INVALID_ACCOUNT_VALUES:
        return "https://antigravity.google.com/"
    return (
        "https://accounts.google.com/AccountChooser?continue="
        + quote("https://antigravity.google.com", safe="")
        + "&Email="
        + quote(clean, safe="")
    )


def build_fleet_accounts_snapshot(hass: Any) -> list[dict[str, Any]]:
    """Collect a deterministic snapshot of all configured nodes' active accounts and quotas."""
    data_map = getattr(hass, "data", None)
    domain_data = data_map.get(DOMAIN, {}) if isinstance(data_map, dict) else {}
    if not isinstance(domain_data, dict):
        return []
    nodes: list[dict[str, Any]] = []
    for eid, rt in domain_data.items():
        if str(eid).startswith("_") or rt is None:
            continue
        qc = getattr(rt, "quota_coordinator", None)
        hc = getattr(rt, "health_coordinator", None)
        qdata = (getattr(qc, "data", None) or {}) if qc is not None else {}
        hdata = (getattr(hc, "data", None) or {}) if hc is not None else {}
        if not isinstance(qdata, dict):
            qdata = {}
        if not isinstance(hdata, dict):
            hdata = {}
        node_name = str(
            getattr(qc, "_node_name", None) or hdata.get("remote_name") or eid
        ).strip()
        active = str(
            qdata.get("active_account") or hdata.get("active_account") or ""
        ).strip()
        rem_pct = normalize_pct(qdata.get("gemini_rem"), qdata.get("quota_scale"))
        online = bool(hdata.get("reachable", True)) if hdata else True
        nodes.append(
            {
                "entry_id": str(eid),
                "node_name": node_name,
                "active_account": active or "unknown",
                "active_model_family": str(qdata.get("active_model_family") or "gemini"),
                "gemini_rem": rem_pct,
                "claude_rem": normalize_pct(qdata.get("claude_rem"), qdata.get("quota_scale")),
                "online": online,
            }
        )
    nodes.sort(key=lambda item: item["node_name"].lower())
    return nodes


def build_account_switched_payload(
    hass: Any,
    *,
    entry_id: str,
    node_name: str,
    from_email: str,
    to_email: str,
    reason: str,
    data: dict[str, Any] | None = None,
    account_pool: Any | None = None,
    event_id: str | None = None,
) -> dict[str, Any]:
    """Build normalized agy_headless_account_switched bus event payload."""
    snap = data if isinstance(data, dict) else {}
    pool_export = account_pool.export() if account_pool is not None else {}
    target_info = (
        pool_export.get(to_email) if isinstance(pool_export, dict) else None
    ) or {}
    if not isinstance(target_info, dict):
        target_info = {}

    raw_rem = target_info.get("gemini_rem")
    raw_scale = target_info.get("quota_scale") or snap.get("quota_scale") or "percent"
    if raw_rem is None:
        raw_rem = snap.get("gemini_rem")
        raw_scale = snap.get("quota_scale") or "percent"
    rem_pct = normalize_pct(raw_rem, raw_scale)

    pool_summary = account_pool.summary() if account_pool is not None else {}
    if not isinstance(pool_summary, dict):
        pool_summary = {}
    healthy_cnt = pool_summary.get("healthy_accounts")
    if healthy_cnt is None:
        healthy_cnt = snap.get("healthy_accounts")
    total_cnt = pool_summary.get("total_accounts")
    if total_cnt is None:
        total_cnt = snap.get("total_accounts")
    is_last_account = (
        int(healthy_cnt) <= 1 if isinstance(healthy_cnt, int) else False
    )

    resumed_cnt = snap.get("resumed_chats_count")
    if resumed_cnt is None:
        last_sw = snap.get("last_account_switch")
        if isinstance(last_sw, dict):
            resumed_cnt = last_sw.get("resumed_chats_count")
    try:
        resumed_chats_count = max(0, int(resumed_cnt or 0))
    except (TypeError, ValueError):
        resumed_chats_count = 0

    resumed_session_ids = snap.get("resumed_session_ids")
    failed_session_ids = snap.get("failed_session_ids")
    failed_sessions = snap.get("failed_sessions")
    compacted_session_ids = snap.get("compacted_session_ids")
    last_sw_dict = snap.get("last_account_switch")
    if isinstance(last_sw_dict, dict):
        if resumed_session_ids is None:
            resumed_session_ids = last_sw_dict.get("resumed_session_ids")
        if failed_session_ids is None:
            failed_session_ids = last_sw_dict.get("failed_session_ids")
        if failed_sessions is None:
            failed_sessions = last_sw_dict.get("failed_sessions")
        if compacted_session_ids is None:
            compacted_session_ids = last_sw_dict.get("compacted_session_ids")

    payload: dict[str, Any] = {
        "entry_id": entry_id,
        "node_name": node_name,
        "from_email": from_email,
        "to_email": to_email,
        "reason": reason,
        "subscription": target_info.get("subscription") or snap.get("subscription"),
        "gemini_rem": rem_pct,
        "claude_rem": target_info.get("claude_rem"),
        "gemini_reset": target_info.get("gemini_reset") or snap.get("gemini_reset"),
        "healthy_accounts": healthy_cnt,
        "total_accounts": total_cnt,
        "is_last_account": is_last_account,
        "next_account_ready": pool_summary.get("next_account_ready")
        or snap.get("next_account_ready"),
        "next_available_account": pool_summary.get("next_available_account")
        or snap.get("next_available_account"),
        "resumed_chats_count": resumed_chats_count,
        "resumed_session_ids": list(resumed_session_ids or [])[:10],
        "failed_session_ids": list(failed_session_ids or [])[:10],
        "compacted_session_ids": list(compacted_session_ids or [])[:10],
        "remote_control_url": build_account_chooser_url(to_email),
        "android_app_uri": ANTIGRAVITY_ANDROID_APP_URI,
        "android_app_package": ANTIGRAVITY_ANDROID_PACKAGE,
        "fleet_accounts": build_fleet_accounts_snapshot(hass),
    }
    if failed_sessions:
        payload["failed_sessions"] = list(failed_sessions)[:5]
    if snap.get("switch_score_reason"):
        payload["switch_score_reason"] = str(snap["switch_score_reason"])
    if snap.get("model_family") or snap.get("active_model_family"):
        payload["model_family"] = str(
            snap.get("model_family") or snap.get("active_model_family")
        )
    if snap.get("model_override") is not None:
        payload["model_override"] = snap.get("model_override")
    if event_id:
        payload["event_id"] = event_id
    return payload
