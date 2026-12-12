"""Sensor platform for Antigravity Headless."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import SensorEntity, SensorEntityDescription, SensorStateClass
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
        value_fn=lambda d: d.get("claude_rem"),
    ),
    AgySensorDescription(
        key="gemini_reset",
        translation_key="gemini_reset",
        name="Gemini Reset",
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: d.get("gemini_reset"),
    ),
    AgySensorDescription(
        key="claude_reset",
        translation_key="claude_reset",
        name="Claude Reset",
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: d.get("claude_reset"),
    ),
    AgySensorDescription(
        key="tos_status",
        translation_key="tos_status",
        name="ToS Status",
        icon="mdi:shield-check",
        source="quota",
        value_fn=lambda d: d.get("tos_status"),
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
        icon="mdi:history",
        source="quota",
        value_fn=lambda d: d.get("last_probe"),
    ),
    AgySensorDescription(
        key="version",
        translation_key="version",
        name="Version",
        icon="mdi:tag",
        source="health",
        value_fn=lambda d: d.get("version"),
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
