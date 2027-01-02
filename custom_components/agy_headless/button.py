"""Button platform for Antigravity Headless."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyQuotaCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up buttons from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [
            AgyRefreshButton(runtime, entry.entry_id),
            AgyRestartButton(runtime, entry.entry_id),
            AgySwitchAccountButton(runtime, entry.entry_id),
            AgyResumeTaskButton(runtime, entry.entry_id),
            AgySyncProvidersButton(runtime, entry.entry_id),
            AgyFleetGitHubSyncButton(runtime, entry.entry_id),
            AgyRunnerReconcileButton(runtime, entry.entry_id),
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


class AgySwitchAccountButton(CoordinatorEntity[AgyQuotaCoordinator], ButtonEntity):
    """Button to switch active Antigravity account when multiple accounts are configured."""

    _attr_has_entity_name = True
    _attr_name = "Switch Account"
    _attr_icon = "mdi:account-switch"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        super().__init__(runtime.quota_coordinator)
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_switch_account"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Switch active account using full peer/claim/priority anti-collision and refresh quota."""
        from .cluster_ops import collect_peer_usage

        data = self.coordinator.data or {}
        accounts = [str(a) for a in (data.get("accounts") or []) if a]
        if len(accounts) <= 1:
            await self._runtime.quota_coordinator.async_force_refresh()
            raise HomeAssistantError(
                "At least two Google accounts are required to switch accounts."
            )
        cur = str(data.get("active_account") or "").strip()
        qc = self._runtime.quota_coordinator
        pool = qc._account_pool
        entry_id = getattr(qc, "_entry_id", "") or ""
        paid_only = not getattr(qc, "_allow_free_accounts", True)
        usage = collect_peer_usage(self.hass, entry_id, pool) if hasattr(self, "hass") and self.hass else {}
        peer_busy = usage.get("peer_busy", set())
        peer_active = usage.get("peer_active", set())
        busy_fam = usage.get("busy_family", set())
        active_fam = usage.get("active_family", set())
        claimed = usage.get("claimed_others", set())
        manual_excl = usage.get("manual_excluded", set())
        node_prio = usage.get("node_priority", "normal")
        cur_fam = pool.family_siblings(cur) if cur and hasattr(pool, "family_siblings") else set()
        base_excl = ({cur} if cur else set()) | manual_excl | claimed
        allowed = set(accounts)
        candidate = (
            pool.best_switch_candidate(
                exclude_emails=base_excl | peer_busy | peer_active | cur_fam | busy_fam | active_fam,
                paid_only=paid_only,
                allowed_emails=allowed,
                node_priority=node_prio,
            )
            or pool.best_switch_candidate(
                exclude_emails=base_excl | peer_busy | cur_fam | busy_fam,
                paid_only=paid_only,
                allowed_emails=allowed,
                node_priority=node_prio,
            )
            or pool.best_switch_candidate(
                exclude_emails=({cur} if cur else set()) | manual_excl,
                paid_only=False,
                allowed_emails=allowed,
                node_priority=node_prio,
            )
        )
        if not candidate:
            from .cache_pool_scoring import is_free_tier, is_token_dead

            pool_snap = pool.export() if hasattr(pool, "export") else {}
            manual_excl_l = {e.lower() for e in manual_excl}
            excl_set_l = {e.lower() for e in (manual_excl | claimed)}

            def _ok_acc(em: str, blocked: set[str]) -> bool:
                info = pool_snap.get(em) or {}
                return (
                    em.lower() != cur.lower()
                    and em.lower() not in blocked
                    and bool(info.get("tos_healthy", True))
                    and bool(info.get("eligible", True))
                    and not bool(info.get("quota_exhausted", False))
                    and not is_token_dead(info)
                    and not (paid_only and is_free_tier(info))
                )

            fallback_pool = [a for a in accounts if _ok_acc(a, excl_set_l)]
            if not fallback_pool:
                fallback_pool = [a for a in accounts if _ok_acc(a, manual_excl_l)]
            if not fallback_pool:
                raise HomeAssistantError("No eligible non-excluded account available")
            candidate = fallback_pool[0]
        if hasattr(pool, "claim_account") and entry_id:
            pool.claim_account(candidate, entry_id, ttl=300.0)
        try:
            try:
                res = await self._runtime.client.async_switch_account(candidate, reason="manual_button")
            except TypeError:
                res = await self._runtime.client.async_switch_account(candidate)
        except Exception:
            if hasattr(pool, "release_claim") and entry_id:
                pool.release_claim(entry_id)
            raise
        if isinstance(res, dict) and res.get("ok") is False:
            if hasattr(pool, "release_claim") and entry_id:
                pool.release_claim(entry_id)
            raise HomeAssistantError(str(res.get("error") or "Account switch failed"))
        actual = str((res or {}).get("active_account") or candidate).strip() or candidate
        if cur and actual.lower() == cur.lower():
            if hasattr(pool, "release_claim") and entry_id:
                pool.release_claim(entry_id)
            raise HomeAssistantError(f"Account switch did not change active account ({cur})")
        qc.emit_account_switched(cur, actual, "manual_button", data)
        await qc.async_force_refresh()


class AgyResumeTaskButton(ButtonEntity):
    """Button to resume the most recent interrupted or unfinished Antigravity task."""

    _attr_has_entity_name = True
    _attr_name = "Resume Interrupted Task"
    _attr_icon = "mdi:play-speed"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_resume_task"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Resume interrupted task on the target node."""
        conv_id = (self._runtime.health_coordinator.data or {}).get(
            "unfinished_task_id"
        )
        res = await self._runtime.client.async_resume_task(conversation_id=conv_id)
        if isinstance(res, dict) and res.get("ok") is False:
            raise HomeAssistantError(str(res.get("error") or "Resume task failed"))
        await self._runtime.health_coordinator.async_refresh()


class AgySyncProvidersButton(ButtonEntity):
    """Button to sync custom model providers and refresh provider health."""

    _attr_has_entity_name = True
    _attr_name = "Sync Providers"
    _attr_icon = "mdi:sync"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_sync_providers"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Trigger provider model sync and probe health."""
        res = await self._runtime.client.async_sync_providers(force=False, restart_acp=True)
        if not res.get("ok"):
            raise HomeAssistantError(
                f"Provider sync failed: {res.get('error') or res.get('reason') or 'unknown error'}"
            )


class AgyFleetGitHubSyncButton(ButtonEntity):
    """Button to trigger Infisical -> GitHub fleet config reconciliation."""

    _attr_has_entity_name = True
    _attr_name = "Sync Fleet GitHub Config"
    _attr_icon = "mdi:github"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_sync_fleet_github_config"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Run fleet GitHub sync and refresh health coordinator."""
        res = await self._runtime.client.async_trigger_fleet_github_sync()
        if not res.get("ok", False):
            raise HomeAssistantError(
                f"Fleet GitHub sync failed: {res.get('errors') or 'unknown error'}"
            )
        await self._runtime.health_coordinator.async_refresh()


class AgyRunnerReconcileButton(ButtonEntity):
    """Button to reconcile queued self-hosted GitHub Actions runners."""

    _attr_has_entity_name = True
    _attr_name = "Reconcile GitHub Runners"
    _attr_icon = "mdi:run-fast"

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_reconcile_github_runners"
        self._attr_device_info = runtime.device_info

    async def async_press(self) -> None:
        """Run runner reconciliation and refresh health coordinator."""
        res = await self._runtime.client.async_trigger_runner_reconcile()
        if not res.get("ok", False):
            raise HomeAssistantError(
                f"Runner reconcile failed: {res.get('error') or 'unknown error'}"
            )
        await self._runtime.health_coordinator.async_refresh()
