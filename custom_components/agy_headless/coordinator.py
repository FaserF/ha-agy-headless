"""Dual-tier DataUpdateCoordinators with ToS-safe caching and cooldowns."""

from __future__ import annotations

import logging
import random
import time
from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .cache import QuotaCache
from .client import AgyHeadlessClient
from .const import (
    CACHE_STORAGE_KEY,
    CACHE_STORAGE_VERSION,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
    DOMAIN,
    MIN_HEALTH_SCAN_INTERVAL,
    MIN_QUOTA_SCAN_INTERVAL,
    MIN_REFRESH_COOLDOWN,
)
from .exceptions import AgyHeadlessError, CooldownActiveError, RateLimitedError

_LOGGER = logging.getLogger(__name__)


class AgyHealthCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Polls local add-on/container health (0 external Google API calls)."""

    def __init__(
        self,
        hass: HomeAssistant,
        client: AgyHeadlessClient,
        scan_interval: int = DEFAULT_HEALTH_SCAN_INTERVAL,
    ) -> None:
        interval = max(MIN_HEALTH_SCAN_INTERVAL, int(scan_interval))
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_health",
            update_interval=timedelta(seconds=interval),
        )
        self.client = client

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            return await self.client.async_get_health()
        except AgyHeadlessError as err:
            raise UpdateFailed(str(err)) from err


class AgyQuotaCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Polls quota/account/ToS status conservatively with persistent + negative caching."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry_id: str,
        client: AgyHeadlessClient,
        scan_interval: int = DEFAULT_QUOTA_SCAN_INTERVAL,
        refresh_cooldown: int = DEFAULT_REFRESH_COOLDOWN,
        negative_cache_seconds: int = DEFAULT_NEGATIVE_CACHE_SECONDS,
        jitter_seconds: int = DEFAULT_JITTER_SECONDS,
        enabled: bool = True,
    ) -> None:
        self.quota_interval = max(MIN_QUOTA_SCAN_INTERVAL, int(scan_interval))
        self.refresh_cooldown = max(MIN_REFRESH_COOLDOWN, int(refresh_cooldown))
        self.negative_cache_seconds = max(300, int(negative_cache_seconds))
        self.jitter_seconds = max(0, int(jitter_seconds))
        self.enabled = enabled
        self.client = client
        self._entry_id = entry_id
        self._last_manual_refresh: float = 0.0
        self._store: Store[dict[str, Any]] = Store(hass, CACHE_STORAGE_VERSION, f"{CACHE_STORAGE_KEY}_{entry_id}")
        self._cache = QuotaCache()
        self._last_tos_healthy: bool | None = None
        self._last_exhausted: bool | None = None
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_quota",
            update_interval=timedelta(
                seconds=self.quota_interval + (random.randint(0, self.jitter_seconds) if self.jitter_seconds else 0)
            ),
        )

    async def async_load_cache(self) -> None:
        """Load persisted cache from HA storage."""
        stored = await self._store.async_load()
        if isinstance(stored, dict):
            self._cache = QuotaCache(stored)

    async def _async_save_cache(self) -> None:
        await self._store.async_save(self._cache.export())

    async def async_manual_refresh(self, bypass_cache: bool = True) -> None:
        """Trigger manual refresh only if cooldown has elapsed."""
        now = time.time()
        remaining = int(self.refresh_cooldown - (now - self._last_manual_refresh))
        if self._last_manual_refresh and remaining > 0:
            raise CooldownActiveError(f"Manual refresh cooldown active ({remaining}s remaining)")
        self._last_manual_refresh = now
        if bypass_cache:
            self._cache = QuotaCache()
        await self.async_refresh()

    async def async_force_refresh(self) -> None:
        """Bypass TTL cache for an explicit service refresh."""
        self._cache = QuotaCache()
        await self.async_refresh()

    def _emit_transition_events(self, data: dict[str, Any]) -> None:
        """Fire HA bus events on ToS or quota state transitions for Telegram automations."""
        tos_ok = bool(data.get("tos_healthy", True))
        exhausted = bool(data.get("quota_exhausted", False))
        if self._last_tos_healthy is not False and not tos_ok:
            self.hass.bus.async_fire(f"{DOMAIN}_tos_alert", {"entry_id": self._entry_id, **data})
        if self._last_exhausted is not True and exhausted:
            self.hass.bus.async_fire(f"{DOMAIN}_quota_exhausted", {"entry_id": self._entry_id, **data})
        self._last_tos_healthy = tos_ok
        self._last_exhausted = exhausted

    async def _async_update_data(self) -> dict[str, Any]:
        if not self.enabled:
            return {"tos_status": "disabled", "tos_healthy": True, "backoff_state": "disabled"}
        cached = self._cache.get_valid("quota", self.quota_interval)
        if cached is not None:
            return cached
        try:
            data = await self.client.async_get_quota()
            data["last_probe"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            self._emit_transition_events(data)
            self._cache.set_success("quota", data)
            await self._async_save_cache()
            return data
        except RateLimitedError as err:
            payload = {
                "tos_status": "rate_limited",
                "tos_healthy": False,
                "quota_exhausted": True,
                "backoff_state": "paused",
                "reason": str(err),
            }
            self._emit_transition_events(payload)
            self._cache.set_negative("quota", payload, self.negative_cache_seconds)
            await self._async_save_cache()
            return payload
        except AgyHeadlessError as err:
            payload = {"tos_status": "error", "tos_healthy": True, "backoff_state": "backoff", "reason": str(err)}
            self._cache.set_negative("quota", payload, min(self.negative_cache_seconds, 900))
            await self._async_save_cache()
            raise UpdateFailed(str(err)) from err
