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
                from .cluster_ops import collect_peer_usage

                usage = collect_peer_usage(hass, eid, pool)
                active = str((rt.quota_coordinator.data or {}).get("active_account") or "").strip()
                excl = (
                    ({active} if active else set())
                    | usage["claimed_others"]
                    | usage["manual_excluded"]
                    | usage["peer_busy"]
                    | usage["peer_active"]
                    | usage["busy_family"]
                    | usage["active_family"]
                )
                if active and hasattr(pool, "family_siblings"):
                    excl |= pool.family_siblings(active)
                paid_only = not bool(getattr(rt.quota_coordinator, "_allow_free_accounts", True))
                if hasattr(pool, "best_switch_candidate"):
                    target = str(
                        pool.best_switch_candidate(
                            exclude_emails=excl,
                            paid_only=paid_only,
                            node_priority=usage["node_priority"],
                        )
                        or pool.best_switch_candidate(
                            exclude_emails=({active} if active else set()) | usage["manual_excluded"] | usage["claimed_others"],
                            paid_only=paid_only,
                            node_priority=usage["node_priority"],
                        )
                        or ""
                    )
                else:
                    from .cache_pool_scoring import is_free_tier, is_token_dead

                    accts = getattr(pool, "accounts", None) or {}
                    excl_l = {e.lower() for e in excl}
                    target = next(
                        (
                            em
                            for em, i in accts.items()
                            if em.lower() not in excl_l
                            and isinstance(i, dict)
                            and i.get("tos_healthy", True)
                            and i.get("eligible", True)
                            and not i.get("quota_exhausted")
                            and not is_token_dead(i)
                            and not (paid_only and is_free_tier(i))
                        ),
                        "",
                    )
            if target and hasattr(rt.client, "async_switch_account"):
                if pool is not None and hasattr(pool, "claim_account"):
                    pool.claim_account(target, eid, ttl=300.0)
                try:
                    try:
                        res = await rt.client.async_switch_account(target, reason="service_rotate")
                    except TypeError:
                        res = await rt.client.async_switch_account(target)
                except Exception:
                    if pool is not None and hasattr(pool, "release_claim"):
                        pool.release_claim(eid)
                    raise
                if isinstance(res, dict) and res.get("ok") is False:
                    if pool is not None and hasattr(pool, "release_claim"):
                        pool.release_claim(eid)
                    return {"ok": False, "entry_id": eid, "target": target, "error": res.get("error") or "switch_failed", "result": res}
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
    from .services_node_ops import async_register_node_ops_services
    from .services_permissions import async_register_permission_services

    await async_register_node_ops_services(hass, iter_runtimes)
    await async_register_permission_services(hass, iter_runtimes)
