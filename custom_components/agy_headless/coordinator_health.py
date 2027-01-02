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
from .coordinator_events import (
    build_account_switched_payload,
    normalize_account_email,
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
        entry_id: str | None = None,
    ) -> None:
        interval = max(MIN_HEALTH_SCAN_INTERVAL, int(scan_interval))
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_health",
            update_interval=timedelta(seconds=interval),
        )
        self.client = client
        self._entry_id: str | None = entry_id
        self.last_activity_ts: float = time.time()
        self.last_started_ts: float | None = None
        self._last_diagnosis_id: str | None = None
        self._last_task_summary: str | None = None
        self._last_routine_triggered_at: str | None = None
        self._last_switch_event_id: str | None = None
        self._last_resume_failed_event_id: str | None = None
        self._last_reauth_event_id: str | None = None
        self._last_recovery_incident_id: str | None = None
        self._pending_cache_save_qc: Any = None

    def mark_activity(self) -> None:
        """Record recent workload/dispatch activity to defer idle auto-stop."""
        self.last_activity_ts = time.time()

    def mark_started(self) -> None:
        """Record add-on start time to enforce startup grace period."""
        now = time.time()
        self.last_started_ts = now
        self.last_activity_ts = now

    def _resolve_entry_id(self) -> str | None:
        if self._entry_id:
            return self._entry_id
        data_map = getattr(self.hass, "data", None)
        domain_map = data_map.get(DOMAIN, {}) if isinstance(data_map, dict) else {}
        if isinstance(domain_map, dict):
            for eid, rt in domain_map.items():
                if (
                    not str(eid).startswith("_")
                    and getattr(rt, "health_coordinator", None) is self
                ):
                    self._entry_id = str(eid)
                    return self._entry_id
        return None

    def _on_demand_enabled(self) -> bool:
        if getattr(self.client, "_instance_type", None) != INSTANCE_TYPE_ADDON:
            return False
        ce = getattr(self.hass, "config_entries", None)
        if ce is None:
            return DEFAULT_ON_DEMAND_ENABLED
        eid = self._resolve_entry_id()
        if eid:
            entry = ce.async_get_entry(eid)
            if entry is not None:
                merged = {**(entry.data or {}), **(entry.options or {})}
                return bool(merged.get(CONF_ON_DEMAND_ENABLED, DEFAULT_ON_DEMAND_ENABLED))
        return DEFAULT_ON_DEMAND_ENABLED

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            data = await self.client.async_get_health()
        except AgyHeadlessError as err:
            if self._on_demand_enabled():
                try:
                    info = await self.client._hassio_addon_info()
                except AgyHeadlessError as info_err:
                    _LOGGER.debug("On-demand addon info probe failed: %s", info_err)
                    info = {}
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
        if hasattr(self.client, "async_get_fleet_ops_status"):
            try:
                fleet_ops = await self.client.async_get_fleet_ops_status()
            except Exception as err:
                _LOGGER.debug("Fleet ops status fetch skipped: %s", err)
                fleet_ops = {}
            data["fleet_ops"] = fleet_ops if isinstance(fleet_ops, dict) else {}
        self._emit_proactive_events(data)
        pending_qc = self._pending_cache_save_qc
        self._pending_cache_save_qc = None
        if pending_qc is not None and hasattr(pending_qc, "_async_save_cache"):
            try:
                await pending_qc._async_save_cache()
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Failed to save pending quota cache: %s", err)
        return data

    def _emit_proactive_events(self, data: dict[str, Any]) -> None:
        """Emit deduplicated HA bus events for proactive routines, collapsed summaries, and diagnoses."""
        diag = data.get("last_diagnosis")
        diag_id = str(diag.get("diag_id") or "").strip() if isinstance(diag, dict) else ""
        if diag_id and diag_id != self._last_diagnosis_id:
            if self._last_diagnosis_id is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_failure_diagnosed", dict(diag))  # type: ignore[arg-type]
            self._last_diagnosis_id = diag_id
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
        if isinstance(sw, dict) and sw.get("event_id"):
            ev_id = str(sw["event_id"]).strip()
            eid = self._resolve_entry_id()
            rt = (
                self.hass.data.get(DOMAIN, {}).get(eid)
                if eid and isinstance(getattr(self.hass, "data", None), dict)
                else None
            )
            qc = getattr(rt, "quota_coordinator", None)
            prev_ev_id = self._last_switch_event_id or (
                getattr(qc, "_last_switch_event_id", None) if qc is not None else None
            )
            if ev_id and ev_id != prev_ev_id:
                sw_node = str(sw.get("node_id") or "").strip().lower()
                local_nodes = {
                    str(data.get("node") or "").strip().lower(),
                    str(data.get("remote_name") or "").strip().lower(),
                    str(getattr(qc, "_node_name", None) or "").strip().lower(),
                } - {""}
                if sw_node and local_nodes and sw_node not in local_nodes:
                    _LOGGER.debug(
                        "Skipping foreign switch event %s (event node=%s, local=%s)",
                        ev_id,
                        sw_node,
                        sorted(local_nodes),
                    )
                    self._last_switch_event_id = ev_id
                    if qc is not None:
                        qc._last_switch_event_id = ev_id
                        self._pending_cache_save_qc = qc
                else:
                    to_em = str(sw.get("to_email") or sw.get("email") or "").strip()
                    to_l = normalize_account_email(to_em)
                    last_emitted = getattr(qc, "_last_emitted_account", None) if qc is not None else None
                    raw_ts = sw.get("ts")
                    ui_td = getattr(self, "update_interval", None)
                    ui_sec = float(ui_td.total_seconds()) if ui_td is not None else 600.0
                    recent_window = max(900.0, ui_sec * 2.0)
                    is_recent = (
                        isinstance(raw_ts, (int, float))
                        and not isinstance(raw_ts, bool)
                        and (time.time() - float(raw_ts)) <= recent_window
                    )
                    if (
                        to_l
                        and to_l != last_emitted
                        and (prev_ev_id is not None or last_emitted is not None or is_recent)
                    ):
                        qdata = (getattr(qc, "data", None) or {}) if qc is not None else {}
                        merged_data = {**qdata, **sw} if isinstance(qdata, dict) else dict(sw)
                        node_label = str(getattr(qc, "_node_name", None) or data.get("remote_name") or eid or "")
                        payload = build_account_switched_payload(
                            self.hass,
                            entry_id=str(eid or ""),
                            node_name=node_label,
                            from_email=str(sw.get("from_email") or ""),
                            to_email=to_em,
                            reason=str(sw.get("reason") or "node_auto_switch"),
                            data=merged_data,
                            account_pool=getattr(qc, "_account_pool", None) if qc is not None else None,
                            event_id=ev_id,
                        )
                        _LOGGER.info(
                            "Emitting %s_account_switched from health (%s, ev=%s): %s -> %s",
                            DOMAIN, node_label, ev_id, payload.get("from_email"), to_em,
                        )
                        self.hass.bus.async_fire(f"{DOMAIN}_account_switched", payload)
                        if qc is not None:
                            qc._last_emitted_account = to_l
                    else:
                        _LOGGER.debug(
                            "Skipping health switch event %s (to=%s, last_emitted=%s, prev_ev=%s, recent=%s)",
                            ev_id, to_l, last_emitted, prev_ev_id, is_recent,
                        )
                    self._last_switch_event_id = ev_id
                    if qc is not None:
                        qc._last_switch_event_id = ev_id
                        self._pending_cache_save_qc = qc
                    failed_ids = list(sw.get("failed_session_ids") or [])
                    if (
                        failed_ids
                        and ev_id != getattr(self, "_last_resume_failed_event_id", None)
                        and (prev_ev_id is not None or last_emitted is not None or is_recent)
                    ):
                        self.hass.bus.async_fire(
                            f"{DOMAIN}_resume_failed",
                            {
                                "entry_id": str(eid or ""),
                                "node_name": str(getattr(qc, "_node_name", None) or data.get("remote_name") or eid or ""),
                                "from_email": str(sw.get("from_email") or ""),
                                "to_email": to_em,
                                "reason": str(sw.get("reason") or "node_auto_switch"),
                                "failed_session_ids": failed_ids[:10],
                                "failed_sessions": list(sw.get("failed_sessions") or [])[:5],
                                "event_id": ev_id,
                            },
                        )
                        self._last_resume_failed_event_id = ev_id
        auth = data.get("last_auth_issue")
        auth_ev_id = str(auth.get("event_id") or "").strip() if isinstance(auth, dict) else ""
        if auth_ev_id and auth_ev_id != self._last_reauth_event_id:
            if self._last_reauth_event_id is not None:
                assert isinstance(auth, dict)
                a_status = str(auth.get("status") or "").lower()
                if a_status == "unbanned":
                    self.hass.bus.async_fire(f"{DOMAIN}_account_reactivated", dict(auth))
                elif "tos" in a_status or a_status in {"verification_required", "validation_required", "account_ineligible", "http_403"}:
                    self.hass.bus.async_fire(f"{DOMAIN}_tos_alert", dict(auth))
                else:
                    self.hass.bus.async_fire(f"{DOMAIN}_reauth_required", dict(auth))
            self._last_reauth_event_id = auth_ev_id
        rec = data.get("recovery_status")
        esc = rec.get("last_recovery_escalation") if isinstance(rec, dict) else None
        esc_inc_id = str(esc.get("incident_id") or "").strip() if isinstance(esc, dict) else ""
        if esc_inc_id and esc_inc_id != self._last_recovery_incident_id:
            if self._last_recovery_incident_id is not None:
                assert isinstance(esc, dict)
                self.hass.bus.async_fire(f"{DOMAIN}_recovery_escalation", dict(esc))
            self._last_recovery_incident_id = esc_inc_id
