"""Health poll DataUpdateCoordinator for Antigravity Headless."""

from __future__ import annotations

import logging
import time
from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

try:
    from homeassistant.helpers.update_coordinator import UpdateFailedUnreachable  # type: ignore[attr-defined]
except ImportError:
    UpdateFailedUnreachable = UpdateFailed  # type: ignore[misc,assignment]

from .client import AgyHeadlessClient
from .const import (
    CONF_ON_DEMAND_ENABLED,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_ON_DEMAND_ENABLED,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
    MIN_HEALTH_SCAN_INTERVAL,
)
from .exceptions import AgyHeadlessError, is_unreachable_error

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
        self._entry_id: str | None = None
        self.last_activity_ts: float = time.time()
        self.last_started_ts: float | None = None
        self._last_diagnosis_id: str | None = None
        self._last_task_summary: str | None = None
        self._last_routine_triggered_at: str | None = None
        self._last_switch_event_id: str | None = None
        self._last_reauth_event_id: str | None = None
        self._last_recovery_incident_id: str | None = None

    def mark_activity(self) -> None:
        """Record recent workload/dispatch activity to defer idle auto-stop."""
        self.last_activity_ts = time.time()

    def mark_started(self) -> None:
        """Record add-on start time to enforce startup grace period."""
        now = time.time()
        self.last_started_ts = now
        self.last_activity_ts = now

    def _on_demand_enabled(self) -> bool:
        if getattr(self.client, "_instance_type", None) != INSTANCE_TYPE_ADDON:
            return False
        ce = getattr(self.hass, "config_entries", None)
        if ce is None:
            return DEFAULT_ON_DEMAND_ENABLED
        if self._entry_id:
            entry = ce.async_get_entry(self._entry_id)
            if entry is not None:
                merged = {**(entry.data or {}), **(entry.options or {})}
                return bool(merged.get(CONF_ON_DEMAND_ENABLED, DEFAULT_ON_DEMAND_ENABLED))
        for eid, rt in (self.hass.data.get(DOMAIN, {}) or {}).items():
            if not str(eid).startswith("_") and getattr(rt, "health_coordinator", None) is self:
                self._entry_id = str(eid)
                entry = ce.async_get_entry(self._entry_id)
                if entry is not None:
                    merged = {**(entry.data or {}), **(entry.options or {})}
                    return bool(merged.get(CONF_ON_DEMAND_ENABLED, DEFAULT_ON_DEMAND_ENABLED))
        return DEFAULT_ON_DEMAND_ENABLED

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            data = await self.client.async_get_health()
        except AgyHeadlessError as err:
            if self._on_demand_enabled():
                info = await self.client._hassio_addon_info()
                if str(info.get("state") or "").lower() == "stopped":
                    self.last_started_ts = None
                    return {
                        "reachable": False,
                        "state": "sleeping_idle",
                        "addon_state": "stopped",
                        "running": False,
                        "agents_running": 0,
                        "on_demand_sleeping": True,
                        "last_activity_ts": self.last_activity_ts,
                    }
            if is_unreachable_error(err):
                raise UpdateFailedUnreachable(str(err)) from err
            raise UpdateFailed(str(err)) from err
        if self.last_started_ts is None:
            self.last_started_ts = time.time()
        if bool(data.get("running")) or int(data.get("agents_running") or 0) > 0:
            self.mark_activity()
        data.setdefault("on_demand_sleeping", False)
        data.setdefault("last_activity_ts", self.last_activity_ts)
        self._emit_proactive_events(data)
        return data

    def _emit_proactive_events(self, data: dict[str, Any]) -> None:
        """Emit deduplicated HA bus events for proactive routines, collapsed summaries, and diagnoses."""
        diag = data.get("last_diagnosis")
        if (
            isinstance(diag, dict)
            and diag.get("diag_id")
            and diag.get("diag_id") != self._last_diagnosis_id
        ):
            if self._last_diagnosis_id is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_failure_diagnosed", dict(diag))
            self._last_diagnosis_id = str(diag["diag_id"])
        summary = data.get("last_task_summary")
        if isinstance(summary, str) and summary and summary != self._last_task_summary:
            if self._last_task_summary is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_task_summary", {"summary": summary})
            self._last_task_summary = summary
        rtn_ts = data.get("last_routine_triggered_at")
        if (
            isinstance(rtn_ts, str)
            and rtn_ts
            and rtn_ts != self._last_routine_triggered_at
        ):
            if self._last_routine_triggered_at is not None:
                self.hass.bus.async_fire(
                    f"{DOMAIN}_routine_triggered", {"triggered_at": rtn_ts}
                )
            self._last_routine_triggered_at = rtn_ts
        sw = data.get("last_account_switch")
        if (
            isinstance(sw, dict)
            and sw.get("event_id")
            and sw.get("event_id") != self._last_switch_event_id
        ):
            if self._last_switch_event_id is not None:
                payload = dict(sw)
                rt = self.hass.data.get(DOMAIN, {}).get(self._entry_id)
                qc = getattr(rt, "quota_coordinator", None)
                if qc is not None:
                    payload.setdefault("node_name", getattr(qc, "_node_name", self._entry_id))
                    pool = getattr(qc, "_account_pool", None)
                    if pool is not None:
                        ps = pool.summary()
                        h_cnt = ps.get("healthy_accounts")
                        payload.setdefault("healthy_accounts", h_cnt)
                        payload.setdefault("total_accounts", ps.get("total_accounts"))
                        payload.setdefault(
                            "is_last_account",
                            int(h_cnt) <= 1 if isinstance(h_cnt, int) else False,
                        )
                        payload.setdefault("next_account_ready", ps.get("next_account_ready"))
                        payload.setdefault(
                            "next_available_account", ps.get("next_available_account")
                        )
                payload.setdefault("resumed_chats_count", 0)
                self.hass.bus.async_fire(f"{DOMAIN}_account_switched", payload)
            self._last_switch_event_id = str(sw["event_id"])
        auth = data.get("last_auth_issue")
        if (
            isinstance(auth, dict)
            and auth.get("event_id")
            and auth.get("event_id") != self._last_reauth_event_id
        ):
            if self._last_reauth_event_id is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_reauth_required", dict(auth))
            self._last_reauth_event_id = str(auth["event_id"])
        rec = data.get("recovery_status")
        esc = rec.get("last_recovery_escalation") if isinstance(rec, dict) else None
        if (
            isinstance(esc, dict)
            and esc.get("incident_id")
            and esc.get("incident_id") != self._last_recovery_incident_id
        ):
            if self._last_recovery_incident_id is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_recovery_escalation", dict(esc))
            self._last_recovery_incident_id = str(esc["incident_id"])
