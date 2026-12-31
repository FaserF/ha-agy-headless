"""Regression tests for Wave 5 config forwarding, router threshold, health, and tier persistence."""

from __future__ import annotations

import inspect
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.agy_headless.client import AgyHeadlessClient
from custom_components.agy_headless.const import DOMAIN, INSTANCE_TYPE_REMOTE
from custom_components.agy_headless.coordinator import AgyQuotaCoordinator
from custom_components.agy_headless.router_service import async_route_task
from custom_components.agy_headless.ws_state import ws_set_account_tier


def test_quota_coordinator_stores_wave5_options() -> None:
    hass = MagicMock()
    hass.loop = None
    client = MagicMock()
    with patch(
        "homeassistant.helpers.update_coordinator.DataUpdateCoordinator.__init__",
        return_value=None,
    ):
        coord = AgyQuotaCoordinator(
            hass,
            "e1",
            client,
            auto_resume=False,
            auto_resume_compact=False,
            auto_resume_compact_kb=250,
            tos_recheck_enabled=False,
            free_tier_scan_interval=7200,
        )
    assert coord.auto_resume_override is False
    assert coord._auto_resume_compact is False
    assert coord._auto_resume_compact_kb == 250
    assert coord._tos_recheck_enabled is False
    assert coord._free_tier_scan_interval == 7200


@pytest.mark.asyncio
async def test_ws_set_account_tier_persists_pool_once() -> None:
    pool = MagicMock()
    save_cb = AsyncMock()
    client1 = MagicMock()
    client1.async_set_account_tier = AsyncMock()
    client2 = MagicMock()
    client2.async_set_account_tier = AsyncMock()
    rt1 = SimpleNamespace(
        quota_coordinator=SimpleNamespace(_account_pool=pool, _save_pool_cb=save_cb),
        client=client1,
    )
    rt2 = SimpleNamespace(
        quota_coordinator=SimpleNamespace(_account_pool=pool, _save_pool_cb=save_cb),
        client=client2,
    )
    hass = SimpleNamespace(data={DOMAIN: {"n1": rt1, "n2": rt2}})
    conn = MagicMock()
    conn.user = SimpleNamespace(is_admin=True)
    msg = {"id": 1, "email": "user@example.com", "plan_tier": "ultra"}

    await inspect.unwrap(ws_set_account_tier)(hass, conn, msg)
    assert pool.set_account_tier.call_count == 2
    save_cb.assert_awaited_once()
    conn.send_result.assert_called_once()


@pytest.mark.asyncio
async def test_router_service_honors_compact_threshold_pct() -> None:
    client = MagicMock()
    client.async_run_prompt = AsyncMock(return_value={"ok": True, "session_id": "s1"})
    client.async_compact_session = AsyncMock(return_value={"ok": True})
    rt = SimpleNamespace(
        client=client,
        health_coordinator=SimpleNamespace(data={"healthy": True}, mark_activity=MagicMock()),
        quota_coordinator=SimpleNamespace(data={}),
    )
    hass = SimpleNamespace(data={DOMAIN: {"n1": rt}})
    best = {
        "entry_id": "n1",
        "name": "Node 1",
        "eligible": True,
        "sleeping": False,
        "context_usage_pct": 55,
        "extra": {"compact_threshold_pct": 50},
    }
    with (
        patch(
            "custom_components.agy_headless.router_service._build_candidates",
            return_value=([MagicMock()], {"n1": ("agy", rt)}),
        ),
        patch(
            "custom_components.agy_headless.router_service.rank_candidates",
            return_value=[best],
        ),
    ):
        await async_route_task(
            hass, {"prompt": "ping", "session_id": "s1", "auto_compact": True}
        )
    client.async_compact_session.assert_awaited_once_with("s1")


@pytest.mark.asyncio
async def test_client_health_preserves_waiting_and_terminal_port() -> None:
    client = AgyHeadlessClient(
        hass=MagicMock(),
        session=MagicMock(),
        instance_type=INSTANCE_TYPE_REMOTE,
        status_url="http://example.invalid:8765/health",
        api_token="tok",
    )
    payload = {
        "version": "1.5.1",
        "port": 7799,
        "waiting_for_user": True,
        "pending_question": "Continue?",
        "pending_permissions_count": 2,
        "waiting_session_ids": ["s1", "s2"],
        "last_error": "boom",
    }
    with patch.object(client, "_get_json", AsyncMock(return_value=payload)):
        health = await client.async_get_health()
    assert health["terminal_port"] == 7799
    assert health["waiting_for_user"] is True
    assert health["pending_question"] == "Continue?"
    assert health["pending_permissions_count"] == 2
    assert health["waiting_session_ids"] == ["s1", "s2"]
    assert health["last_error"] == "boom"
