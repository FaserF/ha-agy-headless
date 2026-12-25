"""Tests for Scrum client URL resolution and WebSocket command registration."""

from __future__ import annotations

import aiohttp
import pytest
from homeassistant.core import HomeAssistant

from custom_components.agy_headless.client import AgyHeadlessClient
from custom_components.agy_headless.const import DOMAIN, INSTANCE_TYPE_REMOTE
from custom_components.agy_headless.ws_api import async_register_ws_api


@pytest.mark.asyncio
async def test_client_ingress_api_url() -> None:
    async with aiohttp.ClientSession() as session:
        client = AgyHeadlessClient(
            session,
            INSTANCE_TYPE_REMOTE,
            status_url="http://192.168.1.50:7681/status",
        )
        assert (
            client._ingress_api_url("api/scrum/tasks")
            == "http://192.168.1.50:7681/api/scrum/tasks"
        )


@pytest.mark.asyncio
async def test_ws_scrum_commands_registered() -> None:
    hass = HomeAssistant(".")
    hass.data.setdefault("websocket_api", {})
    async_register_ws_api(hass)
    ws_handlers = hass.data.get("websocket_api", {})
    assert "agy_headless/scrum_state" in ws_handlers
    assert "agy_headless/scrum_action" in ws_handlers
    assert hass.data.get(f"{DOMAIN}_ws_registered") is True
