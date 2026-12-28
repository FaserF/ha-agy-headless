"""Tests for unified priority-smart switching, claim leases, and ToS unban cascade."""

from __future__ import annotations

import time
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from custom_components.agy_headless.cache_pool import AccountPoolCache
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.coordinator import AgyQuotaCoordinator
from custom_components.agy_headless.coordinator_health import AgyHealthCoordinator
from custom_components.agy_headless.ws_state import ws_subscribe_state


def _future_iso(hours: float) -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() + hours * 3600))


def test_priority_high_vs_normal_started_7d_and_5h_tiebreak() -> None:
    pool = AccountPoolCache(
        {
            "ultra_late@example.com": {
                "plan_tier": "ultra",
                "gemini_rem": 80.0,
                "gemini_weekly_rem": 80.0,
                "gemini_weekly_reset": _future_iso(120),
                "gemini_reset": _future_iso(4),
                "tos_healthy": True,
                "eligible": True,
            },
            "ultra_soon@example.com": {
                "plan_tier": "ultra",
                "gemini_rem": 70.0,
                "gemini_weekly_rem": 70.0,
                "gemini_weekly_reset": _future_iso(12),
                "gemini_reset": _future_iso(4),
                "tos_healthy": True,
                "eligible": True,
            },
            "pro_unstarted@example.com": {
                "plan_tier": "pro",
                "gemini_rem": 100.0,
                "gemini_weekly_rem": 100.0,
                "gemini_weekly_reset": None,
                "gemini_reset": None,
                "tos_healthy": True,
                "eligible": True,
            },
            "pro_soon_5h_late@example.com": {
                "plan_tier": "pro",
                "gemini_rem": 60.0,
                "gemini_weekly_rem": 60.0,
                "gemini_weekly_reset": _future_iso(20),
                "gemini_reset": _future_iso(4),
                "tos_healthy": True,
                "eligible": True,
            },
            "pro_soon_5h_early@example.com": {
                "plan_tier": "pro",
                "gemini_rem": 55.0,
                "gemini_weekly_rem": 55.0,
                "gemini_weekly_reset": _future_iso(20),
                "gemini_reset": _future_iso(1),
                "tos_healthy": True,
                "eligible": True,
            },
            "dead_tok@example.com": {
                "plan_tier": "ultra",
                "gemini_rem": 100.0,
                "gemini_weekly_rem": 100.0,
                "token_status": "expired_no_refresh",
                "tos_healthy": True,
                "eligible": True,
            },
            "wk_low@example.com": {
                "plan_tier": "ultra",
                "gemini_rem": 90.0,
                "gemini_weekly_rem": 4.0,
                "tos_healthy": True,
                "eligible": True,
            },
        }
    )

    best_high, reason_high = pool.best_switch_candidate_with_reason(node_priority="high")
    assert best_high == "ultra_soon@example.com"
    assert reason_high == "high_tier_7d_urgent"

    best_norm, reason_norm = pool.best_switch_candidate_with_reason(node_priority="normal")
    assert best_norm == "pro_soon_5h_early@example.com"
    assert reason_norm == "normal_7d_urgent"

    # Soft-avoid Ultra: if all non-Ultra are excluded, Ultra is still usable as fallback.
    fallback_norm, fallback_reason = pool.best_switch_candidate_with_reason(
        exclude_emails={"pro_unstarted@example.com", "pro_soon_5h_late@example.com", "pro_soon_5h_early@example.com"},
        node_priority="normal",
    )
    assert fallback_norm == "ultra_soon@example.com"
    assert fallback_reason == "normal_ultra_fallback"


def test_claim_leases_expire_and_release() -> None:
    pool = AccountPoolCache()
    pool.claim_account("a@example.com", "node1", ttl=60.0, now=1000.0)
    assert pool.claimed_by_others("node2", now=1030.0) == {"a@example.com"}
    assert pool.claimed_by_others("node1", now=1030.0) == set()
    assert pool.claimed_by_others("node2", now=1070.0) == set()
    pool.claim_account("b@example.com", "node1", ttl=60.0, now=2000.0)
    pool.release_claim("node1")
    assert pool.active_claims(now=2005.0) == {}


def test_unbanned_clears_confirmed_tos_ban_and_family_sibling() -> None:
    pool = AccountPoolCache()
    reset = _future_iso(48)
    pool.merge_accounts(
        {
            "src@example.com": {
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "gemini_rem": 0.0,
                "gemini_weekly_reset": reset,
                "last_checked": 100.0,
            },
            "sib@example.com": {
                "tos_healthy": True,
                "tos_status": "ok",
                "gemini_rem": 80.0,
                "gemini_weekly_reset": reset,
                "last_checked": 90.0,
            },
        }
    )
    assert pool.export()["sib@example.com"]["tos_status"] == "family_tos_ban"
    pool.merge_accounts(
        {
            "src@example.com": {
                "tos_healthy": True,
                "tos_status": "unbanned",
                "gemini_rem": 80.0,
                "gemini_weekly_reset": reset,
                "last_checked": 200.0,
            }
        }
    )
    assert pool.export()["src@example.com"]["tos_healthy"] is True
    assert pool.export()["sib@example.com"]["tos_healthy"] is True
    assert pool.export()["sib@example.com"]["tos_status"] == "unbanned"


def test_ab_a_rotation_and_tos_recovery_events() -> None:
    hass = MagicMock()
    hass.data = {DOMAIN: {}}
    events: list[tuple[str, dict]] = []
    hass.bus.async_fire.side_effect = lambda et, data: events.append((et, dict(data)))

    qc = AgyQuotaCoordinator.__new__(AgyQuotaCoordinator)
    qc.hass = hass
    qc._entry_id = "e1"
    qc._node_name = "Node 1"
    qc._account_pool = AccountPoolCache()
    qc._last_tos_healthy = True
    qc._last_exhausted = False
    qc._last_unfinished_id = None
    qc._last_resumed_at = None
    qc._last_emitted_account = "a@example.com"
    qc._last_switch_event_id = None
    qc.data = {}

    with (
        patch("custom_components.agy_headless.coordinator.ir.async_create_issue"),
        patch("custom_components.agy_headless.coordinator.ir.async_delete_issue"),
    ):
        qc._emit_transition_events({"active_account": "b@example.com", "tos_healthy": False, "tos_status": "tos_violation"})
        qc._emit_transition_events({"active_account": "a@example.com", "tos_healthy": True, "tos_status": "unbanned"})

    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert [(e[1]["from_email"], e[1]["to_email"]) for e in sw] == [
        ("a@example.com", "b@example.com"),
        ("b@example.com", "a@example.com"),
    ]
    assert any(e[0] == f"{DOMAIN}_tos_alert" and "appeal_url" in e[1] for e in events)
    assert any(e[0] == f"{DOMAIN}_account_reactivated" for e in events)


def test_health_resume_failed_and_ws_subscribe_state() -> None:
    hass = MagicMock()
    hass.loop = None
    hass.data = {DOMAIN: {}}
    fired: list[tuple[str, dict]] = []
    listeners: dict[str, list] = {}
    hass.bus.async_fire.side_effect = lambda et, data: fired.append((et, dict(data)))
    hass.bus.async_listen.side_effect = lambda et, cb: (listeners.setdefault(et, []).append(cb), lambda: None)[1]

    hc = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    hc.hass = hass
    hc._entry_id = "e1"
    hc._last_diagnosis_id = None
    hc._last_task_summary = None
    hc._last_routine_triggered_at = None
    hc._last_switch_event_id = None
    hc._last_resume_failed_event_id = None
    hc._last_reauth_event_id = None
    hc._last_recovery_incident_id = None
    hc._pending_cache_save_qc = None
    hc._listeners = {}
    hc._last_listener_id = 0
    hc.async_add_listener = lambda cb: lambda: None
    coord_listeners: list = []
    qc = SimpleNamespace(
        _node_name="Node 1",
        _account_pool=AccountPoolCache(),
        _last_emitted_account="a@example.com",
        _last_switch_event_id=None,
        data={},
        async_add_listener=lambda cb: (coord_listeners.append(cb), lambda: None)[1],
    )
    hass.data[DOMAIN]["e1"] = SimpleNamespace(quota_coordinator=qc, health_coordinator=hc)

    hc._emit_proactive_events(
        {
            "last_account_switch": {
                "event_id": "ev-fail-1",
                "from_email": "a@example.com",
                "to_email": "b@example.com",
                "resumed_session_ids": ["s1"],
                "failed_session_ids": ["s2"],
            }
        }
    )
    assert any(e[0] == f"{DOMAIN}_resume_failed" and e[1]["failed_session_ids"] == ["s2"] for e in fired)

    sent: list[dict] = []
    conn = SimpleNamespace(subscriptions={}, send_result=lambda *_a: None, send_message=lambda m: sent.append(m))
    ws_subscribe_state(hass, conn, {"id": 7, "type": "agy_headless/subscribe_state"})
    assert 7 in conn.subscriptions
    coord_listeners[0]()
    assert any(m.get("event", {}).get("type") == "state_changed" for m in sent)
    conn.subscriptions[7]()
