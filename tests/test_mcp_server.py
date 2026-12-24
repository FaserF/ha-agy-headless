"""Unit tests for the opt-in ha-agy-headless Fleet MCP server (/api/agy_headless/mcp)."""

from __future__ import annotations

import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from custom_components.agy_headless.const import (
    CONF_MCP_API_TOKEN,
    CONF_MCP_ENABLED,
    CONF_MCP_READ_ONLY,
    DOMAIN,
)
from custom_components.agy_headless.mcp_server import _resolve_mcp_config
from custom_components.agy_headless.mcp_tools import (
    _device_name,
    build_agy_fleet_mcp_core,
)


def _fake_hass() -> SimpleNamespace:
    client = SimpleNamespace(
        async_switch_account=AsyncMock(
            return_value={"ok": True, "switched_to": "b@example.com"}
        ),
        async_cluster_sync=AsyncMock(return_value={"ok": True}),
        async_restart=AsyncMock(return_value=None),
        async_resume_task=AsyncMock(return_value={"ok": True}),
    )
    rt = SimpleNamespace(
        client=client,
        instance_type="addon",
        device_info=SimpleNamespace(name="HA Node"),
        health_coordinator=SimpleNamespace(
            last_update_success=True,
            async_refresh=AsyncMock(),
            data={
                "node": "ha",
                "reachable": True,
                "state": "idle",
                "running": False,
                "acp_connected": True,
                "version": "1.5.0",
                "active_account": "a@example.com",
            },
        ),
        quota_coordinator=SimpleNamespace(
            async_force_refresh=AsyncMock(),
            async_manual_refresh=AsyncMock(),
            data={
                "active_account": "a@example.com",
                "quota_exhausted": True,
                "tos_healthy": True,
                "account_quotas": {
                    "a@example.com": {
                        "status": "quota_exhausted",
                        "quota_exhausted": True,
                        "gemini_rem": 0.0,
                        "gemini_weekly_rem": 0.0,
                        "available_at": "2099-01-01T00:00:00Z",
                        "last_checked": "2098-12-31T00:00:00Z",
                    },
                    "b@example.com": {
                        "status": "ok",
                        "quota_exhausted": False,
                        "gemini_rem": 0.9,
                        "gemini_weekly_rem": 0.8,
                        "last_checked": "2098-12-31T00:00:00Z",
                    },
                },
            },
        ),
    )
    entry = SimpleNamespace(
        data={
            CONF_MCP_ENABLED: True,
            CONF_MCP_API_TOKEN: "fleet-tok",
            CONF_MCP_READ_ONLY: False,
        },
        options={},
    )
    return SimpleNamespace(
        data={DOMAIN: {"e1": rt}},
        config_entries=SimpleNamespace(async_entries=lambda _d: [entry]),
        services=SimpleNamespace(async_call=AsyncMock()),
    )


@pytest.mark.asyncio
async def test_fleet_mcp_tools_and_switch() -> None:
    hass = _fake_hass()
    cfg = _resolve_mcp_config(hass)  # type: ignore[arg-type]
    assert cfg.enabled is True
    assert cfg.api_token == "fleet-tok"

    core = build_agy_fleet_mcp_core(hass)  # type: ignore[arg-type]
    listed = await core.handle_jsonrpc(
        {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}
    )
    names = {t["name"] for t in listed["result"]["tools"]}  # type: ignore[index]
    assert {
        "agy_fleet_status",
        "agy_fleet_quota_summary",
        "agy_fleet_switch_account",
    } <= names

    status_res = await core.handle_jsonrpc(
        {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {"name": "agy_fleet_status"},
        }
    )
    status_data = json.loads(status_res["result"]["content"][0]["text"])  # type: ignore[index]
    assert status_data["total_nodes"] == 1
    assert status_data["online_nodes"] == 1

    quota_res = await core.handle_jsonrpc(
        {
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {"name": "agy_fleet_quota_summary"},
        }
    )
    quota_data = json.loads(quota_res["result"]["content"][0]["text"])  # type: ignore[index]
    assert quota_data["ready_accounts"] == ["b@example.com"]
    assert quota_data["next_account_ready"]["email"] == "a@example.com"
    assert quota_data["next_account_ready"]["ready_in_minutes"] > 0

    switch_res = await core.handle_jsonrpc(
        {
            "jsonrpc": "2.0",
            "id": 4,
            "method": "tools/call",
            "params": {
                "name": "agy_fleet_switch_account",
                "arguments": {"account_email": "b@example.com", "node": "all"},
            },
        }
    )
    switch_data = json.loads(switch_res["result"]["content"][0]["text"])  # type: ignore[index]
    assert switch_data["ok"] is True
    assert switch_data["results"][0]["node"] == "HA Node"
    assert _device_name(SimpleNamespace(name="Obj Node")) == "Obj Node"
    assert _device_name({"name": "Dict Node"}) == "Dict Node"
    assert _device_name(None) is None

    ro_block = await core.handle_jsonrpc(
        {
            "jsonrpc": "2.0",
            "id": 5,
            "method": "tools/call",
            "params": {
                "name": "agy_fleet_switch_account",
                "arguments": {"account_email": "b@example.com"},
            },
        },
        read_only=True,
    )
    assert ro_block["result"]["isError"] is True  # type: ignore[index]
