"""AI task, chat, cleanup, and Wake-on-LAN service handlers."""

from __future__ import annotations

import logging
from typing import Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .client_image import async_generate_and_store_image
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


async def async_register_ai_services(
    hass: HomeAssistant,
    iter_runtimes: Any,
) -> None:
    """Register AI task, chat, cleanup, and wake_node services."""
    _iter_runtimes = iter_runtimes

    async def _run_sdk_prompt(
        rt: Any,
        prompt: str,
        model: str | None = None,
        *,
        session_id: str | None = None,
        system_prompt: str | None = None,
        auto_compact_threshold_pct: float | None = None,
    ) -> dict[str, Any]:
        res = await rt.client.async_run_prompt(
            prompt,
            model=model,
            cwd="/homeassistant",
            session_id=session_id,
            system_prompt=system_prompt,
            auto_compact_threshold_pct=auto_compact_threshold_pct,
            timeout=90,
        )
        if isinstance(res, dict) and res.get("ok"):
            return {
                "ok": True,
                "text": str(
                    res.get("text") or res.get("output") or res.get("response") or ""
                ).strip(),
                "session_id": res.get("session_id"),
                "raw": res,
            }
        return (
            dict(res)
            if isinstance(res, dict)
            else {"ok": False, "error": "invalid_response"}
        )

    async def _handle_execute_ai_task(call: ServiceCall) -> dict[str, Any]:
        prompt = str(call.data["prompt"])
        sys_p = str(call.data.get("system_prompt") or "").strip() or None
        model = str(call.data.get("model") or "").strip() or None
        session_id = (
            str(
                call.data.get("session_id") or call.data.get("conversation_id") or ""
            ).strip()
            or None
        )
        threshold = call.data.get("auto_compact_threshold_pct")
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await _run_sdk_prompt(
                rt,
                prompt,
                model=model,
                session_id=session_id,
                system_prompt=sys_p,
                auto_compact_threshold_pct=float(threshold)
                if threshold is not None
                else None,
            )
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
        model = str(call.data.get("model") or "").strip() or None
        size = str(call.data.get("size") or "").strip() or None
        for eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            return await async_generate_and_store_image(
                hass, eid, rt, prompt, model=model, size=size
            )
        return {"ok": False, "error": "no_instance"}

    async def _handle_rotate_account(call: ServiceCall) -> dict[str, Any]:
        target = str(call.data.get("account") or "").strip()
        for eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            pool = getattr(rt.quota_coordinator, "_account_pool", None)
            if not target and pool is not None:
                active = str((rt.quota_coordinator.data or {}).get("active_account") or "")
                claimed = pool.claimed_by_others(eid) if hasattr(pool, "claimed_by_others") else set()
                accts = getattr(pool, "accounts", None) or {}
                target = next((em for em, i in accts.items() if em != active and em.lower() not in claimed and isinstance(i, dict) and i.get("tos_healthy", True) and not i.get("quota_exhausted")), "")
            if target and hasattr(rt.client, "async_switch_account"):
                if pool is not None and hasattr(pool, "claim_account"):
                    pool.claim_account(target, eid, ttl=300.0)
                try:
                    res = await rt.client.async_switch_account(target, reason="service_rotate")
                except TypeError:
                    res = await rt.client.async_switch_account(target)
                except Exception:
                    if pool is not None and hasattr(pool, "release_claim"):
                        pool.release_claim(eid)
                    raise
                await rt.quota_coordinator.async_force_refresh()
                return {"ok": True, "entry_id": eid, "target": target, "result": res}
            await rt.quota_coordinator.async_force_refresh()
            return {"ok": True, "rotated": False, "entry_id": eid, "active_account": (rt.quota_coordinator.data or {}).get("active_account")}
        return {"ok": False, "error": "no_instance"}

    async def _handle_new_ha_chat(call: ServiceCall) -> dict[str, Any]:
        project = str(call.data.get("project") or "Home Assistant Chats").strip()
        keep = max(1, int(call.data.get("keep", 2)))
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            try:
                res = await rt.client.async_rotate_ha_chat(project=project, keep=keep, reason="service_call")
                return dict(res) if isinstance(res, dict) else {"ok": True}
            except Exception as err:  # noqa: BLE001
                return {"ok": False, "error": str(err)}
        return {"ok": False, "error": "no_instance"}

    async def _handle_cleanup_ha_chats(call: ServiceCall) -> dict[str, Any]:
        project = str(call.data.get("project") or "Home Assistant Chats").strip()
        keep = max(0, int(call.data.get("keep", 2)))
        for _eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            try:
                res = await rt.client.async_prune_project_sessions(
                    project=project, keep=keep
                )
                return dict(res) if isinstance(res, dict) else {"ok": True}
            except Exception as err:  # noqa: BLE001
                return {"ok": False, "error": str(err)}
        return {"ok": False, "error": "no_instance"}

    async def _handle_compact_session(call: ServiceCall) -> dict[str, Any]:
        sid = str(call.data["session_id"]).strip()
        for eid, rt in _iter_runtimes(hass, call.data.get("entry_id")):
            try:
                res = await rt.client.async_compact_session(sid)
                return {
                    "ok": True,
                    "entry_id": eid,
                    "session_id": sid,
                    **(res if isinstance(res, dict) else {}),
                }
            except Exception as err:  # noqa: BLE001
                return {
                    "ok": False,
                    "entry_id": eid,
                    "session_id": sid,
                    "error": str(err),
                }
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
                    vol.Optional("session_id"): cv.string,
                    vol.Optional("conversation_id"): cv.string,
                    vol.Optional("auto_compact_threshold_pct"): vol.All(
                        vol.Coerce(float), vol.Range(min=10.0, max=99.0)
                    ),
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "compact_session",
        _handle_compact_session,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("session_id"): cv.string,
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
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("prompt"): cv.string,
                    vol.Optional("model"): cv.string,
                    vol.Optional("size"): cv.string,
                }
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
        from .on_demand import async_ensure_addon_running, find_addon_runtime

        node_id = str(call.data.get("node_id", "")).strip()
        notify_service = str(call.data.get("notify_service", "")).strip()
        wait_ready = bool(call.data.get("wait_ready", True))
        timeout_s = call.data.get("timeout_seconds")
        addon_match = find_addon_runtime(hass, node_id)
        if addon_match is not None and not notify_service:
            eid, rt = addon_match
            res = await async_ensure_addon_running(
                hass,
                eid,
                rt,
                wait_ready=wait_ready,
                timeout_seconds=int(timeout_s) if timeout_s is not None else None,
                reason="wake_node",
            )
            return {
                **res,
                "node_id": node_id,
                "dispatched_via": "supervisor_start_addon",
            }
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

    async def _handle_stop_node(call: ServiceCall) -> dict[str, Any]:
        from .on_demand import async_stop_addon_node, find_addon_runtime

        node_id = str(call.data.get("node_id", "")).strip()
        force = bool(call.data.get("force", False))
        addon_match = find_addon_runtime(hass, node_id)
        if addon_match is None:
            return {"ok": False, "node_id": node_id, "error": "addon_node_not_found"}
        eid, rt = addon_match
        return await async_stop_addon_node(
            hass, eid, rt, force=force, reason="stop_node_service"
        )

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
                    vol.Optional("wait_ready", default=True): cv.boolean,
                    vol.Optional("timeout_seconds"): vol.All(
                        vol.Coerce(int), vol.Range(min=15, max=300)
                    ),
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "stop_node",
        _handle_stop_node,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Required("node_id"): cv.string,
                    vol.Optional("force", default=False): cv.boolean,
                }
            ),
        ),
    )

    async def _handle_sync_providers(call: ServiceCall) -> dict[str, Any]:
        entry_id = str(call.data.get("entry_id") or "").strip()
        force = bool(call.data.get("force", False))
        restart_acp = bool(call.data.get("restart_acp", True))
        results: dict[str, Any] = {}
        for eid, rt in hass.data.get(DOMAIN, {}).items():
            if str(eid).startswith("_") or not hasattr(rt, "client"):
                continue
            if entry_id and eid != entry_id:
                continue
            results[eid] = await rt.client.async_sync_providers(
                force=force, restart_acp=restart_acp
            )
        return {"ok": bool(results), "results": results}

    hass.services.async_register(
        DOMAIN, "sync_providers", _handle_sync_providers,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(Any, vol.Schema({vol.Optional("entry_id"): cv.string, vol.Optional("force", default=False): cv.boolean, vol.Optional("restart_acp", default=True): cv.boolean})),
    )
    from .services_permissions import async_register_permission_services
    await async_register_permission_services(hass, iter_runtimes)
