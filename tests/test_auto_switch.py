"""Tests for auto-switch cooldowns, pool exhaustion marking, and health-poll deduplication."""

from __future__ import annotations

import asyncio
import types

from auto_switch_helpers import _DummyBus, _DummyClient, _load_coordinator_modules


def test_mark_account_status_and_known_quota_preference() -> None:
    cache_mod, _ = _load_coordinator_modules()
    pool = cache_mod.AccountPoolCache(
        {
            "unknown@example.com": {
                "gemini_rem": None,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "known@example.com": {
                "gemini_rem": 50.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    assert pool.best_switch_candidate() == "known@example.com"
    pool.mark_account_status(
        "known@example.com", quota_exhausted=True, tos_status="rate_limited", now=1000.0
    )
    assert pool.export()["known@example.com"]["quota_exhausted"] is True
    assert pool.best_switch_candidate() == "unknown@example.com"


def test_auto_switch_marks_old_exhausted_and_respects_cooldown() -> None:
    cache_mod, coord_mod = _load_coordinator_modules()
    bus = _DummyBus()
    hass = types.SimpleNamespace(bus=bus, data={})
    pool = cache_mod.AccountPoolCache(
        {
            "a@example.com": {
                "gemini_rem": 100.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "b@example.com": {
                "gemini_rem": 80.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "c@example.com": {
                "gemini_rem": 60.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    client = _DummyClient()
    coord = coord_mod.AgyQuotaCoordinator(
        hass,
        entry_id="oracle",
        client=client,
        account_pool=pool,
        auto_switch=True,
        node_name="Oracle VM",
    )
    coord.data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com", "c@example.com"],
        "accounts_count": 3,
        "quota_exhausted": True,
        "tos_healthy": True,
    }

    asyncio.run(coord._maybe_auto_switch(coord.data))
    assert client.switch_calls == ["b@example.com"]
    assert pool.export()["a@example.com"]["quota_exhausted"] is True
    assert len([e for e in bus.events if e[0] == "agy_headless_account_switched"]) == 1

    # Immediate second exhaustion within cooldown must NOT switch again
    coord.data["quota_exhausted"] = True
    asyncio.run(coord._maybe_auto_switch(coord.data))
    assert client.switch_calls == ["b@example.com"]


def test_notify_local_exhaustion_deduplicates_sticky_health_poll() -> None:
    cache_mod, coord_mod = _load_coordinator_modules()
    bus = _DummyBus()
    hass = types.SimpleNamespace(bus=bus, data={})
    pool = cache_mod.AccountPoolCache(
        {
            "a@example.com": {
                "gemini_rem": 100.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "b@example.com": {
                "gemini_rem": 80.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    client = _DummyClient()
    coord = coord_mod.AgyQuotaCoordinator(
        hass,
        entry_id="oracle",
        client=client,
        account_pool=pool,
        auto_switch=True,
        node_name="Oracle VM",
    )
    coord.data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "accounts_count": 2,
        "quota_exhausted": False,
        "tos_healthy": True,
    }

    health = {
        "quota_exhausted": True,
        "tos_status": "rate_limited",
        "quota_exhausted_source": "local_logs",
    }
    asyncio.run(coord.async_notify_local_exhaustion(health))
    assert client.switch_calls == ["b@example.com"]

    # Repeated sticky health poll for the same source within cooldown is ignored
    asyncio.run(coord.async_notify_local_exhaustion(health))
    assert client.switch_calls == ["b@example.com"]


def test_auto_switch_suppresses_event_when_backend_does_not_change_account() -> None:
    cache_mod, coord_mod = _load_coordinator_modules()
    bus = _DummyBus()
    hass = types.SimpleNamespace(bus=bus, data={})
    pool = cache_mod.AccountPoolCache(
        {
            "a@example.com": {
                "gemini_rem": 100.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "b@example.com": {
                "gemini_rem": 80.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    client = _DummyClient(switch_result={"active_account": "a@example.com"})
    coord = coord_mod.AgyQuotaCoordinator(
        hass,
        entry_id="oracle",
        client=client,
        account_pool=pool,
        auto_switch=True,
        node_name="Oracle VM",
    )
    coord.data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "accounts_count": 2,
        "quota_exhausted": True,
        "tos_healthy": True,
    }

    asyncio.run(coord._maybe_auto_switch(coord.data))
    assert client.switch_calls == ["b@example.com"]
    assert not [e for e in bus.events if e[0] == "agy_headless_account_switched"]
