"""Switch platform for Antigravity Headless auto-rotation and power management."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_AUTO_RESUME,
    CONF_AUTO_SWITCH,
    CONF_IDLE_STOP_ENABLED,
    CONF_KEEP_AWAKE,
    CONF_ON_DEMAND_ENABLED,
    CONF_VECTOR_SYNC,
    DEFAULT_IDLE_STOP_ENABLED,
    DEFAULT_KEEP_AWAKE,
    DEFAULT_ON_DEMAND_ENABLED,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
)
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up auto-switch, auto-resume, vector sync, and add-on power entities."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    entities: list[SwitchEntity] = [
        AgyAutoSwitchEntity(hass, entry, runtime),
        AgyAutoResumeEntity(hass, entry, runtime),
        AgyVectorSyncSwitchEntity(hass, entry, runtime),
    ]
    if runtime.instance_type == INSTANCE_TYPE_ADDON:
        entities.extend(
            [
                AgyAddonOptionSwitch(
                    hass,
                    entry,
                    runtime,
                    CONF_ON_DEMAND_ENABLED,
                    "On-Demand Mode",
                    DEFAULT_ON_DEMAND_ENABLED,
                    "mdi:power-sleep",
                ),
                AgyAddonOptionSwitch(
                    hass,
                    entry,
                    runtime,
                    CONF_IDLE_STOP_ENABLED,
                    "Idle Auto-Stop",
                    DEFAULT_IDLE_STOP_ENABLED,
                    "mdi:power-plug-off-outline",
                ),
                AgyAddonOptionSwitch(
                    hass,
                    entry,
                    runtime,
                    CONF_KEEP_AWAKE,
                    "Keep Awake",
                    DEFAULT_KEEP_AWAKE,
                    "mdi:coffee-outline",
                ),
            ]
        )
    async_add_entities(entities)


class AgyAutoSwitchEntity(CoordinatorEntity[AgyQuotaCoordinator], SwitchEntity):
    """Toggle automatic ToS-safe account switching when quota is exhausted."""

    _attr_has_entity_name = True
    _attr_name = "Auto Switch"
    _attr_icon = "mdi:account-sync"

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, runtime: AgyHeadlessRuntimeData
    ) -> None:
        super().__init__(runtime.quota_coordinator)
        self._hass = hass
        self._entry = entry
        self._runtime = runtime
        self._attr_unique_id = f"{entry.entry_id}_auto_switch"
        self._attr_device_info = runtime.device_info

    @property
    def is_on(self) -> bool:
        """Return whether auto-switch is enabled (defaults ON when >1 account configured)."""
        return self._runtime.quota_coordinator.auto_switch_enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Enable auto-switching."""
        self._runtime.quota_coordinator.auto_switch_override = True
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_AUTO_SWITCH: True}
        )
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Disable auto-switching."""
        self._runtime.quota_coordinator.auto_switch_override = False
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_AUTO_SWITCH: False}
        )
        self.async_write_ha_state()


class AgyAutoResumeEntity(CoordinatorEntity[AgyQuotaCoordinator], SwitchEntity):
    """Toggle automatic task resumption on account switch and 24/7 local watchdog."""

    _attr_has_entity_name = True
    _attr_name = "Auto Resume"
    _attr_icon = "mdi:play-circle-outline"

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, runtime: AgyHeadlessRuntimeData
    ) -> None:
        super().__init__(runtime.quota_coordinator)
        self._hass = hass
        self._entry = entry
        self._runtime = runtime
        self._attr_unique_id = f"{entry.entry_id}_auto_resume"
        self._attr_device_info = runtime.device_info

    @property
    def is_on(self) -> bool:
        """Return whether auto-resume is enabled."""
        if CONF_AUTO_RESUME in self._entry.options:
            return bool(self._entry.options[CONF_AUTO_RESUME])
        return self._runtime.quota_coordinator.auto_resume_enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Enable auto-resume."""
        res = await self._runtime.client.async_set_auto_resume(True)
        if isinstance(res, dict) and res.get("ok") is False:
            raise HomeAssistantError(str(res.get("error") or "Switch update failed"))
        self._runtime.quota_coordinator.auto_resume_override = True
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_AUTO_RESUME: True}
        )
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Disable auto-resume."""
        res = await self._runtime.client.async_set_auto_resume(False)
        if isinstance(res, dict) and res.get("ok") is False:
            raise HomeAssistantError(str(res.get("error") or "Switch update failed"))
        self._runtime.quota_coordinator.auto_resume_override = False
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_AUTO_RESUME: False}
        )
        self.async_write_ha_state()


class AgyVectorSyncSwitchEntity(CoordinatorEntity[AgyHealthCoordinator], SwitchEntity):
    """Toggle opt-in continuous chat distillation into PostgreSQL pgvector."""

    _attr_has_entity_name = True
    _attr_name = "Vector Memory Sync"
    _attr_icon = "mdi:database-sync-outline"

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, runtime: AgyHeadlessRuntimeData
    ) -> None:
        super().__init__(runtime.health_coordinator)
        self._hass = hass
        self._entry = entry
        self._runtime = runtime
        self._attr_unique_id = f"{entry.entry_id}_vector_sync"
        self._attr_device_info = runtime.device_info

    @property
    def is_on(self) -> bool:
        """Return whether opt-in vector memory sync is enabled."""
        if CONF_VECTOR_SYNC in self._entry.options:
            return bool(self._entry.options[CONF_VECTOR_SYNC])
        vm = (self.coordinator.data or {}).get("vector_memory")
        return bool(vm.get("sync_enabled", False)) if isinstance(vm, dict) else False

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Enable opt-in vector memory sync."""
        res = await self._runtime.client.async_set_vector_sync(True)
        if isinstance(res, dict) and res.get("ok") is False:
            raise HomeAssistantError(str(res.get("error") or "Switch update failed"))
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_VECTOR_SYNC: True}
        )
        await self.coordinator.async_request_refresh()
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Disable opt-in vector memory sync."""
        res = await self._runtime.client.async_set_vector_sync(False)
        if isinstance(res, dict) and res.get("ok") is False:
            raise HomeAssistantError(str(res.get("error") or "Switch update failed"))
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, CONF_VECTOR_SYNC: False}
        )
        await self.coordinator.async_request_refresh()
        self.async_write_ha_state()


class AgyAddonOptionSwitch(CoordinatorEntity[AgyHealthCoordinator], SwitchEntity):
    """Toggle add-on power/lifecycle option persisted in config entry options."""

    _attr_has_entity_name = True

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        runtime: AgyHeadlessRuntimeData,
        key: str,
        name: str,
        default: bool,
        icon: str,
    ) -> None:
        super().__init__(runtime.health_coordinator)
        self._hass = hass
        self._entry = entry
        self._key = key
        self._default = default
        self._attr_name = name
        self._attr_icon = icon
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_device_info = runtime.device_info

    @property
    def is_on(self) -> bool:
        return bool(
            self._entry.options.get(
                self._key, self._entry.data.get(self._key, self._default)
            )
        )

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, self._key: True}
        )
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._hass.config_entries.async_update_entry(
            self._entry, options={**self._entry.options, self._key: False}
        )
        self.async_write_ha_state()
