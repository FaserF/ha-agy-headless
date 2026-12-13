"""The Antigravity Headless integration."""

from __future__ import annotations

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

from .cache import AccountPoolCache
from .client import AgyHeadlessClient
from .const import (
    CONF_ADDON_SLUG,
    CONF_ALLOW_FREE_ACCOUNTS,
    CONF_API_TOKEN,
    CONF_AUTO_SWITCH,
    CONF_ENABLE_QUOTA_PROBE,
    CONF_FALLBACK_PROVIDER,
    CONF_HEALTH_SCAN_INTERVAL,
    CONF_INSTANCE_TYPE,
    CONF_JITTER_SECONDS,
    CONF_NEGATIVE_CACHE_SECONDS,
    CONF_QUOTA_SCAN_INTERVAL,
    CONF_REFRESH_COOLDOWN,
    CONF_STATUS_URL,
    DEFAULT_ADDON_SLUG,
    DEFAULT_FALLBACK_PROVIDER,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
    PLATFORMS,
    POOL_STORAGE_KEY,
    POOL_STORAGE_VERSION,
)
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator
from .services import async_register_services


@dataclass
class AgyHeadlessRuntimeData:
    """Runtime data stored per config entry."""

    client: AgyHeadlessClient
    health_coordinator: AgyHealthCoordinator
    quota_coordinator: AgyQuotaCoordinator
    device_info: DeviceInfo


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


async def _async_get_account_pool(hass: HomeAssistant) -> tuple[AccountPoolCache, Store[dict[str, Any]]]:
    domain_data = hass.data.setdefault(DOMAIN, {})
    if "_account_pool" not in domain_data:
        store: Store[dict[str, Any]] = Store(hass, POOL_STORAGE_VERSION, POOL_STORAGE_KEY)
        loaded = await store.async_load()
        domain_data["_account_pool"] = AccountPoolCache(loaded if isinstance(loaded, dict) else None)
        domain_data["_account_pool_store"] = store
    return domain_data["_account_pool"], domain_data["_account_pool_store"]


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Antigravity Headless from a config entry."""
    cfg = {**entry.data, **entry.options}
    pool, pool_store = await _async_get_account_pool(hass)

    async def _save_pool() -> None:
        await pool_store.async_save(pool.export())

    client = AgyHeadlessClient(
        session=async_get_clientsession(hass),
        instance_type=cfg.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_ADDON),
        addon_slug=cfg.get(CONF_ADDON_SLUG, DEFAULT_ADDON_SLUG),
        status_url=cfg.get(CONF_STATUS_URL, ""),
        api_token=cfg.get(CONF_API_TOKEN, ""),
        fallback_provider=cfg.get(CONF_FALLBACK_PROVIDER, DEFAULT_FALLBACK_PROVIDER),
    )
    health_coord = AgyHealthCoordinator(
        hass,
        client,
        scan_interval=cfg.get(CONF_HEALTH_SCAN_INTERVAL, DEFAULT_HEALTH_SCAN_INTERVAL),
    )
    quota_coord = AgyQuotaCoordinator(
        hass,
        entry_id=entry.entry_id,
        client=client,
        node_name=cfg.get(CONF_NAME, entry.title),
        scan_interval=cfg.get(CONF_QUOTA_SCAN_INTERVAL, DEFAULT_QUOTA_SCAN_INTERVAL),
        refresh_cooldown=cfg.get(CONF_REFRESH_COOLDOWN, DEFAULT_REFRESH_COOLDOWN),
        negative_cache_seconds=cfg.get(CONF_NEGATIVE_CACHE_SECONDS, DEFAULT_NEGATIVE_CACHE_SECONDS),
        jitter_seconds=cfg.get(CONF_JITTER_SECONDS, DEFAULT_JITTER_SECONDS),
        enabled=cfg.get(CONF_ENABLE_QUOTA_PROBE, True),
        account_pool=pool,
        save_pool_cb=_save_pool,
        auto_switch=cfg.get(CONF_AUTO_SWITCH),
        allow_free_accounts=bool(cfg.get(CONF_ALLOW_FREE_ACCOUNTS, False)),
    )
    await quota_coord.async_load_cache()
    await health_coord.async_config_entry_first_refresh()
    await quota_coord.async_config_entry_first_refresh()

    visit_url = _build_visit_url((quota_coord.data or {}).get("active_account"))
    mac = (health_coord.data or {}).get("mac_address") or (quota_coord.data or {}).get("mac_address")
    connections = {(dr.CONNECTION_NETWORK_MAC, dr.format_mac(str(mac)))} if mac else set()
    device_info = DeviceInfo(
        identifiers={(DOMAIN, entry.entry_id)},
        connections=connections,
        name=cfg.get(CONF_NAME, entry.title),
        manufacturer="FaserF / Antigravity Headless",
        model=cfg.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_ADDON),
        configuration_url=visit_url,
    )

    def _sync_visit_url() -> None:
        new_url = _build_visit_url((quota_coord.data or {}).get("active_account"))
        dev_reg = dr.async_get(hass)
        dev = dev_reg.async_get_device(identifiers={(DOMAIN, entry.entry_id)})
        if dev and dev.configuration_url != new_url:
            dev_reg.async_update_device(dev.id, configuration_url=new_url)

    entry.async_on_unload(quota_coord.async_add_listener(_sync_visit_url))
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = AgyHeadlessRuntimeData(
        client=client,
        health_coordinator=health_coord,
        quota_coordinator=quota_coord,
        device_info=device_info,
    )
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    await async_register_services(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload entry when options change."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        hass.data.get(DOMAIN, {}).pop(entry.entry_id, None)
    return unload_ok
