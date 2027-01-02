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
        key="tos_healthy",
        translation_key="tos_healthy",
        name="ToS Healthy",
        icon="mdi:shield-check",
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
    AgyBinaryDescription(
        key="unfinished_tasks",
        translation_key="unfinished_tasks",
        name="Unfinished Tasks",
        device_class=BinarySensorDeviceClass.PROBLEM,
        icon="mdi:progress-alert",
        source="health",
        value_fn=lambda d: int(d.get("unfinished_tasks_count") or 0) > 0,
    ),
    AgyBinaryDescription(
        key="attention_required",
        translation_key="attention_required",
        name="Attention Required",
        device_class=BinarySensorDeviceClass.PROBLEM,
        icon="mdi:bell-alert-outline",
        source="health",
        value_fn=lambda d: bool(
            d.get("waiting_for_user")
            or int(d.get("needs_input_count") or 0) > 0
            or int(d.get("pending_permissions_count") or 0) > 0
            or bool(d.get("waiting_session_ids"))
            or int(d.get("unfinished_tasks_count") or 0) > 0
        ),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up binary sensors from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    entities = [
        AgyHeadlessBinarySensor(
            runtime.quota_coordinator
            if desc.source == "quota"
            else runtime.health_coordinator,
            entry.entry_id,
            runtime.device_info,
            desc,
        )
        for desc in BINARY_SENSORS
    ]
    async_add_entities(entities)


class AgyHeadlessBinarySensor(
    CoordinatorEntity[AgyHealthCoordinator | AgyQuotaCoordinator], BinarySensorEntity
):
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
    def available(self) -> bool:
        """Keep entity available whenever cached coordinator data exists."""
        return bool(super().available or self.coordinator.data)

    @property
    def is_on(self) -> bool:
        """Return true if condition is active."""
        return self.entity_description.value_fn(self.coordinator.data or {})

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Expose unfinished task metadata on unfinished_tasks binary sensor."""
        if self.entity_description.key != "unfinished_tasks":
            return None
        data = self.coordinator.data or {}
        raw = {
            "count": int(data.get("unfinished_tasks_count") or 0),
            "conversation_id": data.get("unfinished_task_id"),
            "age_minutes": (
                data.get("unfinished_task_age_minutes")
                if data.get("unfinished_task_age_minutes") is not None
                else 0
            ),
            "reason": data.get("unfinished_task_reason"),
            "last_resumed_task_id": data.get("last_resumed_task_id"),
            "last_resumed_at": data.get("last_resumed_at"),
        }
        return {
            k: v
            for k, v in raw.items()
            if v is not None
            and not (
                isinstance(v, str)
                and v.strip().lower()
                in ("unknown", "unavailable", "none", "null", "n/a")
            )
        }
