"""Update entity platform for Antigravity Headless CLI versions."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.update import UpdateEntity, UpdateEntityFeature
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import AGY_CLI_GITHUB_RELEASES_API, AGY_CLI_MANIFEST_URL, AGY_CLI_RELEASE_URL, DOMAIN
from .coordinator import AgyHealthCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    """Set up update entity for each Antigravity Headless instance."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([AgyCliUpdateEntity(runtime, entry.entry_id)])


class AgyCliUpdateEntity(CoordinatorEntity[AgyHealthCoordinator], UpdateEntity):
    """Tracks Antigravity CLI version, checks official manifest, and triggers updates."""

    _attr_has_entity_name = True
    _attr_name = "Antigravity CLI"
    _attr_icon = "mdi:update"
    _attr_supported_features = UpdateEntityFeature.INSTALL | UpdateEntityFeature.RELEASE_NOTES

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        super().__init__(runtime.health_coordinator)
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_cli_update"
        self._attr_device_info = runtime.device_info
        self._latest_version: str | None = None
        self._latest_url: str | None = None
        self._release_notes: str | None = None
        self._attr_release_url = AGY_CLI_RELEASE_URL

    @property
    def installed_version(self) -> str | None:
        """Return currently installed Antigravity CLI version."""
        return (self.coordinator.data or {}).get("version")

    @property
    def latest_version(self) -> str | None:
        """Return latest Antigravity CLI version from cached manifest."""
        return self._latest_version or self.installed_version

    async def async_update(self) -> None:
        """Refresh installed version and fetch latest manifest version."""
        await super().async_update()
        manifest = await self._runtime.client.async_get_latest_cli_version(AGY_CLI_MANIFEST_URL)
        ver = manifest.get("version")
        if isinstance(ver, str) and ver.strip():
            self._latest_version = ver.strip()
        url = manifest.get("url")
        if isinstance(url, str) and url.strip():
            self._latest_url = url.strip()
        notes = await self._runtime.client.async_get_github_release_notes(AGY_CLI_GITHUB_RELEASES_API)
        if notes:
            self._release_notes = notes

    async def async_release_notes(self) -> str | None:
        """Return Markdown release notes from GitHub Releases API."""
        if self._release_notes:
            return self._release_notes
        inst = self.installed_version or "unknown"
        lat = self.latest_version or "unknown"
        return f"### Antigravity CLI `{inst}` → `{lat}`"

    async def async_install(self, version: str | None, backup: bool, **kwargs: Any) -> None:
        """Install/update Antigravity CLI on the target node."""
        await self._runtime.client.async_update_cli()
        await self._runtime.health_coordinator.async_refresh()
