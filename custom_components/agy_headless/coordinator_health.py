"""Health poll DataUpdateCoordinator for Antigravity Headless."""

from __future__ import annotations

import logging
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
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DOMAIN,
    MIN_HEALTH_SCAN_INTERVAL,
)
from .exceptions import AgyHeadlessError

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
        self._last_diagnosis_id: str | None = None
        self._last_task_summary: str | None = None
        self._last_routine_triggered_at: str | None = None
        self._last_switch_event_id: str | None = None
        self._last_reauth_event_id: str | None = None

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            data = await self.client.async_get_health()
        except AgyHeadlessError as err:
            err_str = str(err).lower()
            if any(
                k in err_str
                for k in ("connection", "timeout", "unreachable", "refused")
            ):
                raise UpdateFailedUnreachable(str(err)) from err
            raise UpdateFailed(str(err)) from err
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
                self.hass.bus.async_fire(f"{DOMAIN}_account_switched", dict(sw))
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
