"""Node lifecycle, provider sync, and session cleanup service handlers."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN


async def async_register_node_ops_services(
    hass: HomeAssistant,
    iter_runtimes: Callable[[HomeAssistant, str | None], list[tuple[str, Any]]],
) -> None:
    """Register wake_node, stop_node, sync_providers, and cleanup_sessions services."""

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
        ok = True
        for eid, rt in iter_runtimes(hass, entry_id):
            try:
                res = await rt.client.async_scrum_request(
                    "POST", "api/sessions/cleanup", payload=payload
                )
                results[eid] = res
                if isinstance(res, dict) and res.get("ok") is False:
                    ok = False
            except Exception as err:  # noqa: BLE001
                ok = False
                results[eid] = {"ok": False, "error": str(err)}
        return {"ok": ok, "results": results}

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
            if not dom or not srv:
                return {"ok": False, "node_id": node_id, "error": "invalid_notify_service"}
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

    async def _handle_sync_providers(call: ServiceCall) -> dict[str, Any]:
        entry_id = str(call.data.get("entry_id") or "").strip() or None
        force = bool(call.data.get("force", False))
        restart_acp = bool(call.data.get("restart_acp", True))
        results: dict[str, Any] = {}
        ok = False
        for eid, rt in iter_runtimes(hass, entry_id):
            if not hasattr(rt, "client"):
                continue
            try:
                res = await rt.client.async_sync_providers(
                    force=force, restart_acp=restart_acp
                )
                results[eid] = res
                if not (isinstance(res, dict) and res.get("ok") is False):
                    ok = True
            except Exception as err:  # noqa: BLE001
                results[eid] = {"ok": False, "error": str(err)}
        return {"ok": ok and bool(results), "results": results}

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
    hass.services.async_register(
        DOMAIN,
        "sync_providers",
        _handle_sync_providers,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("force", default=False): cv.boolean,
                    vol.Optional("restart_acp", default=True): cv.boolean,
                }
            ),
        ),
    )
