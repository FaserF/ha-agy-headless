"""Repairs platform for Antigravity Headless re-authentication."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.components.repairs import RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .exceptions import AgyHeadlessError, CannotConnectError, InvalidAuthError


class AgyReauthRepairFlow(RepairsFlow):
    """Repair flow to re-authenticate an Antigravity Headless instance."""

    def __init__(self, entry_id: str) -> None:
        self._entry_id = entry_id

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> Any:
        """Prompt for OAuth JSON or API token to restore authentication."""
        errors: dict[str, str] = {}
        runtime = self.hass.data.get(DOMAIN, {}).get(self._entry_id)
        if runtime is None:
            return self.async_abort(reason="node_unavailable")
        if user_input is not None:
            oauth_json = str(user_input.get("oauth_json") or "").strip()
            try:
                if oauth_json:
                    await runtime.client.async_login_account(oauth_json)
                await runtime.quota_coordinator.async_force_refresh()
            except InvalidAuthError:
                errors["base"] = "invalid_oauth_json" if oauth_json else "invalid_auth"
            except (CannotConnectError, AgyHeadlessError):
                errors["base"] = "cannot_connect"
            else:
                if getattr(runtime.quota_coordinator, "last_update_success", True) is False:
                    errors["base"] = "cannot_connect"
                elif (getattr(runtime.quota_coordinator, "data", None) or {}).get("tos_healthy", True) is False:
                    errors["base"] = "invalid_auth"
                else:
                    ir.async_delete_issue(self.hass, DOMAIN, f"reauth_{self._entry_id}")
                    return self.async_create_entry(data={})

        dev_info = getattr(runtime, "device_info", None)
        node_name = str(
            (dev_info.get("name") if isinstance(dev_info, dict) else None)
            or self._entry_id
        )
        return self.async_show_form(
            step_id="init",
            data_schema=cast(
                Any, vol.Schema({vol.Optional("oauth_json", default=""): str})
            ),
            description_placeholders={
                "node": node_name,
                "terminal_hint": "Open the Antigravity Web Terminal (Ingress or :7681) and run `agy`, or paste OAuth JSON below.",
            },
            errors=errors,
        )


class ConfirmRepairFlow(RepairsFlow):
    """Confirm restarting Home Assistant after an integration update."""

    def __init__(self, data: dict[str, Any] | None = None) -> None:
        self._data = data or {}

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> Any:
        return await self.async_step_confirm(user_input)

    async def async_step_confirm(self, user_input: dict[str, Any] | None = None) -> Any:
        if user_input is not None:
            await self.hass.services.async_call("homeassistant", "restart")
            return self.async_create_entry(title="", data={})
        return self.async_show_form(
            step_id="confirm",
            description_placeholders={
                "domain": str(self._data.get("domain") or DOMAIN),
                "version": str(self._data.get("version") or ""),
            },
        )


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, str | int | float | None] | None
) -> RepairsFlow:
    """Create repair flow for a given issue_id."""
    if issue_id.startswith("restart_required_"):
        return ConfirmRepairFlow(data)
    entry_id = str((data or {}).get("entry_id") or issue_id.removeprefix("reauth_"))
    return AgyReauthRepairFlow(entry_id)
