"""Tests for auto-switch cooldowns, pool exhaustion marking, and health-poll deduplication."""

from __future__ import annotations

import asyncio
import importlib.util
import sys
import types
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_coordinator_modules():
    pkg = types.ModuleType("custom_components")
    sub = types.ModuleType("custom_components.agy_headless")
    sub.__path__ = [str(ROOT)]
    sys.modules["custom_components"] = pkg
    sys.modules["custom_components.agy_headless"] = sub

    ha = types.ModuleType("homeassistant")
    ha_core = types.ModuleType("homeassistant.core")
    ha_exc = types.ModuleType("homeassistant.exceptions")
    ha_helpers = types.ModuleType("homeassistant.helpers")
    ha_ir = types.ModuleType("homeassistant.helpers.issue_registry")
    ha_storage = types.ModuleType("homeassistant.helpers.storage")
    ha_uc = types.ModuleType("homeassistant.helpers.update_coordinator")

    class HomeAssistant:
        pass

    class HomeAssistantError(Exception):
        pass

    class Store:
        def __init__(self, hass, version, key):
            self._data = None

        async def async_load(self):
            return self._data

        async def async_save(self, data):
            self._data = data

    class DataUpdateCoordinator:
        def __init__(self, hass, logger, *, name: str, update_interval=None):
            self.hass = hass
            self.data: dict[str, Any] = {}

        def async_set_updated_data(self, data):
            self.data = data

        async def async_refresh(self):
            return None

        def __class_getitem__(cls, item):
            return cls

    class UpdateFailed(Exception):
        pass

    ha_core.HomeAssistant = HomeAssistant
    ha_exc.HomeAssistantError = HomeAssistantError
    ha_ir.IssueSeverity = types.SimpleNamespace(WARNING="warning")
    ha_ir.async_create_issue = lambda *a, **kw: None
    ha_ir.async_delete_issue = lambda *a, **kw: None
    ha_storage.Store = Store
    ha_uc.DataUpdateCoordinator = DataUpdateCoordinator
    ha_uc.UpdateFailed = UpdateFailed

    ha_keys = (
        "homeassistant",
        "homeassistant.core",
        "homeassistant.exceptions",
        "homeassistant.helpers",
        "homeassistant.helpers.issue_registry",
        "homeassistant.helpers.storage",
        "homeassistant.helpers.update_coordinator",
    )
    saved_ha = {k: sys.modules.get(k) for k in ha_keys}
    try:
        sys.modules["homeassistant"] = ha
        sys.modules["homeassistant.core"] = ha_core
        sys.modules["homeassistant.exceptions"] = ha_exc
        sys.modules["homeassistant.helpers"] = ha_helpers
        sys.modules["homeassistant.helpers.issue_registry"] = ha_ir
        sys.modules["homeassistant.helpers.storage"] = ha_storage
        sys.modules["homeassistant.helpers.update_coordinator"] = ha_uc

        for mod_name in ("const", "exceptions", "cache", "client", "coordinator"):
            spec = importlib.util.spec_from_file_location(
                f"custom_components.agy_headless.{mod_name}", ROOT / f"{mod_name}.py"
            )
            assert spec and spec.loader
            mod = importlib.util.module_from_spec(spec)
            sys.modules[f"custom_components.agy_headless.{mod_name}"] = mod
            spec.loader.exec_module(mod)
        return (
            sys.modules["custom_components.agy_headless.cache"],
            sys.modules["custom_components.agy_headless.coordinator"],
        )
    finally:
        for k, orig in saved_ha.items():
            if orig is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = orig


class _DummyBus:
    def __init__(self) -> None:
        self.events: list[tuple[str, dict[str, Any]]] = []

    def async_fire(self, event_type: str, data: dict[str, Any]) -> None:
        self.events.append((event_type, data))


class _DummyClient:
    def __init__(self, switch_result: dict[str, Any] | None = None) -> None:
        self.switch_calls: list[str | None] = []
        self._switch_result = switch_result

    async def async_switch_account(
        self, account: str | None = None, auto_resume: bool | None = None
    ) -> dict[str, Any]:
        self.switch_calls.append(account)
        if self._switch_result is not None:
            return dict(self._switch_result)
        return {"active_account": account}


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


def test_family_sharing_detection_and_propagation() -> None:
    cache_mod, coord_mod = _load_coordinator_modules()
    bus = _DummyBus()
    hass = types.SimpleNamespace(bus=bus, data={})
    pool = cache_mod.AccountPoolCache(
        {
            "fam1_a@example.com": {
                "gemini_rem": 40.0,
                "gemini_weekly_reset": "2026-12-21T23:55:19+00:00",
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "fam1_b@example.com": {
                "gemini_rem": 40.0,
                "gemini_weekly_reset": "2026-12-21T23:55:19+00:00",
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "other@example.com": {
                "gemini_rem": 25.0,
                "gemini_weekly_reset": "2026-12-22T10:00:00+00:00",
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    groups = pool.family_groups()
    assert groups == {"family_1": ["fam1_a@example.com", "fam1_b@example.com"]}
    assert pool.family_siblings("fam1_a@example.com") == {"fam1_b@example.com"}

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
        "active_account": "fam1_a@example.com",
        "accounts": ["fam1_a@example.com", "fam1_b@example.com", "other@example.com"],
        "accounts_count": 3,
        "quota_exhausted": True,
        "tos_healthy": True,
    }

    asyncio.run(coord._maybe_auto_switch(coord.data))
    # Must skip fam1_b (same family) even though it has higher nominal rem (40% vs 25%), and pick other@example.com
    assert client.switch_calls == ["other@example.com"]
    assert pool.export()["fam1_b@example.com"]["quota_exhausted"] is True


def test_family_admin_tos_ban_propagates_to_member_and_ws_snapshot() -> None:
    cache_mod, _ = _load_coordinator_modules()
    pool = cache_mod.AccountPoolCache()
    pool.merge_accounts(
        {
            "admin@example.com": {
                "gemini_rem": 0.0,
                "gemini_weekly_reset": "2026-12-21T23:55:19+00:00",
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "eligible": False,
                "last_checked": 200.0,
            },
            "member@example.com": {
                "gemini_rem": 75.0,
                "gemini_weekly_reset": "2026-12-21T23:55:19+00:00",
                "tos_healthy": True,
                "tos_status": "ok",
                "eligible": True,
                "last_checked": 100.0,
            },
            "healthy@example.com": {
                "gemini_rem": 60.0,
                "gemini_weekly_reset": "2026-12-22T10:00:00+00:00",
                "tos_healthy": True,
                "tos_status": "ok",
                "eligible": True,
                "last_checked": 150.0,
            },
        }
    )
    exported = pool.export()
    assert exported["member@example.com"]["tos_healthy"] is False
    assert exported["member@example.com"]["tos_status"] == "family_tos_ban"
    assert exported["member@example.com"]["tos_source_account"] == "admin@example.com"
    assert exported["member@example.com"]["eligible"] is False
    assert exported["member@example.com"]["gemini_rem"] == 0.0
    assert pool.best_switch_candidate(paid_only=False) == "healthy@example.com"


def test_auto_switch_last_survivor_sharing_and_auth_error_repair() -> None:
    cache_mod, coord_mod = _load_coordinator_modules()
    bus = _DummyBus()
    issues_created: list[str] = []
    ir_mod = sys.modules.get("homeassistant.helpers.issue_registry")
    if ir_mod is not None:
        pass
    exc_mod = sys.modules["custom_components.agy_headless.exceptions"]

    class _AuthFailClient:
        async def async_switch_account(
            self, account: str | None = None, auto_resume: bool | None = None
        ) -> dict[str, Any]:
            raise exc_mod.InvalidAuthError("switch redirected to auth (302)")

    pool = cache_mod.AccountPoolCache(
        {
            "empty@example.com": {
                "gemini_rem": 0.0,
                "tos_healthy": True,
                "eligible": False,
                "quota_exhausted": True,
            },
            "fmseitz98@gmail.com": {
                "gemini_rem": 96.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    peer_qc = types.SimpleNamespace(
        data={"active_account": "fmseitz98@gmail.com", "running": True, "agents_running": 1}
    )
    peer_rt = types.SimpleNamespace(quota_coordinator=peer_qc)
    hass = types.SimpleNamespace(bus=bus, data={"agy_headless": {"ha": peer_rt}})

    # Patch issue registry directly on coordinator module
    coord_mod.ir = types.SimpleNamespace(
        IssueSeverity=types.SimpleNamespace(WARNING="warning"),
        async_create_issue=lambda _h, _d, issue_id, **_kw: issues_created.append(issue_id),
        async_delete_issue=lambda *_a, **_kw: None,
    )

    ok_client = _DummyClient()
    coord = coord_mod.AgyQuotaCoordinator(
        hass,
        entry_id="oracle",
        client=ok_client,
        account_pool=pool,
        auto_switch=True,
        node_name="Oracle VM",
    )
    coord.data = {
        "active_account": "empty@example.com",
        "accounts": ["empty@example.com", "fmseitz98@gmail.com"],
        "accounts_count": 2,
        "quota_exhausted": True,
        "tos_healthy": True,
    }
    asyncio.run(coord._maybe_auto_switch(coord.data))
    assert ok_client.switch_calls == ["fmseitz98@gmail.com"]
    assert coord.last_switch_diagnostics["state"] == "shared_last_survivor"
    assert coord.last_switch_diagnostics["shared_last_survivor"] is True

    # Auth error must set auth_error diagnostic and create a repair issue
    auth_coord = coord_mod.AgyQuotaCoordinator(
        hass,
        entry_id="ha_node",
        client=_AuthFailClient(),
        account_pool=cache_mod.AccountPoolCache(
            {
                "empty@example.com": {"gemini_rem": 0.0, "tos_healthy": True, "eligible": False, "quota_exhausted": True},
                "fmseitz98@gmail.com": {"gemini_rem": 96.0, "tos_healthy": True, "eligible": True, "quota_exhausted": False},
            }
        ),
        auto_switch=True,
        node_name="HA Node",
    )
    auth_coord.data = {
        "active_account": "empty@example.com",
        "accounts": ["empty@example.com", "fmseitz98@gmail.com"],
        "accounts_count": 2,
        "quota_exhausted": True,
        "tos_healthy": True,
    }
    asyncio.run(auth_coord._maybe_auto_switch(auth_coord.data))
    assert auth_coord.last_switch_diagnostics["state"] == "auth_error"
    assert "reauth_ha_node" in issues_created


def test_build_fleet_summary() -> None:
    _load_coordinator_modules()
    ha = types.ModuleType("homeassistant")
    ha_core = types.ModuleType("homeassistant.core")
    ha_core.HomeAssistant = type("HomeAssistant", (), {})  # type: ignore[attr-defined]
    saved_ha = {k: sys.modules.get(k) for k in ("homeassistant", "homeassistant.core")}
    sys.modules["homeassistant"] = ha
    sys.modules["homeassistant.core"] = ha_core
    try:
        spec = importlib.util.spec_from_file_location(
            "custom_components.agy_headless.cluster_ops", ROOT / "cluster_ops.py"
        )
        assert spec and spec.loader
        mod = importlib.util.module_from_spec(spec)
        sys.modules["custom_components.agy_headless.cluster_ops"] = mod
        spec.loader.exec_module(mod)
    finally:
        for k, orig in saved_ha.items():
            if orig is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = orig

    fleet = mod.build_fleet_summary(
        [
            {
                "entry_id": "ha",
                "name": "HA",
                "healthy": True,
                "active_account": "fmseitz98@gmail.com",
                "auto_switch_diagnostics": {"state": "auth_error"},
                "accounts": [
                    {"email": "fmseitz98@gmail.com", "status": "ok", "token_status": "valid", "last_checked": 200},
                    {"email": "old@example.com", "status": "quota_exhausted", "token_status": "expired_refreshable", "available_at": "2099-01-01T00:00:00Z", "last_checked": 200},
                ],
            },
            {
                "entry_id": "oracle",
                "name": "Oracle",
                "healthy": True,
                "active_account": "fmseitz98@gmail.com",
                "auto_switch_diagnostics": {"state": "shared_last_survivor"},
                "accounts": [],
            },
        ]
    )
    assert fleet["nodes_total"] == 2
    assert fleet["nodes_online"] == 2
    assert fleet["healthy_accounts"] == 1
    assert fleet["exhausted_accounts"] == 1
    assert fleet["expired_tokens"] == 1
    assert fleet["shared_accounts"] == {"fmseitz98@gmail.com": ["HA", "Oracle"]}
    assert fleet["auth_error_nodes"] == ["HA"]
    assert fleet["next_reset_email"] == "old@example.com"
