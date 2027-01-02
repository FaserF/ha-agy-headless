"""The Antigravity Headless integration."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any
from urllib.parse import quote

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_NAME
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.storage import Store

from .a2a_view import async_register_a2a_views
from .cache import AccountPoolCache, GitHubReleaseCache
from .client import AgyHeadlessClient
from .const import (
    CONF_ADDON_SLUG,
    CONF_ALLOW_FREE_ACCOUNTS,
    CONF_API_TOKEN,
    CONF_AUTO_RESUME,
    CONF_AUTO_RESUME_COMPACT,
    CONF_AUTO_RESUME_COMPACT_KB,
    CONF_AUTO_SWITCH,
    CONF_ENABLE_QUOTA_PROBE,
    CONF_FALLBACK_PROVIDER,
    CONF_FREE_TIER_SCAN_INTERVAL,
    CONF_HEALTH_SCAN_INTERVAL,
    CONF_INSTANCE_TYPE,
    CONF_JITTER_SECONDS,
    CONF_MCPHUB_API_KEY,
    CONF_NEGATIVE_CACHE_SECONDS,
    CONF_QUOTA_SCAN_INTERVAL,
    CONF_REFRESH_COOLDOWN,
    CONF_STATUS_URL,
    CONF_TOS_RECHECK_ENABLED,
    DEFAULT_ADDON_NAME,
    DEFAULT_ADDON_SLUG,
    DEFAULT_AUTO_RESUME_COMPACT,
    DEFAULT_AUTO_RESUME_COMPACT_KB,
    DEFAULT_FALLBACK_PROVIDER,
    DEFAULT_FREE_TIER_SCAN_INTERVAL,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
    DEFAULT_TOS_RECHECK_ENABLED,
    DOMAIN,
    GITHUB_STORAGE_KEY,
    GITHUB_STORAGE_VERSION,
    INSTANCE_TYPE_ADDON,
    LEGACY_CONF_MCPHUB_API_KEY,
    PLATFORMS,
    POOL_STORAGE_KEY,
    POOL_STORAGE_VERSION,
)
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator
from .frontend.panel import async_setup_panel
from .ha_sentinel_discovery import async_register_with_ha_sentinel
from .mcp_server import async_setup_mcp_server
from .pii_migration import async_sanitize_entry_and_registry
from .services import async_register_services
from .supervisor import async_ensure_supervisor, async_unload_supervisor
from .ws_api import async_register_ws_api
from .ws_node import async_load_node_store, async_register_node_views


@dataclass
class AgyHeadlessRuntimeData:
    """Runtime data stored per config entry."""

    client: AgyHeadlessClient
    health_coordinator: AgyHealthCoordinator
    quota_coordinator: AgyQuotaCoordinator
    device_info: DeviceInfo
    instance_type: str = INSTANCE_TYPE_ADDON
    github_cache: GitHubReleaseCache | None = None
    save_github_cache_cb: Callable[[], Awaitable[None]] | None = None
    github_lock: asyncio.Lock | None = None


def _build_visit_url(active_account: str | None) -> str:
    """Build Antigravity remote web URL pre-selecting the active Google account via AccountChooser."""
    if active_account and str(active_account).strip():
        return (
            "https://accounts.google.com/AccountChooser?continue="
            + quote("https://antigravity.google.com", safe="")
            + "&Email="
            + quote(str(active_account).strip(), safe="")
        )
    return "https://antigravity.google.com/"


def _resolve_device_model(instance_type: str, runtime: str | None) -> str:
    """Return dynamic human-friendly DeviceInfo model string."""
    rt = str(runtime or "").strip().lower()
    if instance_type == INSTANCE_TYPE_ADDON or rt == "ha-addon":
        return "Antigravity CLI (Home Assistant App)"
    if rt == "standalone-docker":
        return "Antigravity CLI (Docker)"
    return "Antigravity CLI (Remote)"


async def _async_get_account_pool(
    hass: HomeAssistant,
) -> tuple[AccountPoolCache, Store[dict[str, Any]]]:
    domain_data = hass.data.setdefault(DOMAIN, {})
    init_lock: asyncio.Lock = domain_data.setdefault(
        "_account_pool_init_lock", asyncio.Lock()
    )
    async with init_lock:
        if "_account_pool" not in domain_data:
            store: Store[dict[str, Any]] = Store(
                hass, POOL_STORAGE_VERSION, POOL_STORAGE_KEY
            )
            loaded = await store.async_load()
            domain_data["_account_pool"] = AccountPoolCache(
                loaded if isinstance(loaded, dict) else None
            )
            domain_data["_account_pool_store"] = store
    return domain_data["_account_pool"], domain_data["_account_pool_store"]


async def _async_get_github_cache(
    hass: HomeAssistant,
) -> tuple[GitHubReleaseCache, Store[dict[str, Any]], asyncio.Lock]:
    domain_data = hass.data.setdefault(DOMAIN, {})
    init_lock: asyncio.Lock = domain_data.setdefault(
        "_github_release_init_lock", asyncio.Lock()
    )
    async with init_lock:
        if "_github_release_cache" not in domain_data:
            store: Store[dict[str, Any]] = Store(
                hass, GITHUB_STORAGE_VERSION, GITHUB_STORAGE_KEY
            )
            loaded = await store.async_load()
            domain_data["_github_release_cache"] = GitHubReleaseCache(
                loaded if isinstance(loaded, dict) else None
            )
            domain_data["_github_release_store"] = store
        if "_github_release_lock" not in domain_data:
            domain_data["_github_release_lock"] = asyncio.Lock()
    return (
        domain_data["_github_release_cache"],
        domain_data["_github_release_store"],
        domain_data["_github_release_lock"],
    )


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Antigravity Headless from a config entry."""
    await async_sanitize_entry_and_registry(hass, entry, "Antigravity Headless")
    cfg = {**entry.data, **entry.options}
    instance_type = str(cfg.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_ADDON))
    if instance_type == INSTANCE_TYPE_ADDON and entry.title in {
        "Antigravity Headless",
        "antigravity-headless",
    }:
        hass.config_entries.async_update_entry(entry, title=DEFAULT_ADDON_NAME)

    pool, pool_store = await _async_get_account_pool(hass)
    github_cache, github_store, github_lock = await _async_get_github_cache(hass)

    async def _save_pool() -> None:
        await pool_store.async_save(pool.export())

    async def _save_github_cache() -> None:
        await github_store.async_save(github_cache.export())

    client = AgyHeadlessClient(
        session=async_get_clientsession(hass),
        instance_type=instance_type,
        addon_slug=cfg.get(CONF_ADDON_SLUG, DEFAULT_ADDON_SLUG),
        status_url=cfg.get(CONF_STATUS_URL, ""),
        api_token=cfg.get(CONF_API_TOKEN, ""),
        fallback_provider=cfg.get(CONF_FALLBACK_PROVIDER, DEFAULT_FALLBACK_PROVIDER),
        hass=hass,
    )
    health_coord = AgyHealthCoordinator(
        hass,
        client,
        scan_interval=cfg.get(CONF_HEALTH_SCAN_INTERVAL, DEFAULT_HEALTH_SCAN_INTERVAL),
        entry_id=entry.entry_id,
    )
    quota_coord = AgyQuotaCoordinator(
        hass,
        entry_id=entry.entry_id,
        client=client,
        node_name=cfg.get(CONF_NAME, entry.title),
        scan_interval=cfg.get(CONF_QUOTA_SCAN_INTERVAL, DEFAULT_QUOTA_SCAN_INTERVAL),
        refresh_cooldown=cfg.get(CONF_REFRESH_COOLDOWN, DEFAULT_REFRESH_COOLDOWN),
        negative_cache_seconds=cfg.get(
            CONF_NEGATIVE_CACHE_SECONDS, DEFAULT_NEGATIVE_CACHE_SECONDS
        ),
        jitter_seconds=cfg.get(CONF_JITTER_SECONDS, DEFAULT_JITTER_SECONDS),
        enabled=cfg.get(CONF_ENABLE_QUOTA_PROBE, True),
        account_pool=pool,
        save_pool_cb=_save_pool,
        auto_switch=cfg.get(CONF_AUTO_SWITCH),
        auto_resume=cfg.get(CONF_AUTO_RESUME),
        allow_free_accounts=bool(cfg.get(CONF_ALLOW_FREE_ACCOUNTS, False)),
        auto_resume_compact=bool(
            cfg.get(CONF_AUTO_RESUME_COMPACT, DEFAULT_AUTO_RESUME_COMPACT)
        ),
        auto_resume_compact_kb=int(
            cfg.get(CONF_AUTO_RESUME_COMPACT_KB, DEFAULT_AUTO_RESUME_COMPACT_KB)
        ),
        tos_recheck_enabled=bool(
            cfg.get(CONF_TOS_RECHECK_ENABLED, DEFAULT_TOS_RECHECK_ENABLED)
        ),
        free_tier_scan_interval=int(
            cfg.get(CONF_FREE_TIER_SCAN_INTERVAL, DEFAULT_FREE_TIER_SCAN_INTERVAL)
        ),
    )
    await quota_coord.async_load_cache()

    async def _bounded_first_refresh(coord: Any, label: str) -> None:
        logger = logging.getLogger(__name__)
        try:
            await asyncio.wait_for(
                coord.async_config_entry_first_refresh(), timeout=3.0
            )
        except TimeoutError:
            logger.info(
                "AGY %s initial refresh exceeded 3.0s budget; continuing in background",
                label,
            )
            entry.async_create_background_task(
                hass,
                coord.async_refresh(),
                f"{DOMAIN}_{label}_deferred_{entry.entry_id}",
            )
        except Exception as err:  # noqa: BLE001
            logger.debug("AGY %s initial refresh deferred (%s)", label, err)
            entry.async_create_background_task(
                hass,
                coord.async_refresh(),  # type: ignore[attr-defined]
                f"{DOMAIN}_{label}_deferred_{entry.entry_id}",
            )

    await asyncio.gather(
        _bounded_first_refresh(health_coord, "health"),
        _bounded_first_refresh(quota_coord, "quota"),
    )

    health_data = health_coord.data or {}
    visit_url = _build_visit_url((quota_coord.data or {}).get("active_account"))
    mac = health_data.get("mac_address") or (quota_coord.data or {}).get("mac_address")
    connections = (
        {(dr.CONNECTION_NETWORK_MAC, dr.format_mac(str(mac)))} if mac else set()
    )
    device_name = (
        DEFAULT_ADDON_NAME
        if instance_type == INSTANCE_TYPE_ADDON
        else cfg.get(CONF_NAME, entry.title)
    )
    device_info = DeviceInfo(
        identifiers={(DOMAIN, entry.entry_id)},
        connections=connections,
        name=device_name,
        manufacturer="Google",
        model=_resolve_device_model(instance_type, health_data.get("runtime")),
        sw_version=health_data.get("version"),
        configuration_url=visit_url,
    )

    def _sync_visit_url() -> None:
        new_url = _build_visit_url((quota_coord.data or {}).get("active_account"))
        dev_reg = dr.async_get(hass)
        if hasattr(dev_reg, "async_get_device_by_identifier"):
            dev = dev_reg.async_get_device_by_identifier(
                (DOMAIN, entry.entry_id), entry.entry_id
            )
        else:
            dev = dev_reg.async_get_device(identifiers={(DOMAIN, entry.entry_id)})
        if dev and dev.configuration_url != new_url:
            dev_reg.async_update_device(dev.id, configuration_url=new_url)

    def _on_health_update() -> None:
        h_data = health_coord.data or {}
        if h_data.get("quota_exhausted") or h_data.get("tos_status") == "rate_limited":
            entry.async_create_background_task(
                hass,
                quota_coord.async_notify_local_exhaustion(h_data),
                f"{DOMAIN}_notify_exhaustion",
            )

    entry.async_on_unload(quota_coord.async_add_listener(_sync_visit_url))
    entry.async_on_unload(health_coord.async_add_listener(_on_health_update))
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = AgyHeadlessRuntimeData(
        client=client,
        health_coordinator=health_coord,
        quota_coordinator=quota_coord,
        device_info=device_info,
        instance_type=instance_type,
        github_cache=github_cache,
        save_github_cache_cb=_save_github_cache,
        github_lock=github_lock,
    )
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    await async_register_services(hass)
    async_register_ws_api(hass)
    await async_load_node_store(hass)
    async_register_node_views(hass)
    async_register_a2a_views(hass)
    async_setup_mcp_server(hass)
    await async_ensure_supervisor(hass)
    if hasattr(hass, "http"):
        entry.async_on_unload(await async_setup_panel(hass, entry_id=entry.entry_id))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    if {**entry.data, **entry.options}.get("auto_sync_integrations", True):
        entry.async_create_background_task(
            hass,
            hass.services.async_call(DOMAIN, "sync_integrations", {}),
            f"{DOMAIN}_sync_integrations",
        )
    entry.async_create_background_task(
        hass,
        async_register_with_ha_sentinel(hass, entry),
        f"{entry.domain}_ha_sentinel_discovery",
    )
    return True


async def async_migrate_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    """Migrate old config entries to the latest schema version."""
    if config_entry.version < 2:
        new_data = dict(config_entry.data)
        new_options = dict(config_entry.options)
        for mapping in (new_data, new_options):
            if LEGACY_CONF_MCPHUB_API_KEY in mapping:
                legacy_val = mapping.pop(LEGACY_CONF_MCPHUB_API_KEY)
                if legacy_val and not str(
                    mapping.get(CONF_MCPHUB_API_KEY) or ""
                ).strip():
                    mapping[CONF_MCPHUB_API_KEY] = legacy_val
        hass.config_entries.async_update_entry(
            config_entry, data=new_data, options=new_options, version=2
        )
        logging.getLogger(__name__).info(
            "Migrated config entry %s from version %s to 2",
            config_entry.entry_id,
            config_entry.version,
        )
    return True


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload entry and reschedule quota-reset watcher when options change."""
    from .quota_reset_watcher import async_setup_quota_reset_watcher
    from .services import _iter_runtimes

    await hass.config_entries.async_reload(entry.entry_id)
    async_setup_quota_reset_watcher(hass, _iter_runtimes, reschedule=True)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        domain_data = hass.data.get(DOMAIN, {})
        domain_data.pop(entry.entry_id, None)
        domain_data.pop(f"_image_entity_{entry.entry_id}", None)
        remaining = [
            k
            for k, v in domain_data.items()
            if not str(k).startswith("_") and hasattr(v, "client")
        ]
        if not remaining:
            from .quota_reset_watcher import async_unload_quota_reset_watcher

            async_unload_quota_reset_watcher(hass)
        await async_unload_supervisor(hass)
    return unload_ok
