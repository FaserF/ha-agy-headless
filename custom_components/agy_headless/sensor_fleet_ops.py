"""Sensors exposing Fleet GitHub Sync and self-hosted GitHub Runner ops."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import AgyHealthCoordinator


class AgyActiveGitHubRunnersSensor(CoordinatorEntity[AgyHealthCoordinator], SensorEntity):
    """Count of active ephemeral self-hosted GitHub Actions runners."""

    _attr_has_entity_name = True
    _attr_name = "Active GitHub Runners"
    _attr_icon = "mdi:run-fast"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(
        self,
        coordinator: AgyHealthCoordinator,
        entry_id: str,
        device_info: DeviceInfo,
    ) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_active_github_runners"
        self._attr_device_info = device_info

    def _runners(self) -> dict[str, Any]:
        fleet = (self.coordinator.data or {}).get("fleet_ops") or {}
        runners = fleet.get("runners") if isinstance(fleet, dict) else {}
        return runners if isinstance(runners, dict) else {}

    @property
    def native_value(self) -> int:
        val = self._runners().get("active_runners")
        try:
            return int(val) if val is not None else 0
        except (TypeError, ValueError):
            return 0

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        r = self._runners()
        return {
            "enabled": bool(r.get("enabled", False)),
            "runner_names": list(r.get("runner_names") or []),
            "remote_worker_up": r.get("remote_worker_up"),
            "last_reconcile": r.get("last_reconcile"),
            "last_reap": r.get("last_reap"),
            "last_prune": r.get("last_prune"),
        }


class AgyFleetGitHubSyncSensor(CoordinatorEntity[AgyHealthCoordinator], SensorEntity):
    """Status of periodic Infisical -> GitHub fleet config reconciliation."""

    _attr_has_entity_name = True
    _attr_name = "Fleet GitHub Sync"
    _attr_icon = "mdi:github"

    def __init__(
        self,
        coordinator: AgyHealthCoordinator,
        entry_id: str,
        device_info: DeviceInfo,
    ) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_fleet_github_sync"
        self._attr_device_info = device_info

    def _sync(self) -> dict[str, Any]:
        fleet = (self.coordinator.data or {}).get("fleet_ops") or {}
        sync = fleet.get("github_sync") if isinstance(fleet, dict) else {}
        return sync if isinstance(sync, dict) else {}

    @property
    def native_value(self) -> str:
        raw = str(self._sync().get("status") or "").strip().lower()
        if raw in {"disabled", "idle", "ok", "error"}:
            return raw
        return "disabled"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        s = self._sync()
        return {
            "enabled": bool(s.get("enabled", False)),
            "owner": s.get("owner") or "",
            "last_run_at": s.get("last_run_at"),
            "repos_checked": int(s.get("repos_checked") or 0),
            "changes_applied": int(s.get("changes_applied") or 0),
            "errors": list(s.get("errors") or []),
        }
