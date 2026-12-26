"""Permission services for Antigravity Headless."""

from __future__ import annotations

import logging
from collections.abc import Callable
from typing import Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


async def async_register_permission_services(
    hass: HomeAssistant,
    iter_runtimes: Callable[[HomeAssistant, str | None], list[tuple[str, Any]]],
) -> None:
    """Register agy_headless.list_permissions and agy_headless.respond_permission."""
    if not hass.services.has_service(DOMAIN, "list_permissions"):

        async def _handle_list_permissions(call: ServiceCall) -> dict[str, Any]:
            items: list[dict[str, Any]] = []
            for eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
                try:
                    perms = await rt.client.async_list_permissions()
                    for perm in perms:
                        items.append(
                            {"entry_id": eid, **perm}
                            if isinstance(perm, dict)
                            else {"entry_id": eid, "raw": perm}
                        )
                except Exception as err:  # noqa: BLE001
                    _LOGGER.debug("Failed listing permissions for %s: %s", eid, err)
            return {"permissions": items}

        hass.services.async_register(
            DOMAIN,
            "list_permissions",
            _handle_list_permissions,
            supports_response=SupportsResponse.ONLY,
            schema=cast(Any, vol.Schema({vol.Optional("entry_id"): cv.string})),
        )

    if not hass.services.has_service(DOMAIN, "respond_permission"):

        async def _handle_respond_permission(call: ServiceCall) -> dict[str, Any]:
            targets = iter_runtimes(hass, call.data.get("entry_id"))
            if not targets:
                return {"ok": False, "error": "no_instance"}
            _, rt = targets[0]
            answer = call.data.get("answer")
            return await rt.client.async_respond_permission(
                request_id=str(call.data["request_id"]).strip(),
                decision=str(call.data["decision"]).strip().lower(),
                answer=str(answer) if answer is not None else None,
            )

        hass.services.async_register(
            DOMAIN,
            "respond_permission",
            _handle_respond_permission,
            supports_response=SupportsResponse.OPTIONAL,
            schema=cast(
                Any,
                vol.Schema(
                    {
                        vol.Optional("entry_id"): cv.string,
                        vol.Required("request_id"): cv.string,
                        vol.Required("decision"): vol.In(["allow", "deny", "reply"]),
                        vol.Optional("answer"): cv.string,
                    }
                ),
            ),
        )
