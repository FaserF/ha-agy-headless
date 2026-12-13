"""Sensor platform for Antigravity Headless."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import PERCENTAGE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


@dataclass(frozen=True, kw_only=True)
class AgySensorDescription(SensorEntityDescription):
    """Describe an Antigravity Headless sensor."""

    source: str
    value_fn: Callable[[dict[str, Any]], Any]


def _to_dt(value: Any) -> datetime | None:
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, (int, float)) and value > 0:
        ts = float(value)
        return datetime.fromtimestamp(ts / 1000.0 if ts > 1e12 else ts, tz=timezone.utc)
    if isinstance(value, str) and value.strip():
        try:
            dt = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return None
    return None


SENSORS: tuple[AgySensorDescription, ...] = (
    AgySensorDescription(
        key="active_account",
        translation_key="active_account",
        name="Active Account",
        icon="mdi:account-check",
        source="quota",
        value_fn=lambda d: d.get("active_account"),
    ),
    AgySensorDescription(
        key="gemini_quota",
        translation_key="gemini_quota",
        name="Gemini Quota",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:gauge",
        source="quota",
        value_fn=lambda d: d.get("gemini_rem"),
    ),
    AgySensorDescription(
        key="claude_quota",
        translation_key="claude_quota",
        name="Claude Quota",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:gauge",
        source="quota",
        value_fn=lambda d: d.get("claude_rem") if d.get("claude_rem") is not None else 0.0,
    ),
    AgySensorDescription(
        key="gemini_reset",
        translation_key="gemini_reset",
        name="Gemini Reset (5h)",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("gemini_reset")),
    ),
    AgySensorDescription(
        key="claude_reset",
        translation_key="claude_reset",
        name="Claude Reset (5h)",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("claude_reset")),
    ),
    AgySensorDescription(
        key="gemini_weekly_reset",
        translation_key="gemini_weekly_reset",
        name="Gemini Weekly Reset",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:calendar-clock",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("gemini_weekly_reset")),
    ),
    AgySensorDescription(
        key="claude_weekly_reset",
        translation_key="claude_weekly_reset",
        name="Claude Weekly Reset",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:calendar-clock",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("claude_weekly_reset")),
    ),
    AgySensorDescription(
        key="agents_running",
        translation_key="agents_running",
        name="Active Agents",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:robot",
        source="health",
        value_fn=lambda d: d.get("agents_running", 0),
    ),
    AgySensorDescription(
        key="healthy_accounts",
        translation_key="healthy_accounts",
        name="Healthy Accounts",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:account-multiple-check",
        source="quota",
        value_fn=lambda d: d.get("healthy_accounts", 0),
    ),
    AgySensorDescription(
        key="next_account_ready",
        translation_key="next_account_ready",
        name="Next Account Ready",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:account-clock",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("next_account_ready")),
    ),
    AgySensorDescription(
        key="backoff_state",
        translation_key="backoff_state",
        name="Backoff State",
        icon="mdi:pause-circle-outline",
        source="quota",
        value_fn=lambda d: d.get("backoff_state"),
    ),
    AgySensorDescription(
        key="last_probe",
        translation_key="last_probe",
        name="Last Probe",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:history",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("last_probe")),
    ),
)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    """Set up sensors from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    entities = [
        AgyHeadlessSensor(
            runtime.quota_coordinator if desc.source == "quota" else runtime.health_coordinator,
            entry.entry_id,
            runtime.device_info,
            desc,
        )
        for desc in SENSORS
    ]
    async_add_entities(entities)


class AgyHeadlessSensor(CoordinatorEntity[AgyHealthCoordinator | AgyQuotaCoordinator], SensorEntity):
    """Representation of an Antigravity Headless sensor."""

    entity_description: AgySensorDescription
    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: AgyHealthCoordinator | AgyQuotaCoordinator,
        entry_id: str,
        device_info: Any,
        description: AgySensorDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry_id}_{description.key}"
        self._attr_device_info = device_info

    @property
    def native_value(self) -> Any:
        """Return sensor value from coordinator data."""
        return self.entity_description.value_fn(self.coordinator.data or {})

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Expose multi-account pool metadata on relevant sensors."""
        data = self.coordinator.data or {}
        if self.entity_description.key == "active_account":
            return {
                "subscription": data.get("subscription"),
                "accounts": data.get("accounts") or [],
                "accounts_count": data.get("accounts_count", 0),
                "shared_cache_hit": bool(data.get("shared_cache_hit", False)),
            }
        if self.entity_description.key == "agents_running":
            return {
                "running": bool(data.get("running", False)),
                "reachable": bool(data.get("reachable", False)),
                "remote_control_active": bool(data.get("remote_control_active", False)),
            }
        if self.entity_description.key == "claude_quota":
            return {"included": data.get("claude_rem") is not None and float(data.get("claude_rem") or 0) > 0}
        if self.entity_description.key == "healthy_accounts":
            return {
                "total_accounts": data.get("total_accounts", 0),
                "accounts_summary": data.get("accounts_summary") or {},
            }
        if self.entity_description.key == "next_account_ready":
            return {"next_available_account": data.get("next_available_account")}
        return None
