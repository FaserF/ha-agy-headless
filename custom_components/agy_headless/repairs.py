"""Repairs platform for Antigravity Headless re-authentication."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.components.repairs import RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .exceptions import CannotConnectError, InvalidAuthError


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
                ir.async_delete_issue(self.hass, DOMAIN, f"reauth_{self._entry_id}")
                return self.async_create_entry(data={})
            except InvalidAuthError:
                errors["base"] = "invalid_oauth_json" if oauth_json else "invalid_auth"
            except CannotConnectError:
                errors["base"] = "cannot_connect"

        return self.async_show_form(
            step_id="init",
            data_schema=cast(
                Any, vol.Schema({vol.Optional("oauth_json", default=""): str})
            ),
            description_placeholders={
                "terminal_hint": "Open the Antigravity Web Terminal (Ingress or :7681) and run `agy`, or paste OAuth JSON below."
            },
            errors=errors,
        )


class ConfirmRepairFlow(RepairsFlow):
    """Confirm restarting Home Assistant after an integration update."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> Any:
        return await self.async_step_confirm(user_input)

    async def async_step_confirm(self, user_input: dict[str, Any] | None = None) -> Any:
        if user_input is not None:
            await self.hass.services.async_call("homeassistant", "restart")
            return self.async_create_entry(title="", data={})
        return self.async_show_form(step_id="confirm")


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, str | int | float | None] | None
) -> RepairsFlow:
    """Create repair flow for a given issue_id."""
    if issue_id.startswith("restart_required_"):
        return ConfirmRepairFlow()
    entry_id = str((data or {}).get("entry_id") or issue_id.removeprefix("reauth_"))
    return AgyReauthRepairFlow(entry_id)
