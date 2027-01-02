"""Update entity for standalone (Docker/remote) Antigravity Headless versions."""

from __future__ import annotations

import time
from typing import TYPE_CHECKING, Any

from homeassistant.components.update import UpdateEntity, UpdateEntityFeature
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    AGY_HEADLESS_CHANGELOG_RAW_URL,
    AGY_HEADLESS_CHANGELOG_URL,
    AGY_HEADLESS_CONFIG_YAML_URL,
    AGY_HEADLESS_IMAGE,
    DOMAIN,
    GITHUB_RELEASE_CACHE_SECONDS,
)
from .coordinator import AgyHealthCoordinator
from .update_base import (
    FaserFUpdateEntityMixin,
    clamp_latest_version,
    version_is_newer,
)

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


def _can_write_state(entity: Any) -> bool:
    """Return True when entity is attached to hass with a valid entity_id."""
    if getattr(entity, "hass", None) is None:
        return False
    return not hasattr(entity, "entity_id") or bool(entity.entity_id)


class AgyHeadlessUpdateEntity(
    FaserFUpdateEntityMixin, CoordinatorEntity[AgyHealthCoordinator], UpdateEntity
):
    """Tracks Antigravity Headless container version for non-addon (Docker/remote) nodes."""

    _attr_has_entity_name = True
    _attr_name = "Antigravity Headless"
    _attr_title = "Antigravity Headless"
    _attr_icon = "mdi:server-network"
    _attr_supported_features = UpdateEntityFeature.RELEASE_NOTES
    _attr_release_url = AGY_HEADLESS_CHANGELOG_URL

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        super().__init__(runtime.health_coordinator)
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_headless_update"
        self._attr_device_info = runtime.device_info
        self._latest_version: str | None = None
        self._last_installed_version: str | None = None
        self._last_checked_ts: float = 0.0
        self._changelog_cache_key: tuple[str, str] | None = None
        self._changelog_cache_md: str | None = None
        self._changelog_checked_ts: float = 0.0

    async def async_added_to_hass(self) -> None:
        """Refresh latest upstream Headless container version in background."""
        await super().async_added_to_hass()
        if getattr(self, "hass", None) is not None and hasattr(
            self.hass, "async_create_background_task"
        ):
            self.hass.async_create_background_task(
                self._async_refresh_latest_and_write(),
                name=f"{DOMAIN}_refresh_headless_version",
            )
        elif getattr(self, "hass", None) is not None and hasattr(
            self.hass, "async_create_task"
        ):
            self.hass.async_create_task(self._async_refresh_latest_and_write())

    async def _async_refresh_latest_and_write(self) -> None:
        await self._async_refresh_latest_version()
        if _can_write_state(self):
            self.async_write_ha_state()

    @property
    def available(self) -> bool:
        """Keep entity available whenever cached coordinator data exists."""
        return bool(super().available or self.coordinator.data)

    @property
    def installed_version(self) -> str:
        """Return currently running Antigravity Headless container APP_VERSION."""
        data = self.coordinator.data or {}
        app_ver = data.get("app_version")
        if isinstance(app_ver, str) and app_ver.strip():
            self._last_installed_version = app_ver.strip()
            return self._last_installed_version
        cli_ver = str(data.get("cli_version") or "").strip()
        ver = data.get("version")
        if isinstance(ver, str) and ver.strip() and ver.strip() != cli_ver:
            self._last_installed_version = ver.strip()
            return self._last_installed_version
        return self._last_installed_version or "0.0.0"

    @property
    def latest_version(self) -> str | None:
        """Return latest Antigravity Headless version from upstream config.yaml."""
        return clamp_latest_version(self._latest_version, self.installed_version)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Mark standalone Docker container as non-updatable via Home Assistant."""
        return {
            "managed_by_addon": False,
            "updatable_via_ha": False,
            "update_method": "docker_compose",
            "image": AGY_HEADLESS_IMAGE,
            "source_url": AGY_HEADLESS_CONFIG_YAML_URL,
        }

    @property
    def release_summary(self) -> str | None:
        """Return a short update summary when a newer container release exists."""
        latest = self.latest_version
        installed = self.installed_version
        if latest and version_is_newer(latest, installed):
            return f"Antigravity Headless {latest} available"
        return None

    async def _async_refresh_latest_version(self, *, force: bool = False) -> None:
        """Fetch latest container version with 24h TTL caching."""
        now = time.monotonic()
        if (
            not force
            and self._last_checked_ts > 0
            and (now - self._last_checked_ts) < GITHUB_RELEASE_CACHE_SECONDS
        ):
            return
        ver = await self._runtime.client.async_get_latest_headless_version(
            AGY_HEADLESS_CONFIG_YAML_URL
        )
        self._last_checked_ts = now
        if ver:
            self._latest_version = ver

    async def async_update(self) -> None:
        """Refresh installed version and upstream latest Headless container version."""
        await super().async_update()
        await self._async_refresh_latest_version(force=True)

    async def async_install(
        self, version: str | None, backup: bool, **kwargs: Any
    ) -> None:
        """Trigger remote Antigravity Headless OTA/bundle update on non-addon nodes."""
        self._attr_in_progress = True
        self._attr_update_percentage = 10
        if _can_write_state(self):
            self.async_write_ha_state()
        try:
            res = await self._runtime.client.async_update_headless()
            if isinstance(res, dict) and res.get("ok") is False:
                raise HomeAssistantError(str(res.get("error") or "update_failed"))
            new_ver = str(
                (res or {}).get("installed_version") or (res or {}).get("version") or ""
            ).strip()
            if new_ver:
                self._last_installed_version = new_ver
                if isinstance(self.coordinator.data, dict):
                    updated = {
                        **self.coordinator.data,
                        "version": new_ver,
                        "app_version": new_ver,
                    }
                    if hasattr(self.coordinator, "async_set_updated_data"):
                        self.coordinator.async_set_updated_data(updated)
                    self.coordinator.data = updated
            self._attr_update_percentage = 100
            if hasattr(self._runtime.health_coordinator, "async_request_refresh"):
                await self._runtime.health_coordinator.async_request_refresh()
        except Exception as err:
            raise HomeAssistantError(f"Headless update failed: {err}") from err
        finally:
            self._attr_in_progress = False
            self._attr_update_percentage = None
            if _can_write_state(self):
                self.async_write_ha_state()

    async def async_release_notes(self) -> str | None:
        """Return rendered CHANGELOG.md release notes for (installed, latest], with link fallback."""
        await self._async_refresh_latest_version()
        inst = self.installed_version or "unknown"
        lat = self.latest_version or "unknown"
        cache_key = (inst, lat)
        now = time.monotonic()
        if (
            self._changelog_cache_key == cache_key
            and self._changelog_cache_md
            and (now - self._changelog_checked_ts) < GITHUB_RELEASE_CACHE_SECONDS
        ):
            return self._changelog_cache_md
        getter = getattr(self._runtime.client, "async_get_changelog_markdown", None)
        if callable(getter):
            notes = await getter(
                AGY_HEADLESS_CHANGELOG_RAW_URL,
                installed_version=inst if inst != "unknown" else None,
                latest_version=lat if lat != "unknown" else None,
                full_url=AGY_HEADLESS_CHANGELOG_URL,
            )
            if isinstance(notes, str) and notes.strip():
                self._changelog_cache_key = cache_key
                self._changelog_cache_md = notes.strip()
                self._changelog_checked_ts = now
                return self._changelog_cache_md
        return (
            f"### Antigravity Headless `{inst}` → `{lat}`\n\n"
            f"See [CHANGELOG.md]({AGY_HEADLESS_CHANGELOG_URL})."
        )
