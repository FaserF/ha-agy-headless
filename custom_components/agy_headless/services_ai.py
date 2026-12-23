"""AI task, chat, cleanup, and Wake-on-LAN service handlers."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any, cast

import aiohttp
import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN

if TYPE_CHECKING:
    pass

_LOGGER = logging.getLogger(__name__)


async def async_register_ai_services(
    hass: HomeAssistant,
    iter_runtimes: Any,
) -> None:
    """Register AI task, chat, cleanup, and wake_node services."""
    _iter_runtimes = iter_runtimes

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
            "require_ingest_success": bool(
                call.data.get("require_ingest_success", True)
            ),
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
                    vol.Optional("archived_repos"): vol.All(
                        cv.ensure_list, [cv.string]
                    ),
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
