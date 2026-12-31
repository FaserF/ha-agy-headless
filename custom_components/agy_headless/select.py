"""Select platform for picking an Antigravity account per node."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyQuotaCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up account selector from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([AgyAccountSelectEntity(runtime, entry.entry_id)])


class AgyAccountSelectEntity(CoordinatorEntity[AgyQuotaCoordinator], SelectEntity):
    """Select entity to switch a node to a specific configured account."""

    _attr_has_entity_name = True
    _attr_name = "Account"
    _attr_icon = "mdi:account-cog"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        super().__init__(runtime.quota_coordinator)
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_account_select"
        self._attr_device_info = runtime.device_info

    @property
    def options(self) -> list[str]:
        """Return configured non-banned accounts."""
        data = self.coordinator.data or {}
        raw_accounts = data.get("accounts")
        opts = (
            [str(a) for a in raw_accounts if a]
            if isinstance(raw_accounts, list)
            else []
        )
        active = data.get("active_account")
        if active and str(active) not in opts:
            opts.insert(0, str(active))
        return opts or ["Not signed in"]

    @property
    def current_option(self) -> str | None:
        """Return currently active account."""
        val = (self.coordinator.data or {}).get("active_account")
        return str(val) if val else "Not signed in"

    async def async_select_option(self, option: str) -> None:
        """Switch node to the selected account."""
        if option == "Not signed in":
            return
        cur_data = dict(self.coordinator.data or {})
        prev_acc = str(cur_data.get("active_account") or "").strip()
        pool = getattr(self.coordinator, "_account_pool", None)
        eid = getattr(self.coordinator, "_entry_id", "") or ""
        if pool is not None and hasattr(pool, "claim_account") and eid:
            pool.claim_account(option, eid, ttl=300.0)
        try:
            try:
                res = await self._runtime.client.async_switch_account(
                    option, reason="manual_select"
                )
            except TypeError:
                res = await self._runtime.client.async_switch_account(option)
        except Exception:
            if pool is not None and hasattr(pool, "release_claim") and eid:
                pool.release_claim(eid)
            raise
        switched_to = str((res or {}).get("active_account") or option).strip() or option
        cur_data["active_account"] = switched_to
        cur_data["quota_exhausted"] = False
        cur_data["tos_status"] = "ok"
        cur_data["tos_healthy"] = True
        self.coordinator.update_cached_active_account(switched_to, cur_data)
        self.coordinator.emit_account_switched(
            prev_acc, switched_to, "manual_select", cur_data
        )
        self.coordinator.async_set_updated_data(cur_data)
