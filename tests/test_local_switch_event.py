"""Tests for local node-initiated account switch event emission."""

from __future__ import annotations

from unittest.mock import MagicMock

from custom_components.agy_headless.cache import AccountPoolCache
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.coordinator import AgyQuotaCoordinator


def _make_coord() -> tuple[AgyQuotaCoordinator, list[tuple[str, dict]]]:
    hass = MagicMock()
    events: list[tuple[str, dict]] = []
    hass.bus.async_fire.side_effect = lambda et, data: events.append((et, dict(data)))
    coord = AgyQuotaCoordinator.__new__(AgyQuotaCoordinator)
    coord.hass = hass
    coord._entry_id = "test_entry"
    coord._node_name = "Dell Worker"
    coord._account_pool = AccountPoolCache()
    coord._last_tos_healthy = None
    coord._last_exhausted = None
    coord._last_unfinished_id = None
    coord._last_resumed_at = None
    coord._last_emitted_account = None
    coord.data = {}
    return coord, events


def test_local_node_switch_emits_event_once() -> None:
    coord, events = _make_coord()
    coord._emit_transition_events({"active_account": "a@example.com"})
    assert [e[0] for e in events if e[0] == f"{DOMAIN}_account_switched"] == []

    # Same account -> no event
    coord._emit_transition_events({"active_account": "a@example.com"})
    assert [e[0] for e in events if e[0] == f"{DOMAIN}_account_switched"] == []

    # Node rotates locally -> fires once
    coord._emit_transition_events({"active_account": "b@example.com", "gemini_rem": 90.0})
    sw = [e for e in events if e[0] == f"{DOMAIN}_account_switched"]
    assert len(sw) == 1
    assert sw[0][1]["from_email"] == "a@example.com"
    assert sw[0][1]["to_email"] == "b@example.com"
    assert sw[0][1]["reason"] == "node_auto_switch"

    # Subsequent poll with same new account -> no duplicate
    coord._emit_transition_events({"active_account": "b@example.com"})
    assert len([e for e in events if e[0] == f"{DOMAIN}_account_switched"]) == 1
