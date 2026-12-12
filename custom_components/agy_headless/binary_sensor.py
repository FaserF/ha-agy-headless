"""Binary sensor platform for Antigravity Headless."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


@dataclass(frozen=True, kw_only=True)
class AgyBinaryDescription(BinarySensorEntityDescription):
    """Describe an Antigravity Headless binary sensor."""

    source: str
    value_fn: Callable[[dict[str, Any]], bool]


BINARY_SENSORS: tuple[AgyBinaryDescription, ...] = (
    AgyBinaryDescription(
        key="running",
        translation_key="running",
        name="Running",
        device_class=BinarySensorDeviceClass.RUNNING,
        source="health",
        value_fn=lambda d: bool(d.get("running")),
    ),
    AgyBinaryDescription(
        key="reachable",
        translation_key="reachable",
        name="Reachable",
        device_class=BinarySensorDeviceClass.CONNECTIVITY,
        source="health",
        value_fn=lambda d: bool(d.get("reachable")),
    ),
    AgyBinaryDescription(
        key="tos_healthy",
        translation_key="tos_healthy",
        name="ToS Healthy",
        device_class=BinarySensorDeviceClass.SAFETY,
        source="quota",
        value_fn=lambda d: bool(d.get("tos_healthy", True)),
    ),
    AgyBinaryDescription(
        key="quota_exhausted",
        translation_key="quota_exhausted",
        name="Quota Exhausted",
        device_class=BinarySensorDeviceClass.PROBLEM,
        source="quota",
        value_fn=lambda d: bool(d.get("quota_exhausted", False)),
    ),
)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    """Set up binary sensors from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    entities = [
        AgyHeadlessBinarySensor(
            runtime.quota_coordinator if desc.source == "quota" else runtime.health_coordinator,
            entry.entry_id,
            runtime.device_info,
            desc,
        )
        for desc in BINARY_SENSORS
    ]
    async_add_entities(entities)


class AgyHeadlessBinarySensor(CoordinatorEntity[AgyHealthCoordinator | AgyQuotaCoordinator], BinarySensorEntity):
    """Representation of an Antigravity Headless binary sensor."""

    entity_description: AgyBinaryDescription
    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: AgyHealthCoordinator | AgyQuotaCoordinator,
        entry_id: str,
        device_info: Any,
        description: AgyBinaryDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry_id}_{description.key}"
        self._attr_device_info = device_info

    @property
    def is_on(self) -> bool:
        """Return true if condition is active."""
        return self.entity_description.value_fn(self.coordinator.data or {})
