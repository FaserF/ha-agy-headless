"""Image platform for Antigravity Headless (Latest Generated Image)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from homeassistant.components.image import ImageEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Antigravity Latest Generated Image entity."""
    rt = hass.data[DOMAIN][entry.entry_id]
    entity = AgyLatestGeneratedImage(hass, entry, rt)
    hass.data[DOMAIN][f"_image_entity_{entry.entry_id}"] = entity
    async_add_entities([entity])


class AgyLatestGeneratedImage(ImageEntity):
    """Stores the latest image bytes generated via Antigravity services."""

    _attr_has_entity_name = True
    _attr_name = "Latest Generated Image"

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, runtime: Any) -> None:
        super().__init__(hass)
        self._attr_unique_id = f"{entry.entry_id}_latest_image"
        self._attr_device_info = runtime.device_info
        self._image_bytes: bytes | None = None

    def set_image(self, data: bytes, content_type: str | None = None) -> None:
        """Update stored image bytes, content type, and refresh entity timestamp."""
        self._image_bytes = data
        if content_type:
            self._attr_content_type = content_type
        self._attr_image_last_updated = datetime.now(UTC)
        if self.hass is not None and self.entity_id:
            self.async_write_ha_state()

    async def async_image(self) -> bytes | None:
        return self._image_bytes
