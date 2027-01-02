"""Diagnostics support for Antigravity Headless."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import (
    CONF_API_TOKEN,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_MCP_API_TOKEN,
    CONF_MCPHUB_API_KEY,
    CONF_MCPHUB_URL,
    CONF_PASEO_API_KEY,
    CONF_PASEO_URL,
    CONF_PREFERRED_DOMAINS,
    CONF_STATUS_URL,
    CONF_SYSTEM_PROMPT,
    DOMAIN,
    LEGACY_CONF_MCPHUB_API_KEY,
)

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

TO_REDACT = {
    CONF_API_TOKEN,
    CONF_MCP_API_TOKEN,
    CONF_MCPHUB_API_KEY,
    LEGACY_CONF_MCPHUB_API_KEY,
    CONF_PASEO_API_KEY,
    CONF_STATUS_URL,
    CONF_MCPHUB_URL,
    CONF_PASEO_URL,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_PREFERRED_DOMAINS,
    CONF_SYSTEM_PROMPT,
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
    "accounts",
    "next_available_account",
    "tos_source_account",
    "tos_appeal_url",
    "appeal_url",
    "family_groups",
    "from_email",
    "to_email",
    "last_switch_from",
    "last_switch_to",
    "account",
    "mac",
    "mac_address",
    "url",
    "base_url",
    "host",
    "webhook_url",
}
ISSUE_KEYS_TO_REDACT = {"node", "error", "appeal_url"}


def _anonymize_email_keyed_maps(data: dict[str, Any]) -> dict[str, Any]:
    """Replace email-keyed account maps with deterministic anonymized keys."""
    out = dict(data)
    for field in ("account_quotas", "accounts_summary"):
        raw = out.get(field)
        if isinstance(raw, dict):
            out[field] = {
                f"account_{idx}": val
                for idx, (_key, val) in enumerate(
                    sorted(raw.items(), key=lambda kv: str(kv[0]).lower())
                )
            }
    return out


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry with secrets redacted."""
    runtime: AgyHeadlessRuntimeData | None = hass.data.get(DOMAIN, {}).get(
        entry.entry_id
    )
    redacted_entry = async_redact_data(
        {"data": dict(entry.data), "options": dict(entry.options)}, TO_REDACT
    )
    if runtime is None:
        return {"entry": redacted_entry, "health": {}, "quota": {}}
    return {
        "entry": redacted_entry,
        "health": async_redact_data(runtime.health_coordinator.data or {}, TO_REDACT),
        "quota": async_redact_data(
            _anonymize_email_keyed_maps(runtime.quota_coordinator.data or {}),
            TO_REDACT,
        ),
    }
