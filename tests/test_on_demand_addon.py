"""Unit tests for on-demand HA Supervisor add-on start and idle auto-stop."""

from __future__ import annotations

import time
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.agy_headless.const import (
    CONF_IDLE_STOP_ENABLED,
    CONF_IDLE_STOP_MINUTES,
    CONF_KEEP_AWAKE,
    CONF_ON_DEMAND_ENABLED,
    CONF_STARTUP_GRACE_MINUTES,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
)
from custom_components.agy_headless.coordinator_health import AgyHealthCoordinator
from custom_components.agy_headless.exceptions import CannotConnectError
from custom_components.agy_headless.on_demand import (
    async_ensure_addon_running,
    async_maybe_auto_stop_idle_addon,
    async_stop_addon_node,
    find_addon_runtime,
    is_addon_sleeping,
)


def _make_hass_with_entry(entry_id: str, options: dict) -> MagicMock:
    entry = SimpleNamespace(entry_id=entry_id, data={}, options=options)
    hass = MagicMock()
    hass.config_entries = MagicMock()
    hass.config_entries.async_get_entry.return_value = entry
    hass.config_entries.async_entries.return_value = [entry]
    hass.bus = MagicMock()
    hass.data = {DOMAIN: {}}
    return hass


def _make_addon_runtime(
    hass: MagicMock,
    entry_id: str,
    *,
    health_data: dict | None = None,
    addon_state: str = "started",
) -> SimpleNamespace:
    client = SimpleNamespace(
        _instance_type=INSTANCE_TYPE_ADDON,
        _addon_slug="605cee21_antigravity-headless",
        _hassio_addon_info=AsyncMock(return_value={"state": addon_state}),
        async_get_health=AsyncMock(return_value=health_data or {"reachable": True, "running": False}),
        async_start_addon=AsyncMock(return_value={"ok": True, "started": True, "ready": True, "slug": "605cee21_antigravity-headless"}),
        async_stop_addon=AsyncMock(return_value={"ok": True, "stopped": True, "slug": "605cee21_antigravity-headless"}),
    )
    hc = SimpleNamespace(
        data=health_data or {"reachable": True, "state": "idle", "running": False, "agents_running": 0, "unfinished_tasks_count": 0},
        last_activity_ts=time.time() - 3600,
        last_started_ts=time.time() - 3600,
        last_update_success=True,
        mark_activity=MagicMock(),
        mark_started=MagicMock(),
        async_refresh=AsyncMock(),
    )
    rt = SimpleNamespace(
        instance_type=INSTANCE_TYPE_ADDON,
        client=client,
        health_coordinator=hc,
        quota_coordinator=SimpleNamespace(data={}),
        device_info={"name": "Antigravity Headless"},
    )
    hass.data[DOMAIN][entry_id] = rt
    return rt


@pytest.mark.asyncio
async def test_health_coordinator_reports_sleeping_idle_when_addon_stopped() -> None:
    eid = "e_addon"
    hass = _make_hass_with_entry(eid, {CONF_ON_DEMAND_ENABLED: True})
    client = SimpleNamespace(
        _instance_type=INSTANCE_TYPE_ADDON,
        async_get_health=AsyncMock(side_effect=CannotConnectError("refused")),
        _hassio_addon_info=AsyncMock(return_value={"state": "stopped"}),
    )
    with patch("homeassistant.helpers.frame.report_usage"):
        hc = AgyHealthCoordinator(hass, client, scan_interval=60)  # type: ignore[arg-type]
    hc._entry_id = eid
    data = await hc._async_update_data()
    assert data["state"] == "sleeping_idle"
    assert data["on_demand_sleeping"] is True
    assert data["addon_state"] == "stopped"
    assert data["reachable"] is False


@pytest.mark.asyncio
async def test_find_and_wake_addon_marks_activity_and_fires_event() -> None:
    eid = "e_addon"
    hass = _make_hass_with_entry(eid, {CONF_ON_DEMAND_ENABLED: True})
    rt = _make_addon_runtime(
        hass,
        eid,
        health_data={"reachable": False, "state": "sleeping_idle", "on_demand_sleeping": True, "addon_state": "stopped"},
        addon_state="stopped",
    )
    assert is_addon_sleeping(rt) is True
    found = find_addon_runtime(hass, "Antigravity Headless")
    assert found is not None and found[0] == eid
    res = await async_ensure_addon_running(hass, eid, rt, wait_ready=True, reason="route_task")  # type: ignore[arg-type]
    assert res["ok"] is True
    rt.client.async_start_addon.assert_awaited_once()
    rt.health_coordinator.mark_started.assert_called_once()
    rt.health_coordinator.mark_activity.assert_called_once()
    hass.bus.async_fire.assert_called_once()


@pytest.mark.asyncio
async def test_idle_auto_stop_respects_guards_and_stops_when_idle() -> None:
    eid = "e_addon"
    opts = {
        CONF_ON_DEMAND_ENABLED: True,
        CONF_IDLE_STOP_ENABLED: True,
        CONF_IDLE_STOP_MINUTES: 15,
        CONF_STARTUP_GRACE_MINUTES: 5,
        CONF_KEEP_AWAKE: False,
    }
    hass = _make_hass_with_entry(eid, opts)
    rt = _make_addon_runtime(hass, eid)

    # Idle long enough -> stops
    act = await async_maybe_auto_stop_idle_addon(hass, eid, rt, dry_run=False)  # type: ignore[arg-type]
    assert act is not None and act["kind"] == "idle_auto_stop" and act["ok"] is True
    rt.client.async_stop_addon.assert_awaited_once()

    # Keep awake -> skipped
    rt.client.async_stop_addon.reset_mock()
    hass.config_entries.async_get_entry.return_value = SimpleNamespace(
        entry_id=eid, data={}, options={**opts, CONF_KEEP_AWAKE: True}
    )
    assert await async_maybe_auto_stop_idle_addon(hass, eid, rt) is None  # type: ignore[arg-type]
    assert (await async_stop_addon_node(hass, eid, rt, force=False))["skipped"] == "keep_awake"  # type: ignore[arg-type]
    rt.client.async_stop_addon.assert_not_awaited()

    # Busy -> skipped & marks activity
    hass.config_entries.async_get_entry.return_value = SimpleNamespace(
        entry_id=eid, data={}, options=opts
    )
    rt.health_coordinator.data = {"running": True, "agents_running": 1, "addon_state": "started"}
    assert await async_maybe_auto_stop_idle_addon(hass, eid, rt) is None  # type: ignore[arg-type]
    rt.health_coordinator.mark_activity.assert_called()

    # Within startup grace -> skipped
    rt.health_coordinator.data = {"running": False, "agents_running": 0, "addon_state": "started"}
    rt.health_coordinator.last_started_ts = time.time() - 30
    assert await async_maybe_auto_stop_idle_addon(hass, eid, rt) is None  # type: ignore[arg-type]
