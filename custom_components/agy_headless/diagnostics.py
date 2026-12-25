"""Diagnostics support for Antigravity Headless."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import CONF_API_TOKEN, DOMAIN

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

TO_REDACT = {
    CONF_API_TOKEN,
    "access_token",
    "refresh_token",
    "token",
    "encryption_key",
    "infisical_token",
}
ISSUE_KEYS_TO_REDACT = {"node"}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry with secrets redacted."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    return {
        "entry": async_redact_data(
            {"data": dict(entry.data), "options": dict(entry.options)}, TO_REDACT
        ),
        "health": runtime.health_coordinator.data,
        "quota": async_redact_data(runtime.quota_coordinator.data or {}, TO_REDACT),
    }
