"""Unit tests for Fleet GitHub Sync and GitHub Runner Ops entities."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless.button import (
    AgyFleetGitHubSyncButton,
    AgyRunnerReconcileButton,
)
from custom_components.agy_headless.sensor_fleet_ops import (
    AgyActiveGitHubRunnersSensor,
    AgyFleetGitHubSyncSensor,
)


def _mock_coordinator(data: dict) -> MagicMock:
    coord = MagicMock()
    coord.data = data
    coord.async_refresh = AsyncMock()
    return coord


def test_fleet_ops_sensors_defaults_when_missing() -> None:
    coord = _mock_coordinator({})
    runners = AgyActiveGitHubRunnersSensor(coord, "entry1", {"identifiers": {("agy_headless", "entry1")}})
    sync = AgyFleetGitHubSyncSensor(coord, "entry1", {"identifiers": {("agy_headless", "entry1")}})
    assert runners.native_value == 0
    assert runners.extra_state_attributes["enabled"] is False
    assert sync.native_value == "disabled"
    assert sync.extra_state_attributes["repos_checked"] == 0


def test_fleet_ops_sensors_populated() -> None:
    coord = _mock_coordinator(
        {
            "fleet_ops": {
                "runners": {
                    "enabled": True,
                    "active_runners": 2,
                    "runner_names": ["runner-a", "runner-b"],
                    "remote_worker_up": True,
                    "last_reconcile": {"queued": 1},
                },
                "github_sync": {
                    "enabled": True,
                    "owner": "FaserF",
                    "status": "ok",
                    "last_run_at": "2026-12-29T00:00:00Z",
                    "repos_checked": 10,
                    "changes_applied": 3,
                    "errors": [],
                },
            }
        }
    )
    runners = AgyActiveGitHubRunnersSensor(coord, "entry1", {"identifiers": {("agy_headless", "entry1")}})
    sync = AgyFleetGitHubSyncSensor(coord, "entry1", {"identifiers": {("agy_headless", "entry1")}})
    assert runners.native_value == 2
    assert runners.extra_state_attributes["runner_names"] == ["runner-a", "runner-b"]
    assert sync.native_value == "ok"
    assert sync.extra_state_attributes["changes_applied"] == 3


@pytest.mark.asyncio
async def test_fleet_ops_buttons_trigger_and_refresh() -> None:
    client = SimpleNamespace(
        async_trigger_fleet_github_sync=AsyncMock(return_value={"ok": True}),
        async_trigger_runner_reconcile=AsyncMock(return_value={"ok": True}),
    )
    health_coord = _mock_coordinator({})
    runtime = SimpleNamespace(
        client=client,
        health_coordinator=health_coord,
        device_info={"identifiers": {("agy_headless", "entry1")}},
    )
    sync_btn = AgyFleetGitHubSyncButton(runtime, "entry1")
    rec_btn = AgyRunnerReconcileButton(runtime, "entry1")

    await sync_btn.async_press()
    client.async_trigger_fleet_github_sync.assert_awaited_once()
    await rec_btn.async_press()
    client.async_trigger_runner_reconcile.assert_awaited_once()
    assert health_coord.async_refresh.await_count == 2
