"""Update entity platform for Antigravity Headless CLI versions."""

from __future__ import annotations

import asyncio
import time
from contextlib import nullcontext
from typing import TYPE_CHECKING, Any

from homeassistant.components.update import UpdateEntity, UpdateEntityFeature
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    AGY_CLI_GITHUB_RELEASES_API,
    AGY_CLI_MANIFEST_URL,
    AGY_CLI_MANIFEST_URL_TEMPLATE,
    AGY_CLI_RELEASE_URL,
    AGY_HEADLESS_CHANGELOG_RAW_URL,
    AGY_HEADLESS_CHANGELOG_URL,
    AGY_HEADLESS_CONFIG_YAML_URL,
    AGY_HEADLESS_IMAGE,
    DOMAIN,
    GITHUB_RELEASE_CACHE_SECONDS,
    INSTANCE_TYPE_ADDON,
)
from .coordinator import AgyHealthCoordinator
from .self_update_base import async_setup_self_update
from .update_base import (
    FaserFUpdateEntityMixin,
    extract_release_summary,
    version_is_newer,
)
from .update_os import AgyOsUpdateEntity

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up update entities for each Antigravity Headless instance."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    entities: list[UpdateEntity] = [AgyCliUpdateEntity(runtime, entry.entry_id)]
    if runtime.instance_type != INSTANCE_TYPE_ADDON:
        entities.append(AgyHeadlessUpdateEntity(runtime, entry.entry_id))
    entities.append(AgyOsUpdateEntity(runtime, entry.entry_id))
    async_add_entities(entities)
    await async_setup_self_update(hass, entry, async_add_entities)


class AgyCliUpdateEntity(
    FaserFUpdateEntityMixin, CoordinatorEntity[AgyHealthCoordinator], UpdateEntity
):
    """Tracks Antigravity CLI version, checks official manifest, and triggers updates."""

    _attr_has_entity_name = True
    _attr_name = "Antigravity CLI"
    _attr_title = "Antigravity CLI"
    _attr_icon = "mdi:update"
    _attr_supported_features = (
        UpdateEntityFeature.INSTALL
        | UpdateEntityFeature.RELEASE_NOTES
        | UpdateEntityFeature.PROGRESS
    )

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        super().__init__(runtime.health_coordinator)
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_cli_update"
        self._attr_device_info = runtime.device_info
        self._latest_version: str | None = None
        self._last_installed_version: str | None = None
        self._release_notes: str | None = None
        self._attr_release_url = AGY_CLI_RELEASE_URL

    async def async_added_to_hass(self) -> None:
        """Hydrate cached metadata immediately and refresh remote release metadata in background."""
        await super().async_added_to_hass()
        cache = self._runtime.github_cache
        if cache is not None:
            if cache.latest_version:
                self._latest_version = cache.latest_version
            if cache.release_notes:
                self._release_notes = cache.release_notes
        if getattr(self, "hass", None) is not None and hasattr(
            self.hass, "async_create_background_task"
        ):
            self.hass.async_create_background_task(
                self._async_refresh_release_metadata_and_write(),
                name=f"{DOMAIN}_refresh_release_metadata",
            )
        elif getattr(self, "hass", None) is not None and hasattr(
            self.hass, "async_create_task"
        ):
            self.hass.async_create_task(
                self._async_refresh_release_metadata_and_write()
            )

    async def _async_refresh_release_metadata_and_write(self) -> None:
        """Refresh release metadata in the background and push updated entity state."""
        await self._async_refresh_release_metadata()
        if getattr(self, "hass", None) is not None:
            self.async_write_ha_state()

    @property
    def available(self) -> bool:
        """Keep entity available whenever cached coordinator data exists."""
        return bool(super().available or self.coordinator.data)

    @property
    def installed_version(self) -> str | None:
        """Return currently installed Antigravity CLI version (or '0.0.0' placeholder when offline)."""
        data = self.coordinator.data or {}
        cli_ver = data.get("cli_version")
        if isinstance(cli_ver, str) and cli_ver.strip() and cli_ver.strip() != "0.0.0":
            self._last_installed_version = cli_ver.strip()
            return self._last_installed_version
        ver = data.get("version")
        app_ver = data.get("app_version")
        if (
            isinstance(ver, str)
            and ver.strip()
            and ver.strip() != "0.0.0"
            and (not app_ver or ver.strip() != str(app_ver).strip())
        ):
            self._last_installed_version = ver.strip()
            return self._last_installed_version
        return self._last_installed_version or "0.0.0"

    @property
    def latest_version(self) -> str | None:
        """Return latest Antigravity CLI version; suppress bogus 0.0.0->latest when offline."""
        inst = self.installed_version
        if not inst or inst == "0.0.0":
            return inst or "0.0.0"
        cache = self._runtime.github_cache
        return (
            (cache.latest_version if cache else None)
            or self._latest_version
            or inst
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose transparent App-managed metadata without polluting release notes."""
        is_addon = self._runtime.instance_type == INSTANCE_TYPE_ADDON
        return {
            "managed_by_addon": is_addon,
            "updatable_via_ha": True,
            "update_method": "addon_cli" if is_addon else "remote_cli",
        }

    @property
    def release_summary(self) -> str | None:
        """Return a short release summary for the update card (preferring shared cache)."""
        cache = self._runtime.github_cache
        notes = (
            cache.release_notes if cache and cache.release_notes else None
        ) or self._release_notes
        if summary := extract_release_summary(notes):
            return summary
        latest = self.latest_version
        if latest and latest != self.installed_version:
            return f"Antigravity CLI {latest} available"
        return None

    async def _async_refresh_release_metadata(self) -> None:
        """Fetch manifest + GitHub release notes once across all nodes per 24h TTL."""
        lock = self._runtime.github_lock
        async with lock if lock is not None else nullcontext():
            cache = self._runtime.github_cache
            if cache is not None and not cache.should_fetch(
                GITHUB_RELEASE_CACHE_SECONDS
            ):
                if cache.latest_version:
                    self._latest_version = cache.latest_version
                if cache.release_notes:
                    self._release_notes = cache.release_notes
                return

            arch = (
                str((self.coordinator.data or {}).get("arch") or "amd64")
                .strip()
                .lower()
            )
            if arch not in ("amd64", "arm64"):
                arch = "amd64"
            manifest_url = AGY_CLI_MANIFEST_URL_TEMPLATE.format(arch=arch)
            manifest = await self._runtime.client.async_get_latest_cli_version(
                manifest_url
            )
            if not manifest and manifest_url != AGY_CLI_MANIFEST_URL:
                manifest = await self._runtime.client.async_get_latest_cli_version(
                    AGY_CLI_MANIFEST_URL
                )
            ver = manifest.get("version")
            latest_ver = ver.strip() if isinstance(ver, str) and ver.strip() else None
            if latest_ver:
                self._latest_version = latest_ver

            etag = cache.etag if (cache and cache.release_notes) else None
            (
                notes,
                gh_tag,
                new_etag,
                reset_ts,
            ) = await self._runtime.client.async_get_github_release_notes(
                AGY_CLI_GITHUB_RELEASES_API, etag=etag
            )
            if not self._latest_version and gh_tag:
                self._latest_version = gh_tag
            if notes:
                self._release_notes = notes

            if cache is not None:
                if reset_ts is not None:
                    cache.record_rate_limit(reset_ts)
                elif notes is None and etag and new_etag == etag and not reset_ts:
                    cache.record_not_modified()
                elif notes or new_etag or self._latest_version:
                    cache.record_success(
                        latest_version=self._latest_version,
                        release_notes=self._release_notes,
                        etag=new_etag,
                    )
                else:
                    # Failed to fetch release notes; record timestamp only so short retry window applies
                    cache.record_not_modified()
                if self._runtime.save_github_cache_cb:
                    await self._runtime.save_github_cache_cb()

    async def async_update(self) -> None:
        """Refresh installed version and (when 24h TTL elapsed) latest manifest & GitHub notes."""
        await super().async_update()
        await self._async_refresh_release_metadata()

    async def async_release_notes(self) -> str | None:
        """Return pure Markdown release notes from 24h-cached GitHub Releases API."""
        await self._async_refresh_release_metadata()
        cache = self._runtime.github_cache
        if cache and cache.release_notes:
            return cache.release_notes
        if self._release_notes:
            return self._release_notes
        inst = self.installed_version or "unknown"
        lat = self.latest_version or "unknown"
        return f"### Antigravity CLI `{inst}` → `{lat}`\n\nSee [Official Changelog]({AGY_CLI_RELEASE_URL})."

    async def async_install(
        self, version: str | None, backup: bool, **kwargs: Any
    ) -> None:
        """Install/update Antigravity CLI on the target node with live HA progress & verification."""
        old_ver = self.installed_version
        target_ver = version or self.latest_version
        self._attr_in_progress = True
        if getattr(self, "hass", None) is not None:
            self.async_write_ha_state()
        try:
            resp = await self._runtime.client.async_update_cli()
            reported_ver = str(
                (resp or {}).get("cli_version") or (resp or {}).get("version") or ""
            ).strip()
            await self._runtime.health_coordinator.async_refresh()
            new_ver = self.installed_version
            if target_ver and new_ver == old_ver and new_ver != target_ver:
                for _ in range(5):
                    if reported_ver and reported_ver == target_ver:
                        break
                    await asyncio.sleep(2)
                    await self._runtime.health_coordinator.async_refresh()
                    new_ver = self.installed_version
                    if new_ver != old_ver or new_ver == target_ver:
                        break
            if reported_ver and reported_ver != old_ver and new_ver == old_ver:
                self._last_installed_version = reported_ver
                if isinstance(self.coordinator.data, dict):
                    self.coordinator.data["cli_version"] = reported_ver
                    self.coordinator.data["version"] = reported_ver
                new_ver = reported_ver
            if target_ver and new_ver == old_ver and new_ver != target_ver:
                raise HomeAssistantError(
                    f"Antigravity CLI update finished, but installed version is still {new_ver or 'unknown'} "
                    f"(expected {target_ver})."
                )
        finally:
            self._attr_in_progress = False
            if getattr(self, "hass", None) is not None:
                self.async_write_ha_state()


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
        if getattr(self, "hass", None) is not None:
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
        return self._latest_version or self.installed_version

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
        """Refresh installed version and (when TTL elapsed) upstream latest version."""
        await super().async_update()
        await self._async_refresh_latest_version()

    async def async_install(
        self, version: str | None, backup: bool, **kwargs: Any
    ) -> None:
        """Trigger remote Antigravity Headless OTA/bundle update on non-addon nodes."""
        from homeassistant.exceptions import HomeAssistantError

        self._attr_in_progress = True
        self._attr_update_percentage = 10
        if getattr(self, "hass", None) is not None:
            self.async_write_ha_state()
        try:
            res = await self._runtime.client.async_update_headless()
            new_ver = str(
                (res or {}).get("installed_version") or (res or {}).get("version") or ""
            ).strip()
            if new_ver:
                self._last_installed_version = new_ver
                if isinstance(self.coordinator.data, dict):
                    self.coordinator.data["version"] = new_ver
            self._attr_update_percentage = 100
            if hasattr(self._runtime.health_coordinator, "async_request_refresh"):
                await self._runtime.health_coordinator.async_request_refresh()
        except Exception as err:
            raise HomeAssistantError(f"Headless update failed: {err}") from err
        finally:
            self._attr_in_progress = False
            self._attr_update_percentage = None
            if getattr(self, "hass", None) is not None:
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
