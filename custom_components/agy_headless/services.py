"""Service handlers for Antigravity Headless."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)

SERVICE_REFRESH_QUOTA = "refresh_quota"
SERVICE_RESTART_INSTANCE = "restart_instance"
SERVICE_HANDOFF_TO_PASEO = "handoff_to_paseo"
SERVICE_RESUME_TASK = "resume_task"
SERVICE_LIST_SERVERS = "list_servers"

EVENT_TOS_ALERT = f"{DOMAIN}_tos_alert"
EVENT_QUOTA_EXHAUSTED = f"{DOMAIN}_quota_exhausted"
EVENT_ACCOUNT_SWITCHED = f"{DOMAIN}_account_switched"
EVENT_ACCOUNT_REACTIVATED = f"{DOMAIN}_account_reactivated"
EVENT_HANDOFF_TRIGGERED = f"{DOMAIN}_handoff_triggered"
EVENT_UNFINISHED_TASK = f"{DOMAIN}_unfinished_task"
EVENT_TASK_RESUMED = f"{DOMAIN}_task_resumed"


def _iter_runtimes(hass: HomeAssistant, entry_id: str | None) -> list[tuple[str, AgyHeadlessRuntimeData]]:
    entries: dict[str, Any] = hass.data.get(DOMAIN, {})
    if entry_id:
        rt = entries.get(entry_id)
        if rt is not None and not entry_id.startswith("_") and hasattr(rt, "health_coordinator"):
            return [(entry_id, cast("AgyHeadlessRuntimeData", rt))]
        return []
    return [
        (eid, cast("AgyHeadlessRuntimeData", rt))
        for eid, rt in entries.items()
        if not eid.startswith("_") and hasattr(rt, "health_coordinator")
    ]


async def async_register_services(hass: HomeAssistant) -> None:
    """Register agy_headless domain services once."""
    if hass.services.has_service(DOMAIN, SERVICE_REFRESH_QUOTA):
        return

    async def _handle_refresh(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        force = bool(call.data.get("force", False))
        for _, rt in _iter_runtimes(hass, entry_id):
            await rt.health_coordinator.async_refresh()
            if force:
                await rt.quota_coordinator.async_force_refresh()
            else:
                await rt.quota_coordinator.async_manual_refresh()

    async def _handle_restart(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        for _, rt in _iter_runtimes(hass, entry_id):
            await rt.client.async_restart()

    async def _handle_handoff(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        reason = str(call.data.get("reason", "manual_handoff"))
        target_node = str(call.data.get("target_node", "dell"))
        for eid, rt in _iter_runtimes(hass, entry_id):
            payload: dict[str, Any] = {
                "entry_id": eid,
                "reason": reason,
                "target_node": target_node,
                "active_account": (rt.quota_coordinator.data or {}).get("active_account"),
            }
            hass.bus.async_fire(EVENT_HANDOFF_TRIGGERED, payload)
            _LOGGER.info("Fired %s for entry %s -> %s", EVENT_HANDOFF_TRIGGERED, eid, target_node)

    async def _handle_resume(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        conv_id = call.data.get("conversation_id")
        prompt = call.data.get("prompt")
        for eid, rt in _iter_runtimes(hass, entry_id):
            res = await rt.client.async_resume_task(conversation_id=conv_id, prompt=prompt)
            hass.bus.async_fire(EVENT_TASK_RESUMED, {"entry_id": eid, **res})
            await rt.health_coordinator.async_refresh()

    hass.services.async_register(
        DOMAIN,
        SERVICE_REFRESH_QUOTA,
        _handle_refresh,
        schema=cast(
            Any, vol.Schema({vol.Optional("entry_id"): cv.string, vol.Optional("force", default=False): cv.boolean})
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_RESTART_INSTANCE,
        _handle_restart,
        schema=cast(Any, vol.Schema({vol.Optional("entry_id"): cv.string})),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_HANDOFF_TO_PASEO,
        _handle_handoff,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("reason", default="quota_exhausted"): cv.string,
                    vol.Optional("target_node", default="dell"): cv.string,
                }
            ),
        ),
    )
    async def _handle_list_servers(call: ServiceCall) -> dict[str, Any]:
        servers: list[dict[str, Any]] = []
        for entry in hass.config_entries.async_entries(DOMAIN):
            cfg = {**entry.data, **entry.options}
            base_url = str(cfg.get("base_url") or cfg.get("url") or "").strip().rstrip("/")
            if not base_url:
                host = str(cfg.get("host") or "").strip()
                port = int(cfg.get("port") or 8091)
                if host:
                    base_url = f"http://{host}:{port}"
            coord = hass.data.get(DOMAIN, {}).get(entry.entry_id)
            is_online = bool(getattr(coord, "last_update_success", True)) if coord else True
            servers.append({
                "id": entry.entry_id,
                "name": entry.title or base_url or entry.entry_id,
                "base_url": base_url,
                "api_token": str(cfg.get("api_token") or ""),
                "is_online": is_online,
            })
        return {"servers": servers}

    hass.services.async_register(
        DOMAIN,
        SERVICE_LIST_SERVERS,
        _handle_list_servers,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_RESUME_TASK,
        _handle_resume,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("conversation_id"): cv.string,
                    vol.Optional("prompt"): cv.string,
                }
            ),
        ),
    )
