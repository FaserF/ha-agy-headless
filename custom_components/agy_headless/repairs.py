"""Repairs platform for Antigravity Headless re-authentication."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant import data_entry_flow
from homeassistant.components.repairs import RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .exceptions import CannotConnectError, InvalidAuthError


class AgyReauthRepairFlow(RepairsFlow):
    """Repair flow to re-authenticate an Antigravity Headless instance."""

    def __init__(self, entry_id: str) -> None:
        self._entry_id = entry_id

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> data_entry_flow.FlowResult:
        """Prompt for OAuth JSON or API token to restore authentication."""
        errors: dict[str, str] = {}
        runtime = self.hass.data.get(DOMAIN, {}).get(self._entry_id)
        if user_input is not None and runtime is not None:
            oauth_json = str(user_input.get("oauth_json") or "").strip()
            try:
                if oauth_json:
                    await runtime.client.async_login_account(oauth_json)
                await runtime.quota_coordinator.async_force_refresh()
                ir.async_delete_issue(self.hass, DOMAIN, f"reauth_{self._entry_id}")
                return self.async_create_entry(data={})
            except InvalidAuthError:
                errors["base"] = "invalid_auth"
            except CannotConnectError:
                errors["base"] = "cannot_connect"

        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({vol.Optional("oauth_json", default=""): str}),
            errors=errors,
        )


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, str | int | float | None] | None
) -> RepairsFlow:
    """Create repair flow for a given issue_id."""
    entry_id = str((data or {}).get("entry_id") or issue_id.removeprefix("reauth_"))
    return AgyReauthRepairFlow(entry_id)
