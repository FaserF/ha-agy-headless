"""Tests for family sharing propagation, TOS bans, last-survivor switching, and fleet summary."""

from __future__ import annotations

import asyncio
import importlib.util
import sys
import types
from typing import Any

from auto_switch_helpers import ROOT, _DummyBus, _DummyClient, _load_coordinator_modules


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
        data={
            "active_account": "fmseitz98@gmail.com",
            "running": True,
            "agents_running": 1,
        }
    )
    peer_rt = types.SimpleNamespace(quota_coordinator=peer_qc)
    hass = types.SimpleNamespace(bus=bus, data={"agy_headless": {"ha": peer_rt}})

    # Patch issue registry directly on coordinator module
    coord_mod.ir = types.SimpleNamespace(
        IssueSeverity=types.SimpleNamespace(WARNING="warning"),
        async_create_issue=lambda _h, _d, issue_id, **_kw: issues_created.append(
            issue_id
        ),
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
                    {
                        "email": "fmseitz98@gmail.com",
                        "status": "ok",
                        "token_status": "valid",
                        "last_checked": 200,
                    },
                    {
                        "email": "old@example.com",
                        "status": "quota_exhausted",
                        "token_status": "expired_refreshable",
                        "available_at": "2099-01-01T00:00:00Z",
                        "last_checked": 200,
                    },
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
