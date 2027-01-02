"""Tests for local node-initiated account switch event emission."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless.cache import AccountPoolCache, QuotaCache
from custom_components.agy_headless.const import (
    ANTIGRAVITY_ANDROID_APP_URI,
    ANTIGRAVITY_ANDROID_PACKAGE,
    DOMAIN,
)
from custom_components.agy_headless.coordinator import AgyQuotaCoordinator
from custom_components.agy_headless.coordinator_health import AgyHealthCoordinator


def _make_coord() -> tuple[AgyQuotaCoordinator, list[tuple[str, dict]]]:
    hass = MagicMock()
    hass.data = {DOMAIN: {}}
    events: list[tuple[str, dict]] = []
    hass.bus.async_fire.side_effect = lambda et, data: events.append((et, dict(data)))
    coord = AgyQuotaCoordinator.__new__(AgyQuotaCoordinator)
    coord.hass = hass
    coord._entry_id = "test_entry"
    coord._node_name = "Dell Worker"
    coord._account_pool = AccountPoolCache()
    coord._cache = QuotaCache()
    coord._store = MagicMock()
    coord._store.async_load = AsyncMock(return_value=None)
    coord._store.async_save = AsyncMock()
    coord._last_active_account = None
    coord._last_tos_healthy = None
    coord._last_exhausted = None
    coord._last_unfinished_id = None
    coord._last_resumed_at = None
    coord._last_emitted_account = None
    coord._last_switch_event_id = None
    coord.data = {}
    return coord, events


def test_local_node_switch_emits_event_once() -> None:
    coord, events = _make_coord()
    coord._emit_transition_events({"active_account": "a@example.com"})
    assert [e[0] for e in events if e[0] == f"{DOMAIN}_account_switched"] == []

    # Same account -> no event
    coord._emit_transition_events({"active_account": "a@example.com"})
    assert [e[0] for e in events if e[0] == f"{DOMAIN}_account_switched"] == []

    # Node rotates locally -> fires once with Android app URI and AccountChooser URL
    coord._emit_transition_events({"active_account": "b@example.com", "gemini_rem": 90.0})
    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw) == 1
    assert sw[0][1]["from_email"] == "a@example.com"
    assert sw[0][1]["to_email"] == "b@example.com"
    assert sw[0][1]["reason"] == "node_auto_switch"
    assert sw[0][1]["android_app_uri"] == ANTIGRAVITY_ANDROID_APP_URI
    assert sw[0][1]["android_app_package"] == ANTIGRAVITY_ANDROID_PACKAGE
    assert "AccountChooser" in sw[0][1]["remote_control_url"]

    # Subsequent poll with same new account -> no duplicate
    coord._emit_transition_events({"active_account": "b@example.com"})
    assert len([e for e in events if e[0] == f"{DOMAIN}_account_switched"]) == 1


@pytest.mark.asyncio
async def test_persisted_emitted_account_triggers_event_after_restart() -> None:
    coord, events = _make_coord()
    coord._store.async_load = AsyncMock(
        return_value={
            "quota": {"payload": {"active_account": "old@example.com", "gemini_rem": 50.0}},
            "last_emitted_account": "old@example.com",
            "last_switch_event_id": "ev-1",
        }
    )
    other_qc = SimpleNamespace(_node_name="Oracle VM", data={"active_account": "o@example.com", "gemini_rem": 0.8, "quota_scale": "fraction"})
    other_hc = SimpleNamespace(data={"reachable": True})
    coord.hass.data[DOMAIN]["oracle_entry"] = SimpleNamespace(quota_coordinator=other_qc, health_coordinator=other_hc)
    coord.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(quota_coordinator=coord, health_coordinator=SimpleNamespace(data={"reachable": True}))

    await coord.async_load_cache()
    assert coord._last_emitted_account == "old@example.com"
    assert coord._last_switch_event_id == "ev-1"

    coord.data = {"active_account": "new@example.com", "gemini_rem": 75.0}
    coord._emit_transition_events(coord.data)
    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw) == 1
    assert sw[0][1]["from_email"] == "old@example.com"
    assert sw[0][1]["to_email"] == "new@example.com"
    assert sw[0][1]["android_app_uri"] == ANTIGRAVITY_ANDROID_APP_URI
    fleet = sw[0][1]["fleet_accounts"]
    assert [n["node_name"] for n in fleet] == ["Dell Worker", "Oracle VM"]
    assert fleet[1]["gemini_rem"] == 80.0

    await coord._async_save_cache()
    saved_payload = coord._store.async_save.call_args.args[0]
    assert saved_payload["last_emitted_account"] == "new@example.com"
    assert saved_payload["last_switch_event_id"] == "ev-1"


def test_health_coordinator_dedups_and_fires_new_persisted_event_id() -> None:
    coord, events = _make_coord()
    coord._last_emitted_account = "old@example.com"
    coord._last_switch_event_id = "ev-1"
    coord.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(quota_coordinator=coord, health_coordinator=SimpleNamespace(data={"reachable": True}))

    hc = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    hc.hass = coord.hass
    hc._entry_id = "test_entry"
    hc._last_diagnosis_id = None
    hc._last_task_summary = None
    hc._last_routine_triggered_at = None
    hc._last_switch_event_id = None
    hc._last_reauth_event_id = None
    hc._last_recovery_incident_id = None
    hc._pending_cache_save_qc = None

    # New event_id with new account fires even though hc._last_switch_event_id started None (persisted on qc)
    hc._emit_proactive_events(
        {
            "last_account_switch": {
                "event_id": "ev-2",
                "from_email": "old@example.com",
                "to_email": "new@example.com",
                "reason": "boot_account_changed",
            }
        }
    )
    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw) == 1
    assert sw[0][1]["event_id"] == "ev-2"
    assert sw[0][1]["reason"] == "boot_account_changed"
    assert sw[0][1]["android_app_uri"] == ANTIGRAVITY_ANDROID_APP_URI
    assert coord._last_emitted_account == "new@example.com"
    assert coord._last_switch_event_id == "ev-2"
    assert hc._pending_cache_save_qc is coord

    # Another event_id targeting the same already-emitted account does NOT double-fire
    hc._emit_proactive_events(
        {
            "last_account_switch": {
                "event_id": "ev-3",
                "from_email": "old@example.com",
                "to_email": "new@example.com",
                "reason": "switch",
            }
        }
    )
    assert len([e for e in events if e[0] == f"{DOMAIN}_account_switched"]) == 1
    assert coord._last_switch_event_id == "ev-3"


def test_health_coordinator_resolves_entry_id_and_fires_first_switch_event() -> None:
    import time

    coord, events = _make_coord()
    coord._last_emitted_account = "old@example.com"
    coord._last_switch_event_id = None
    hc = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    hc.hass = coord.hass
    hc._entry_id = None
    hc._last_diagnosis_id = None
    hc._last_task_summary = None
    hc._last_routine_triggered_at = None
    hc._last_switch_event_id = None
    hc._last_reauth_event_id = None
    hc._last_recovery_incident_id = None
    hc._pending_cache_save_qc = None
    coord.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(
        quota_coordinator=coord,
        health_coordinator=hc,
    )

    # First switch event fires when qc._last_emitted_account is known even if event_id was None
    hc._emit_proactive_events(
        {
            "remote_name": "Dell Worker",
            "last_account_switch": {
                "event_id": "ev-first",
                "from_email": "old@example.com",
                "to_email": "new@example.com",
                "reason": "node_auto_switch",
            },
        }
    )
    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw) == 1
    assert hc._entry_id == "test_entry"
    assert sw[0][1]["entry_id"] == "test_entry"
    assert sw[0][1]["node_name"] == "Dell Worker"
    assert sw[0][1]["to_email"] == "new@example.com"
    assert coord._last_switch_event_id == "ev-first"

    # Cold boot with stale event (no prev_ev_id, no last_emitted, old ts) does NOT spam
    coord2, events2 = _make_coord()
    hc2 = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    hc2.hass = coord2.hass
    hc2._entry_id = "test_entry"
    hc2._last_diagnosis_id = None
    hc2._last_task_summary = None
    hc2._last_routine_triggered_at = None
    hc2._last_switch_event_id = None
    hc2._last_reauth_event_id = None
    hc2._last_recovery_incident_id = None
    hc2._pending_cache_save_qc = None
    coord2.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(
        quota_coordinator=coord2,
        health_coordinator=hc2,
    )
    hc2._emit_proactive_events(
        {
            "last_account_switch": {
                "event_id": "ev-stale",
                "from_email": "a@example.com",
                "to_email": "b@example.com",
                "ts": time.time() - 3600.0,
            }
        }
    )
    assert [e for e in events2 if e[0] == f"{DOMAIN}_account_switched"] == []
    assert coord2._last_switch_event_id == "ev-stale"

    # Cold boot with recent switch event (<=300s) fires
    hc3 = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    coord3, events3 = _make_coord()
    hc3.hass = coord3.hass
    hc3._entry_id = "test_entry"
    hc3._last_diagnosis_id = None
    hc3._last_task_summary = None
    hc3._last_routine_triggered_at = None
    hc3._last_switch_event_id = None
    hc3._last_reauth_event_id = None
    hc3._last_recovery_incident_id = None
    hc3._pending_cache_save_qc = None
    coord3.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(
        quota_coordinator=coord3,
        health_coordinator=hc3,
    )
    hc3._emit_proactive_events(
        {
            "remote_name": "Dell Worker",
            "last_account_switch": {
                "event_id": "ev-recent",
                "from_email": "a@example.com",
                "to_email": "b@example.com",
                "ts": time.time() - 30.0,
            },
        }
    )
    sw3 = [e for e in events3 if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw3) == 1
    assert sw3[0][1]["to_email"] == "b@example.com"


def test_health_coordinator_ignores_foreign_node_switch_but_keeps_auth_issue() -> None:
    import time
    from datetime import timedelta

    hc = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    coord, events = _make_coord()
    coord._node_name = "Oracle VM"
    hc.hass = coord.hass
    hc._entry_id = "test_entry"
    hc._last_diagnosis_id = None
    hc._last_task_summary = None
    hc._last_routine_triggered_at = None
    hc._last_switch_event_id = None
    hc._last_reauth_event_id = "auth-prev"
    hc._last_recovery_incident_id = None
    hc._pending_cache_save_qc = None
    hc.update_interval = timedelta(seconds=600)
    coord.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(
        quota_coordinator=coord,
        health_coordinator=hc,
    )
    hc._emit_proactive_events(
        {
            "node": "oracle",
            "remote_name": "Oracle VM",
            "last_account_switch": {
                "event_id": "ev-ha-leak",
                "node_id": "ha",
                "from_email": "x@example.com",
                "to_email": "agybernd@example.com",
                "ts": time.time() - 10.0,
            },
            "last_auth_issue": {
                "event_id": "auth-new",
                "email": "oracle@example.com",
                "status": "tos_violation",
            },
        }
    )
    assert [e for e in events if e[0] == f"{DOMAIN}_account_switched"] == []
    assert [e for e in events if e[0] == f"{DOMAIN}_tos_alert"] != []
    assert coord._last_switch_event_id == "ev-ha-leak"

    # Local switch 700s ago (>300s old, < 2*600s update_interval) still emits!
    hc._emit_proactive_events(
        {
            "node": "oracle",
            "remote_name": "Oracle VM",
            "last_account_switch": {
                "event_id": "ev-local-700s",
                "node_id": "oracle",
                "from_email": "a@example.com",
                "to_email": "local@example.com",
                "ts": time.time() - 700.0,
            },
        }
    )
    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw) == 1
    assert sw[0][1]["to_email"] == "local@example.com"


def test_defer_to_health_does_not_skip_task_resumed_or_reauth_clear() -> None:
    coord, events = _make_coord()
    coord._last_emitted_account = "old@example.com"
    coord._last_switch_event_id = "ev-old"
    hc = SimpleNamespace(
        data={
            "node": "dell",
            "remote_name": "Dell Worker",
            "last_account_switch": {
                "event_id": "ev-new",
                "node_id": "dell",
                "to_email": "new@example.com",
            },
        }
    )
    coord.hass.data[DOMAIN]["test_entry"] = SimpleNamespace(
        quota_coordinator=coord,
        health_coordinator=hc,
    )
    coord._emit_transition_events(
        {
            "active_account": "new@example.com",
            "last_resumed_at": "2027-01-02T06:00:00Z",
            "tos_status": "ok",
        }
    )
    assert [e for e in events if e[0] == f"{DOMAIN}_account_switched"] == []
    assert len([e for e in events if e[0] == f"{DOMAIN}_task_resumed"]) == 1
    assert coord._last_resumed_at == "2027-01-02T06:00:00Z"
