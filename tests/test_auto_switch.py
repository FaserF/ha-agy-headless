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


def test_low_quota_switch_deferred_while_busy_but_hard_exhaustion_switches() -> None:
    cache_mod, coord_mod = _load_coordinator_modules()
    bus = _DummyBus()
    pool = cache_mod.AccountPoolCache(
        {
            "a@example.com": {
                "gemini_rem": 3.0,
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
    health_coord = types.SimpleNamespace(data={"running": True, "agents_running": 2})
    hass = types.SimpleNamespace(
        bus=bus,
        data={"agy_headless": {"dell": types.SimpleNamespace(health_coordinator=health_coord)}},
    )
    coord = coord_mod.AgyQuotaCoordinator(
        hass,
        entry_id="dell",
        client=client,
        account_pool=pool,
        auto_switch=True,
        node_name="Dell",
    )
    coord.data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "accounts_count": 2,
        "gemini_rem": 3.0,
        "quota_scale": "percent",
        "quota_exhausted": False,
        "tos_healthy": True,
    }

    asyncio.run(coord._maybe_auto_switch(coord.data))
    assert client.switch_calls == []
    assert coord.last_switch_diagnostics["state"] == "deferred_busy"

    # Hard exhaustion still switches immediately even while busy
    coord.data["quota_exhausted"] = True
    asyncio.run(coord._maybe_auto_switch(coord.data))
    assert client.switch_calls == ["b@example.com"]


def test_supervisor_skips_active_resume_and_deduplicates_sticky_errors() -> None:
    import importlib.util
    import sys
    from pathlib import Path

    root = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"
    pkg = types.ModuleType("custom_components")
    sub = types.ModuleType("custom_components.agy_headless")
    sub.__path__ = [str(root)]
    ha = types.ModuleType("homeassistant")
    ha_core = types.ModuleType("homeassistant.core")
    ha_helpers = types.ModuleType("homeassistant.helpers")
    ha_aiohttp = types.ModuleType("homeassistant.helpers.aiohttp_client")
    ha_exc = types.ModuleType("homeassistant.exceptions")
    ha_uc = types.ModuleType("homeassistant.helpers.update_coordinator")

    class _Base:
        def __init__(self, hass, logger, *, name: str, update_interval=None):
            self.hass = hass

        def __class_getitem__(cls, item):
            return cls

    ha_core.HomeAssistant = object
    ha_core.ServiceCall = object
    ha_core.SupportsResponse = types.SimpleNamespace(OPTIONAL="optional")
    ha_aiohttp.async_get_clientsession = lambda _hass: None
    ha_exc.HomeAssistantError = Exception
    ha_uc.DataUpdateCoordinator = _Base

    keys = (
        "custom_components",
        "custom_components.agy_headless",
        "homeassistant",
        "homeassistant.core",
        "homeassistant.exceptions",
        "homeassistant.helpers",
        "homeassistant.helpers.aiohttp_client",
        "homeassistant.helpers.update_coordinator",
        "custom_components.agy_headless.const",
        "custom_components.agy_headless.exceptions",
        "custom_components.agy_headless.agent_supervisor_base",
        "custom_components.agy_headless.on_demand",
        "custom_components.agy_headless.supervisor_paseo",
        "custom_components.agy_headless.supervisor_actions",
        "custom_components.agy_headless.supervisor",
    )
    saved = {k: sys.modules.get(k) for k in keys}
    try:
        sys.modules["custom_components"] = pkg
        sys.modules["custom_components.agy_headless"] = sub
        sys.modules["homeassistant"] = ha
        sys.modules["homeassistant.core"] = ha_core
        sys.modules["homeassistant.exceptions"] = ha_exc
        sys.modules["homeassistant.helpers"] = ha_helpers
        sys.modules["homeassistant.helpers.aiohttp_client"] = ha_aiohttp
        sys.modules["homeassistant.helpers.update_coordinator"] = ha_uc
        for mod_name in ("const", "exceptions", "agent_supervisor_base", "on_demand", "supervisor_paseo", "supervisor_actions", "supervisor"):
            spec = importlib.util.spec_from_file_location(
                f"custom_components.agy_headless.{mod_name}", root / f"{mod_name}.py"
            )
            assert spec and spec.loader
            mod = importlib.util.module_from_spec(spec)
            sys.modules[f"custom_components.agy_headless.{mod_name}"] = mod
            spec.loader.exec_module(mod)
        sup_mod = sys.modules["custom_components.agy_headless.supervisor"]
    finally:
        for k, orig in saved.items():
            if orig is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = orig

    calls: list[tuple[str, dict]] = []

    class _Client:
        async def async_switch_account(self, target, auto_resume=None):
            calls.append(("switch", {"target": target, "auto_resume": auto_resume}))
            return {"ok": True}

        async def async_resume_task(self, conversation_id=None):
            calls.append(("resume", {"conversation_id": conversation_id}))
            return {"ok": True}

        async def async_compact_session(self, sid):
            calls.append(("compact", {"sid": sid}))
            return {"ok": True}

    bus = _DummyBus()
    hass = types.SimpleNamespace(bus=bus, data={}, config_entries=None)
    sup = sup_mod.AgyFleetSupervisorCoordinator(hass)
    rt = types.SimpleNamespace(
        instance_type="remote",
        client=_Client(),
        health_coordinator=types.SimpleNamespace(
            data={
                "running": True,
                "agents_running": 1,
                "active_session_id": "sess-active",
                "active_session_ids": ["sess-active"],
                "last_error": "HTTP 502 Bad Gateway",
            }
        ),
        quota_coordinator=types.SimpleNamespace(
            auto_switch_enabled=True,
            _last_auto_switch_ts=0.0,
            data={
                "active_account": "a@example.com",
                "quota_exhausted": True,
                "account_quotas": {
                    "b@example.com": {"tos_healthy": True, "quota_exhausted": False, "gemini_rem": 0.9}
                },
            },
        ),
    )
    cfg = {"auto_heal_errors": True, "auto_compact_enabled": True, "compact_threshold_pct": 75}
    asyncio.run(sup._supervise_agy_node("dell", rt, cfg, dry_run=False))
    # Active session: switch uses auto_resume=False and NO duplicate/active resume call
    assert calls == [("switch", {"target": "b@example.com", "auto_resume": False})]

    # Once idle with sticky error: heals once, then deduplicates second tick
    calls.clear()
    rt.quota_coordinator.data["quota_exhausted"] = False
    rt.health_coordinator.data = {
        "running": False,
        "agents_running": 0,
        "active_session_id": "sess-idle",
        "active_session_ids": [],
        "last_diagnosis": {"diag_id": "d-1", "summary": "HTTP 502 Bad Gateway"},
    }
    asyncio.run(sup._supervise_agy_node("dell", rt, cfg, dry_run=False))
    asyncio.run(sup._supervise_agy_node("dell", rt, cfg, dry_run=False))
    assert calls == [("resume", {"conversation_id": "sess-idle"})]
