"""Service registrations for `agy-auth` account operations."""

from __future__ import annotations

from collections.abc import Callable
from typing import TYPE_CHECKING, Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN
from .quota_reset_watcher import (
    async_check_and_apply_quota_reset,
    async_setup_quota_reset_watcher,
)

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

SERVICE_ROTATE_ACCOUNT = "agy_auth_rotate"
SERVICE_SET_ACCOUNT_ALIAS = "set_account_alias"
SERVICE_CLEAN_AUTH_STORAGE = "clean_auth_storage"
SERVICE_EXPORT_ACCOUNTS = "export_accounts"
SERVICE_CHECK_QUOTA_RESET = "check_quota_reset"
SERVICE_RECHECK_TOS = "recheck_tos"


async def async_register_auth_services(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
) -> None:
    """Register agy-auth powered services on the agy_headless domain."""
    if hass.services.has_service(DOMAIN, SERVICE_ROTATE_ACCOUNT):
        return

    async def _handle_rotate(call: ServiceCall) -> dict[str, Any]:
        entry_id = call.data.get("entry_id")
        force = bool(call.data.get("force", False))
        results: dict[str, Any] = {}
        for eid, rt in iter_runtimes(hass, entry_id):
            results[eid] = await rt.client.async_rotate_account(force=force)
            await rt.quota_coordinator.async_manual_refresh()
        return {"results": results}

    async def _handle_set_alias(call: ServiceCall) -> dict[str, Any]:
        entry_id = call.data.get("entry_id")
        query = str(call.data["query"]).strip()
        raw_alias = call.data.get("alias")
        alias = str(raw_alias).strip() if raw_alias else None
        results: dict[str, Any] = {}
        for eid, rt in iter_runtimes(hass, entry_id):
            results[eid] = await rt.client.async_set_account_alias(query, alias)
            await rt.quota_coordinator.async_manual_refresh()
        return {"results": results}

    async def _handle_clean(call: ServiceCall) -> dict[str, Any]:
        entry_id = call.data.get("entry_id")
        dry_run = bool(call.data.get("dry_run", False))
        results: dict[str, Any] = {}
        for eid, rt in iter_runtimes(hass, entry_id):
            results[eid] = await rt.client.async_clean_auth_storage(dry_run=dry_run)
        return {"results": results}

    async def _handle_export(call: ServiceCall) -> dict[str, Any]:
        entry_id = call.data.get("entry_id")
        queries = call.data.get("queries")
        results: dict[str, Any] = {}
        for eid, rt in iter_runtimes(hass, entry_id):
            results[eid] = await rt.client.async_export_accounts(
                queries=[str(q) for q in queries] if queries else None
            )
        return {"results": results}

    async def _handle_recovery_action(call: ServiceCall) -> None:
        payload = {
            "session_id": str(call.data.get("session_id") or "active").strip(),
            "action": str(call.data["action"]).strip().lower(),
        }
        for _eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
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

    hass.services.async_register(
        DOMAIN,
        SERVICE_ROTATE_ACCOUNT,
        _handle_rotate,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("force", default=False): cv.boolean,
                }
            ),
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_ACCOUNT_ALIAS,
        _handle_set_alias,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("query"): cv.string,
                    vol.Optional("alias"): vol.Any(None, cv.string),
                }
            ),
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_CLEAN_AUTH_STORAGE,
        _handle_clean,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("dry_run", default=False): cv.boolean,
                }
            ),
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_EXPORT_ACCOUNTS,
        _handle_export,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("queries"): vol.All(cv.ensure_list, [cv.string]),
                }
            ),
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )

    async def _handle_check_quota_reset(call: ServiceCall) -> dict[str, Any]:
        return await async_check_and_apply_quota_reset(
            hass,
            iter_runtimes,
            force_apply=bool(call.data.get("force_apply", False)),
        )

    hass.services.async_register(
        DOMAIN,
        SERVICE_CHECK_QUOTA_RESET,
        _handle_check_quota_reset,
        schema=cast(
            Any,
            vol.Schema({vol.Optional("force_apply", default=False): cv.boolean}),
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    async def _handle_recheck_tos(call: ServiceCall) -> dict[str, Any]:
        entry_id = call.data.get("entry_id")
        account = str(call.data["account"]).strip()
        manual_unban = bool(call.data.get("manual_unban", False))
        results: dict[str, Any] = {}
        for eid, rt in iter_runtimes(hass, entry_id):
            results[eid] = await rt.client.async_scrum_request(
                "POST", "api/accounts/tos/recheck", payload={"account": account, "manual_unban": manual_unban}
            )
            await rt.quota_coordinator.async_force_refresh()
            if hasattr(rt.health_coordinator, "async_refresh"):
                await rt.health_coordinator.async_refresh()
        return {"results": results}

    hass.services.async_register(
        DOMAIN,
        SERVICE_RECHECK_TOS,
        _handle_recheck_tos,
        schema=cast(Any, vol.Schema({vol.Optional("entry_id"): cv.string, vol.Required("account"): cv.string, vol.Optional("manual_unban", default=False): cv.boolean})),
        supports_response=SupportsResponse.OPTIONAL,
    )
    async_setup_quota_reset_watcher(hass, iter_runtimes)
