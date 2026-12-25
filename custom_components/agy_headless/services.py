"""Service handlers for Antigravity Headless."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any, cast

import aiohttp
import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN
from .router_service import async_register_router_service
from .services_ai import async_register_ai_services
from .services_auth import async_register_auth_services

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)

SERVICE_REFRESH_QUOTA = "refresh_quota"
SERVICE_RESTART_INSTANCE = "restart_instance"
SERVICE_HANDOFF_TO_PASEO = "handoff_to_paseo"
SERVICE_RESUME_TASK = "resume_task"
SERVICE_LIST_SERVERS = "list_servers"
SERVICE_SYNC_CLUSTER = "sync_cluster"
SERVICE_SYNC_INTEGRATIONS = "sync_integrations"
SERVICE_DISPATCH_THREAD = "dispatch_thread"
SERVICE_SCHEDULE_ROUTINE = "schedule_routine"
SERVICE_CHECKPOINT_CONTEXT = "checkpoint_context"

EVENT_TOS_ALERT = f"{DOMAIN}_tos_alert"
EVENT_QUOTA_EXHAUSTED = f"{DOMAIN}_quota_exhausted"
EVENT_ACCOUNT_SWITCHED = f"{DOMAIN}_account_switched"
EVENT_ACCOUNT_REACTIVATED = f"{DOMAIN}_account_reactivated"
EVENT_HANDOFF_TRIGGERED = f"{DOMAIN}_handoff_triggered"
EVENT_UNFINISHED_TASK = f"{DOMAIN}_unfinished_task"
EVENT_TASK_RESUMED = f"{DOMAIN}_task_resumed"


def _iter_runtimes(
    hass: HomeAssistant, entry_id: str | None
) -> list[tuple[str, AgyHeadlessRuntimeData]]:
    entries: dict[str, Any] = hass.data.get(DOMAIN, {})
    if entry_id:
        rt = entries.get(entry_id)
        if (
            rt is not None
            and not entry_id.startswith("_")
            and hasattr(rt, "health_coordinator")
        ):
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
                "active_account": (rt.quota_coordinator.data or {}).get(
                    "active_account"
                ),
            }
            hass.bus.async_fire(EVENT_HANDOFF_TRIGGERED, payload)
            _LOGGER.info(
                "Fired %s for entry %s -> %s", EVENT_HANDOFF_TRIGGERED, eid, target_node
            )

    async def _handle_resume(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        conv_id = call.data.get("conversation_id")
        prompt = call.data.get("prompt")
        for eid, rt in _iter_runtimes(hass, entry_id):
            res = await rt.client.async_resume_task(
                conversation_id=conv_id, prompt=prompt
            )
            hass.bus.async_fire(EVENT_TASK_RESUMED, {"entry_id": eid, **res})
            await rt.health_coordinator.async_refresh()

    hass.services.async_register(
        DOMAIN,
        SERVICE_REFRESH_QUOTA,
        _handle_refresh,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("force", default=False): cv.boolean,
                }
            ),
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
        from urllib.parse import quote

        from homeassistant.helpers import device_registry as dr

        dev_reg = dr.async_get(hass)
        servers: list[dict[str, Any]] = []
        for entry in hass.config_entries.async_entries(DOMAIN):
            cfg = {**entry.data, **entry.options}
            instance_type = str(cfg.get("instance_type") or "addon").strip()
            status_url = str(cfg.get("status_url") or "").strip().rstrip("/")
            base_url = (
                str(cfg.get("base_url") or cfg.get("url") or "").strip().rstrip("/")
            )
            if not base_url and status_url:
                base_url = status_url.removesuffix("/status").removesuffix("/health")
            if not base_url:
                host = str(cfg.get("host") or "").strip()
                port = int(cfg.get("port") or 7681)
                if host:
                    base_url = f"http://{host}:{port}"
            web_url = str(cfg.get("web_url") or "").strip().rstrip("/")
            rt = hass.data.get(DOMAIN, {}).get(entry.entry_id)
            if not base_url and rt is not None and hasattr(rt, "client"):
                client = rt.client
                if hasattr(client, "async_resolve_base_url"):
                    try:
                        base_url = (await client.async_resolve_base_url()).rstrip("/")
                    except Exception as err:  # noqa: BLE001
                        _LOGGER.debug(
                            "Could not resolve base URL for %s: %s", entry.entry_id, err
                        )
                elif getattr(client, "base_url", ""):
                    base_url = str(client.base_url).rstrip("/")
            if not web_url and base_url:
                web_url = base_url
            q_coord = getattr(rt, "quota_coordinator", None)
            active_acc = str(
                ((q_coord.data if q_coord else None) or {}).get("active_account") or ""
            ).strip()
            if hasattr(dev_reg, "async_get_device_by_identifier"):
                dev = dev_reg.async_get_device_by_identifier(
                    (DOMAIN, entry.entry_id), entry.entry_id
                )
            else:
                dev = dev_reg.async_get_device(identifiers={(DOMAIN, entry.entry_id)})
            visit_url = (
                dev.configuration_url if dev and dev.configuration_url else ""
            ) or (
                f"https://accounts.google.com/AccountChooser?continue={quote('https://antigravity.google', safe='')}&Email={quote(active_acc, safe='')}"
                if active_acc
                else "https://antigravity.google/"
            )
            is_online = (
                bool(getattr(q_coord, "last_update_success", True)) if q_coord else True
            )
            servers.append(
                {
                    "id": entry.entry_id,
                    "name": entry.title or base_url or entry.entry_id,
                    "instance_type": instance_type,
                    "base_url": base_url,
                    "status_url": status_url,
                    "web_url": web_url,
                    "visit_url": visit_url,
                    "active_account": active_acc,
                    "api_token": str(cfg.get("api_token") or ""),
                    "is_online": is_online,
                }
            )
        return {"servers": servers}

    async def _handle_sync_cluster(call: ServiceCall) -> None:
        from homeassistant.helpers.aiohttp_client import async_get_clientsession

        srv_resp = await _handle_list_servers(call)
        servers = srv_resp.get("servers") or []
        if len(servers) < 2:
            return
        session = async_get_clientsession(hass)
        for srv in servers:
            url = srv.get("base_url")
            if not url:
                continue
            peers = [
                {
                    "id": p["id"],
                    "name": p["name"],
                    "url": p["base_url"],
                    "api_token": p.get("api_token", ""),
                }
                for p in servers
                if p["id"] != srv["id"] and p.get("base_url")
            ]
            headers = {"Content-Type": "application/json"}
            if srv.get("api_token"):
                headers["Authorization"] = f"Bearer {srv['api_token']}"
            try:
                await session.post(
                    f"{url}/cluster/peers",
                    json={"peers": peers},
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=8),
                )
                await session.post(
                    f"{url}/cluster/sync",
                    json={"trigger_peers": True},
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=10),
                )
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Cluster sync skipped for %s: %s", srv.get("name"), err)

    hass.services.async_register(
        DOMAIN,
        SERVICE_LIST_SERVERS,
        _handle_list_servers,
        supports_response=SupportsResponse.ONLY,
    )

    async def _handle_sync_integrations(call: ServiceCall) -> None:
        from homeassistant.helpers.aiohttp_client import async_get_clientsession

        from .config_flow import _discover_companion_integrations
        from .const import (
            CONF_AUTO_SYNC_INTEGRATIONS,
            CONF_MCPHUB_API_KEY,
            CONF_MCPHUB_ENABLED,
            CONF_MCPHUB_URL,
            CONF_PASEO_API_KEY,
            CONF_PASEO_ENABLED,
            CONF_PASEO_URL,
        )

        discovered = _discover_companion_integrations(hass)
        srv_resp = await _handle_list_servers(call)
        servers = srv_resp.get("servers") or []
        session = async_get_clientsession(hass)
        for entry in hass.config_entries.async_entries(DOMAIN):
            cfg = {**discovered, **entry.data, **entry.options}
            if not cfg.get(CONF_AUTO_SYNC_INTEGRATIONS, True):
                continue
            srv = next((s for s in servers if s["id"] == entry.entry_id), None)
            base_url = (srv or {}).get("base_url")
            if not base_url:
                continue
            payload = {
                "mcphub": {
                    "enabled": bool(cfg.get(CONF_MCPHUB_ENABLED, False)),
                    "url": str(cfg.get(CONF_MCPHUB_URL) or "").strip(),
                    "api_key": str(cfg.get(CONF_MCPHUB_API_KEY) or "").strip(),
                },
                "paseo": {
                    "enabled": bool(cfg.get(CONF_PASEO_ENABLED, False)),
                    "url": str(cfg.get(CONF_PASEO_URL) or "").strip(),
                    "api_key": str(cfg.get(CONF_PASEO_API_KEY) or "").strip(),
                },
            }
            headers = {"Content-Type": "application/json"}
            if srv and srv.get("api_token"):
                headers["Authorization"] = f"Bearer {srv['api_token']}"
            try:
                await session.post(
                    f"{base_url}/cluster/integrations-sync",
                    json=payload,
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=8),
                )
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Integration sync skipped for %s: %s", entry.title, err)

    hass.services.async_register(
        DOMAIN,
        SERVICE_SYNC_CLUSTER,
        _handle_sync_cluster,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SYNC_INTEGRATIONS,
        _handle_sync_integrations,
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

    async def _handle_dispatch_thread(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        title = str(call.data.get("title") or "Background Thread")
        prompt = str(call.data["prompt"])
        session_id = call.data.get("session_id")
        for _, rt in _iter_runtimes(hass, entry_id):
            await rt.client.async_dispatch_thread(
                title=title, prompt=prompt, session_id=session_id
            )
            await rt.health_coordinator.async_refresh()

    async def _handle_schedule_routine(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        for _, rt in _iter_runtimes(hass, entry_id):
            await rt.client.async_schedule_routine(
                name=str(call.data.get("name") or "Proactive Routine"),
                schedule_expr=str(call.data.get("schedule_expr") or "3600"),
                prompt=str(call.data["prompt"]),
                schedule_type=str(call.data.get("schedule_type") or "interval"),
                precheck_type=str(call.data.get("precheck_type") or "always"),
                precheck_target=str(call.data.get("precheck_target") or ""),
            )
            await rt.health_coordinator.async_refresh()

    async def _handle_checkpoint_context(call: ServiceCall) -> None:
        entry_id = call.data.get("entry_id")
        for _, rt in _iter_runtimes(hass, entry_id):
            await rt.client.async_checkpoint_context(
                session_id=str(call.data.get("session_id") or "default"),
                summary=str(call.data["summary"]),
                open_items=call.data.get("open_items"),
            )

    hass.services.async_register(
        DOMAIN,
        SERVICE_DISPATCH_THREAD,
        _handle_dispatch_thread,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("title", default="Background Thread"): cv.string,
                    vol.Required("prompt"): cv.string,
                    vol.Optional("session_id"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SCHEDULE_ROUTINE,
        _handle_schedule_routine,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("name", default="Proactive Routine"): cv.string,
                    vol.Optional("schedule_type", default="interval"): cv.string,
                    vol.Optional("schedule_expr", default="3600"): cv.string,
                    vol.Optional("precheck_type", default="always"): cv.string,
                    vol.Optional("precheck_target", default=""): cv.string,
                    vol.Required("prompt"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_CHECKPOINT_CONTEXT,
        _handle_checkpoint_context,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("session_id", default="default"): cv.string,
                    vol.Required("summary"): cv.string,
                    vol.Optional("open_items"): [cv.string],
                }
            ),
        ),
    )

    async def _handle_create_scrum_task(call: ServiceCall) -> None:
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request(
                "POST",
                "api/scrum/tasks",
                payload={
                    "title": call.data.get("title") or call.data["prompt"][:60],
                    "repo_path": call.data.get("repo_path", ""),
                    "prompt": call.data["prompt"],
                    "priority": call.data.get("priority", "P2"),
                    "model": call.data.get("model", "hydrogen"),
                    "thinking_level": call.data.get("thinking_level", "medium"),
                    "status": call.data.get("status", "planned"),
                },
            )

    async def _handle_add_scrum_subtask(call: ServiceCall) -> None:
        task_id = str(call.data["task_id"]).strip()
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request(
                "POST",
                f"api/scrum/tasks/{task_id}/subtasks",
                payload={"prompt": call.data["prompt"]},
            )

    hass.services.async_register(
        DOMAIN,
        "create_scrum_task",
        _handle_create_scrum_task,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("title"): cv.string,
                    vol.Optional("repo_path", default=""): cv.string,
                    vol.Required("prompt"): cv.string,
                    vol.Optional("priority", default="P2"): cv.string,
                    vol.Optional("model", default="hydrogen"): cv.string,
                    vol.Optional("thinking_level", default="medium"): cv.string,
                    vol.Optional("status", default="planned"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "add_scrum_subtask",
        _handle_add_scrum_subtask,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("task_id"): cv.string,
                    vol.Required("prompt"): cv.string,
                }
            ),
        ),
    )

    async def _handle_recovery_action(call: ServiceCall) -> None:
        payload = {
            "session_id": str(call.data.get("session_id") or "active").strip(),
            "action": str(call.data["action"]).strip().lower(),
        }
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request(
                "POST", "api/recovery/action", payload=payload
            )

    hass.services.async_register(
        DOMAIN,
        "recovery_action",
        _handle_recovery_action,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("session_id", default="active"): cv.string,
                    vol.Required("action"): vol.In(["resume", "switch", "cancel"]),
                }
            ),
        ),
    )

    await async_register_ai_services(hass, _iter_runtimes)
    await async_register_auth_services(hass, _iter_runtimes)
    await async_register_router_service(hass)
