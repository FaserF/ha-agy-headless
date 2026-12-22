"""Service handlers for Antigravity Headless."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any, cast

import aiohttp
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
            if not web_url and base_url:
                web_url = base_url
            rt = hass.data.get(DOMAIN, {}).get(entry.entry_id)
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

    # --- Native HA AI Parity Services (ha-omniroute parity) + Home Assistant Chats lifecycle ---
    async def _run_sdk_prompt(
        rt: Any, prompt: str, model: str | None = None
    ) -> dict[str, Any]:
        client = rt.client
        base = getattr(client, "_base_url", "")
        headers = client._headers() if hasattr(client, "_headers") else {}
        if not base:
            return {"ok": False, "error": "no_base_url"}
        payload: dict[str, Any] = {"prompt": prompt, "cwd": "/homeassistant"}
        if model:
            payload["model"] = model
        try:
            async with client._session.post(
                f"{base}/api/sdk/run",
                json=payload,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=90),
            ) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return {
                        "ok": True,
                        "text": str(
                            data.get("output") or data.get("text") or ""
                        ).strip(),
                        "raw": data,
                    }
                return {"ok": False, "error": f"HTTP {resp.status}"}
        except (aiohttp.ClientError, TimeoutError) as err:
            return {"ok": False, "error": str(err)}

    async def _handle_execute_ai_task(call: ServiceCall) -> dict[str, Any]:
        prompt = str(call.data["prompt"])
        sys_p = str(call.data.get("system_prompt") or "").strip()
        full = f"{sys_p}\n\n{prompt}" if sys_p else prompt
        model = str(call.data.get("model") or "").strip() or None
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await _run_sdk_prompt(rt, full, model=model)
        return {"ok": False, "error": "no_instance"}

    async def _handle_analyze_camera(call: ServiceCall) -> dict[str, Any]:
        cam_id = str(call.data["camera_entity_id"])
        prompt = str(
            call.data.get("prompt") or f"Describe the current state of camera {cam_id}."
        )
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await _run_sdk_prompt(rt, f"Camera entity: {cam_id}\n{prompt}")
        return {"ok": False, "error": "no_instance"}

    async def _handle_suggest_automations(call: ServiceCall) -> dict[str, Any]:
        custom = str(call.data.get("custom_prompt") or "").strip()
        prompt = f"Suggest practical Home Assistant automations. {custom}".strip()
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await _run_sdk_prompt(rt, prompt)
        return {"ok": False, "error": "no_instance"}

    async def _handle_home_briefing(call: ServiceCall) -> dict[str, Any]:
        lang = str(call.data.get("language") or "de")
        focus = str(call.data.get("custom_focus") or "").strip()
        prompt = f"Create a concise Home Assistant status briefing in {lang}. {focus}".strip()
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await _run_sdk_prompt(rt, prompt)
        return {"ok": False, "error": "no_instance"}

    async def _handle_generate_image(call: ServiceCall) -> dict[str, Any]:
        prompt = str(call.data["prompt"])
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await _run_sdk_prompt(
                rt, f"Generate image description or asset for: {prompt}"
            )
        return {"ok": False, "error": "no_instance"}

    async def _handle_rotate_account(call: ServiceCall) -> dict[str, Any]:
        target = str(call.data.get("account") or "").strip()
        for eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            if target and hasattr(rt.client, "async_switch_account"):
                res = await rt.client.async_switch_account(target)
                await rt.quota_coordinator.async_force_refresh()
                return {"ok": True, "entry_id": eid, "result": res}
            await rt.quota_coordinator.async_force_refresh()
            return {
                "ok": True,
                "entry_id": eid,
                "active_account": (rt.quota_coordinator.data or {}).get(
                    "active_account"
                ),
            }
        return {"ok": False, "error": "no_instance"}

    async def _handle_new_ha_chat(call: ServiceCall) -> dict[str, Any]:
        project = str(call.data.get("project") or "Home Assistant Chats").strip()
        keep = max(1, int(call.data.get("keep", 2)))
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            base = getattr(rt.client, "_base_url", "")
            headers = rt.client._headers() if hasattr(rt.client, "_headers") else {}
            if base:
                async with rt.client._session.post(
                    f"{base}/api/sessions/ha-chat/rotate",
                    json={"project": project, "keep": keep, "reason": "service_call"},
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=15),
                ) as resp:
                    return (
                        dict(await resp.json())
                        if resp.status == 200
                        else {"ok": False, "error": f"HTTP {resp.status}"}
                    )
        return {"ok": False, "error": "no_instance"}

    async def _handle_cleanup_ha_chats(call: ServiceCall) -> dict[str, Any]:
        from urllib.parse import quote

        project = str(call.data.get("project") or "Home Assistant Chats").strip()
        keep = max(0, int(call.data.get("keep", 2)))
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            base = getattr(rt.client, "_base_url", "")
            headers = rt.client._headers() if hasattr(rt.client, "_headers") else {}
            if base:
                async with rt.client._session.delete(
                    f"{base}/api/sessions/project/{quote(project, safe='')}/prune?keep={keep}",
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=15),
                ) as resp:
                    return (
                        dict(await resp.json())
                        if resp.status == 200
                        else {"ok": False, "error": f"HTTP {resp.status}"}
                    )
        return {"ok": False, "error": "no_instance"}

    hass.services.async_register(
        DOMAIN,
        "execute_ai_task",
        _handle_execute_ai_task,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("prompt"): cv.string,
                    vol.Optional("model"): cv.string,
                    vol.Optional("system_prompt"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "analyze_camera",
        _handle_analyze_camera,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("camera_entity_id"): cv.entity_id,
                    vol.Optional("prompt"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "suggest_automations",
        _handle_suggest_automations,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("custom_prompt"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "generate_home_briefing",
        _handle_home_briefing,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("language", default="de"): cv.string,
                    vol.Optional("custom_focus"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "generate_image",
        _handle_generate_image,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {vol.Optional("entry_id"): cv.string, vol.Required("prompt"): cv.string}
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "rotate_account",
        _handle_rotate_account,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("account"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "new_ha_chat",
        _handle_new_ha_chat,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("project", default="Home Assistant Chats"): cv.string,
                    vol.Optional("keep", default=2): vol.All(
                        vol.Coerce(int), vol.Range(min=1, max=20)
                    ),
                }
            ),
        ),
    )
    async def _handle_cleanup_sessions(call: ServiceCall) -> dict[str, Any]:
        entry_id = call.data.get("entry_id")
        payload: dict[str, Any] = {
            "dry_run": bool(call.data.get("dry_run", True)),
            "older_than_days": max(0, int(call.data.get("older_than_days", 7))),
            "delete_spam": bool(call.data.get("delete_spam", True)),
            "delete_archived_repos": bool(call.data.get("delete_archived_repos", True)),
            "include_desktop_store": bool(call.data.get("include_desktop_store", True)),
            "ingest_to_pgvector": bool(call.data.get("ingest_to_pgvector", False)),
            "require_ingest_success": bool(call.data.get("require_ingest_success", True)),
        }
        if call.data.get("archived_repos") is not None:
            payload["archived_repos"] = [str(r) for r in call.data["archived_repos"]]
        if call.data.get("active_repos") is not None:
            payload["active_repos"] = [str(r) for r in call.data["active_repos"]]
        results: dict[str, Any] = {}
        for eid, rt in _iter_runtimes(hass, entry_id):
            results[eid] = await rt.client.async_scrum_request(
                "POST", "api/sessions/cleanup", payload=payload
            )
        return {"ok": True, "results": results}

    hass.services.async_register(
        DOMAIN,
        "cleanup_ha_chats",
        _handle_cleanup_ha_chats,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("project", default="Home Assistant Chats"): cv.string,
                    vol.Optional("keep", default=2): vol.All(
                        vol.Coerce(int), vol.Range(min=0, max=20)
                    ),
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "cleanup_sessions",
        _handle_cleanup_sessions,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("dry_run", default=True): cv.boolean,
                    vol.Optional("older_than_days", default=7): vol.All(
                        vol.Coerce(int), vol.Range(min=0, max=365)
                    ),
                    vol.Optional("delete_spam", default=True): cv.boolean,
                    vol.Optional("delete_archived_repos", default=True): cv.boolean,
                    vol.Optional("archived_repos"): vol.All(cv.ensure_list, [cv.string]),
                    vol.Optional("active_repos"): vol.All(cv.ensure_list, [cv.string]),
                    vol.Optional("include_desktop_store", default=True): cv.boolean,
                    vol.Optional("ingest_to_pgvector", default=False): cv.boolean,
                    vol.Optional("require_ingest_success", default=True): cv.boolean,
                }
            ),
        ),
    )

    async def _handle_wake_node(call: ServiceCall) -> dict[str, Any]:
        node_id = str(call.data.get("node_id", "")).strip()
        notify_service = str(call.data.get("notify_service", "")).strip()
        if notify_service and "." in notify_service:
            dom, srv = notify_service.split(".", 1)
            await hass.services.async_call(
                dom,
                srv,
                {
                    "message": "command_activity",
                    "data": {
                        "intent_package_name": "com.android.virtualization.terminal",
                        "intent_action": "android.intent.action.MAIN",
                    },
                },
            )
            return {"ok": True, "node_id": node_id, "dispatched_via": notify_service}
        hass.bus.async_fire(f"{DOMAIN}_wake_requested", {"node_id": node_id})
        return {"ok": True, "node_id": node_id, "dispatched_via": "event"}

    hass.services.async_register(
        DOMAIN,
        "wake_node",
        _handle_wake_node,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Required("node_id"): cv.string,
                    vol.Optional("notify_service"): cv.string,
                }
            ),
        ),
    )
