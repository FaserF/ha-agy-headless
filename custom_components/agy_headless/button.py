"""Button platform for Antigravity Headless."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    """Set up buttons from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [
            AgyRefreshButton(runtime, entry.entry_id),
            AgyRestartButton(runtime, entry.entry_id),
        ]
    )


class AgyRefreshButton(ButtonEntity):
    """Button to trigger cooldown-guarded quota & health refresh."""

    _attr_has_entity_name = True
    _attr_name = "Refresh Status"
    _attr_icon = "mdi:refresh"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_refresh"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Refresh health and cooldown-protected quota."""
        await self._runtime.health_coordinator.async_refresh()
        await self._runtime.quota_coordinator.async_manual_refresh()


class AgyRestartButton(ButtonEntity):
    """Button to restart the monitored Antigravity Headless instance."""

    _attr_has_entity_name = True
    _attr_name = "Restart Instance"
    _attr_icon = "mdi:restart"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_restart"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Restart the instance via Supervisor or remote endpoint."""
        await self._runtime.client.async_restart()
