"""Number platform for Antigravity Headless add-on idle auto-stop settings."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_IDLE_STOP_MINUTES,
    CONF_STARTUP_GRACE_MINUTES,
    DEFAULT_IDLE_STOP_MINUTES,
    DEFAULT_STARTUP_GRACE_MINUTES,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
)
from .coordinator_health import AgyHealthCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up configurable power/idle number entities for HA add-on entries."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    if runtime.instance_type != INSTANCE_TYPE_ADDON:
        return
    async_add_entities(
        [
            AgyAddonNumberEntity(
                hass,
                entry,
                runtime,
                CONF_IDLE_STOP_MINUTES,
                "Idle Stop Minutes",
                DEFAULT_IDLE_STOP_MINUTES,
                1,
                1440,
                "mdi:timer-off-outline",
            ),
            AgyAddonNumberEntity(
                hass,
                entry,
                runtime,
                CONF_STARTUP_GRACE_MINUTES,
                "Startup Grace Minutes",
                DEFAULT_STARTUP_GRACE_MINUTES,
                0,
                60,
                "mdi:timer-play-outline",
            ),
        ]
    )


class AgyAddonNumberEntity(CoordinatorEntity[AgyHealthCoordinator], NumberEntity):
    """Configurable minute threshold persisted in config entry options."""

    _attr_has_entity_name = True
    _attr_mode = NumberMode.BOX
    _attr_native_step = 1
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        runtime: AgyHeadlessRuntimeData,
        key: str,
        name: str,
        default: int,
        min_val: int,
        max_val: int,
        icon: str,
    ) -> None:
        super().__init__(runtime.health_coordinator)
        self._hass = hass
        self._entry = entry
        self._key = key
        self._default = default
        self._attr_name = name
        self._attr_icon = icon
        self._attr_native_min_value = min_val
        self._attr_native_max_value = max_val
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_device_info = runtime.device_info

    @property
    def native_value(self) -> float:
        return float(
            self._entry.options.get(
                self._key, self._entry.data.get(self._key, self._default)
            )
        )

    async def async_set_native_value(self, value: float) -> None:
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, self._key: int(value)}
        )
        self.async_write_ha_state()
