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
