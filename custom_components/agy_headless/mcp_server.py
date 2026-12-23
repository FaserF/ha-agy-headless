"""Opt-in Streamable HTTP MCP endpoint registration for ha-agy-headless (/api/agy_headless/mcp)."""

from __future__ import annotations

from typing import TYPE_CHECKING

from .const import (
    CONF_MCP_API_TOKEN,
    CONF_MCP_ENABLED,
    CONF_MCP_READ_ONLY,
    DOMAIN,
)
from .mcp_tools import build_agy_fleet_mcp_core

try:
    from faserf_ha_templates.mcp_server_base import (  # type: ignore[import-not-found]
        HaMcpConfig,
        async_register_ha_mcp_view,
    )
except ImportError:
    from .mcp_server_base import HaMcpConfig, async_register_ha_mcp_view

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant


def _resolve_mcp_config(hass: HomeAssistant) -> HaMcpConfig:
    """Resolve dynamic MCP configuration from any configured agy_headless entry."""
    for entry in hass.config_entries.async_entries(DOMAIN):
        merged = {**entry.data, **entry.options}
        if merged.get(CONF_MCP_ENABLED):
            return HaMcpConfig(
                enabled=True,
                api_token=str(merged.get(CONF_MCP_API_TOKEN) or "").strip(),
                read_only=bool(merged.get(CONF_MCP_READ_ONLY, False)),
            )
    return HaMcpConfig(enabled=False, api_token="", read_only=False)


def async_setup_mcp_server(hass: HomeAssistant) -> None:
    """Idempotently register the opt-in /api/agy_headless/mcp view."""
    if not hasattr(hass, "http"):
        return
    core = build_agy_fleet_mcp_core(hass)
    async_register_ha_mcp_view(
        hass,
        DOMAIN,
        core,
        lambda: _resolve_mcp_config(hass),
    )
