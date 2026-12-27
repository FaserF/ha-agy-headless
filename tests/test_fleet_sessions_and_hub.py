"""Tests for FleetSessionTracker, ws_fleet commands, and attention entities."""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import pytest
from homeassistant.core import HomeAssistant

from custom_components.agy_headless.binary_sensor import BINARY_SENSORS
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.fleet_sessions import (
    FleetSessionTracker,
    async_collect_fleet_sessions,
)
from custom_components.agy_headless.sensor_descriptions import CONTEXT_SENSORS, SENSORS
from custom_components.agy_headless.ws_api import async_register_ws_api


@pytest.mark.asyncio
async def test_fleet_sessions_collect_and_tracker_events(hass: HomeAssistant) -> None:
    hass.data.setdefault(DOMAIN, {})
    rt = MagicMock()
    rt.device_info = MagicMock()
    rt.device_info.name = "Node A"
    rt.client.async_scrum_request = AsyncMock(
        return_value={
            "ok": True,
            "sessions": [
                {
                    "session_id": "sess-1",
                    "source": "swarm",
                    "project": "proj-a",
                    "title": "Fix bug",
                    "triage_state": "needs_input",
                    "summary_1l": "Needs confirmation",
                    "summary_source": "local_heuristic",
                    "pending_question": {
                        "question_id": "q-1",
                        "kind": "ask_question",
                        "prompt": "Proceed?",
                        "multi_select": False,
                        "options": [{"index": 0, "label": "Yes", "recommended": True}],
                    },
                    "steps": [{"title": "Step 1", "status": "in_progress"}],
                    "parent_session_id": None,
                    "child_session_ids": ["sess-2"],
                    "swarm_role": "coordinator",
                },
                {
                    "session_id": "sess-2",
                    "source": "agy",
                    "project": "proj-a",
                    "title": "Worker",
                    "triage_state": "running",
                    "parent_session_id": "sess-1",
                },
            ],
        }
    )
    hass.data[DOMAIN]["entry-1"] = rt
    res = await async_collect_fleet_sessions(hass, include_archived=False)
    assert len(res["sessions"]) == 2
    assert res["counts"]["needs_input"] == 1
    assert res["counts"]["running"] == 1

    fired: list[tuple[str, dict]] = []
    for ev in (
        f"{DOMAIN}_session_needs_input",
        f"{DOMAIN}_session_error",
        f"{DOMAIN}_session_completed",
        f"{DOMAIN}_session_resolved",
    ):
        hass.bus.async_listen(ev, lambda e, name=ev: fired.append((name, dict(e.data))))

    tracker = FleetSessionTracker(hass)
    pushed: list[dict] = []
    unsub = tracker.add_subscriber(pushed.append)
    tracker._process_session_transition(
        "entry-1",
        {"session_id": "sess-1", "triage_state": "needs_input"},
        "running",
        {"needs_input": 1},
    )
    tracker._process_session_transition(
        "entry-1",
        {"session_id": "sess-1", "triage_state": "done"},
        "needs_input",
        {"done": 1},
    )
    tracker._process_session_transition(
        "entry-1",
        {"session_id": "sess-3", "triage_state": "blocked_quota"},
        "running",
        {"blocked_quota": 1},
    )
    await hass.async_block_till_done()
    names = [name for name, _ in fired]
    assert f"{DOMAIN}_session_needs_input" in names
    assert f"{DOMAIN}_session_resolved" in names
    assert f"{DOMAIN}_session_completed" in names
    assert f"{DOMAIN}_session_error" in names
    assert len(pushed) == 3
    unsub()
    tracker.mark_archived("sess-1")
    tracker.unmark_archived("sess-1")


@pytest.mark.asyncio
async def test_ws_fleet_commands_and_entities_registered(hass: HomeAssistant) -> None:
    async_register_ws_api(hass)
    handlers = hass.data.get("websocket_api", {})
    for cmd in (
        "agy_headless/fleet_sessions",
        "agy_headless/subscribe_fleet",
        "agy_headless/answer_session",
        "agy_headless/session_lifecycle",
    ):
        assert cmd in handlers

    sensor_keys = {d.key: d for d in (*SENSORS, *CONTEXT_SENSORS)}
    assert sensor_keys["needs_input_count"].value_fn({"needs_input_count": 2}) == 2
    assert sensor_keys["active_agents_summary"].value_fn({}) == "Idle"
    bin_keys = {d.key: d for d in BINARY_SENSORS}
    assert bin_keys["attention_required"].value_fn({"waiting_for_user": True}) is True
    assert bin_keys["attention_required"].value_fn({}) is False
