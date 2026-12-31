"""Diagnostics support for Antigravity Headless."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import (
    CONF_API_TOKEN,
    CONF_MCP_API_TOKEN,
    CONF_MCPHUB_API_KEY,
    CONF_PASEO_API_KEY,
    DOMAIN,
)

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

TO_REDACT = {
    CONF_API_TOKEN,
    CONF_MCP_API_TOKEN,
    CONF_MCPHUB_API_KEY,
    CONF_PASEO_API_KEY,
    "access_token",
    "refresh_token",
    "token",
    "api_key",
    "github_token",
    "oauth_json",
    "login_oauth_json",
    "password",
    "secret",
    "webhook_secret",
    "encryption_key",
    "infisical_token",
    "authorization",
    "email",
    "active_account",
    "mac",
    "mac_address",
    "url",
    "base_url",
    "host",
    "webhook_url",
}
ISSUE_KEYS_TO_REDACT = {"node", "error"}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry with secrets redacted."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    return {
        "entry": async_redact_data(
            {"data": dict(entry.data), "options": dict(entry.options)}, TO_REDACT
        ),
        "health": async_redact_data(runtime.health_coordinator.data or {}, TO_REDACT),
        "quota": async_redact_data(runtime.quota_coordinator.data or {}, TO_REDACT),
    }
