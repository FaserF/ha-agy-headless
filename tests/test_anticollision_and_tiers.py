"""Tests for anti-collision switching across buttons/sync, low node priority, and manual tiers."""

from __future__ import annotations

import types
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless import button, cache, cluster_ops
from custom_components.agy_headless.const import (
    CONF_CLUSTER_ENABLED,
    CONF_NODE_PRIORITY,
    DOMAIN,
)


def _acc(tier: str, rem: float = 90.0, **extra) -> dict:
    return {
        "plan_tier": tier,
        "gemini_rem": rem,
        "gemini_weekly_rem": rem,
        "tos_healthy": True,
        "quota_exhausted": False,
        "eligible": True,
        **extra,
    }


def test_manual_tier_override_survives_merge_and_exports() -> None:
    pool = cache.AccountPoolCache({"a@x": _acc("pro", last_checked=100.0)})
    pool.set_account_tier("a@x", "pro_trial", source="manual", updated_at=200.0)
    pool.merge_accounts({"a@x": _acc("pro", last_checked=300.0)})
    assert pool.accounts["a@x"]["plan_tier"] == "pro_trial"
    assert pool.accounts["a@x"]["tier_source"] == "manual"
    exported = pool.export_tier_overrides()
    assert exported["a@x"]["plan_tier"] == "pro_trial"
    assert exported["a@x"]["source"] == "manual"


@pytest.mark.asyncio
async def test_rebalance_low_priority_yields_to_normal_node() -> None:
    pool = cache.AccountPoolCache({"solo@x": _acc("pro")})

    def _rt(name: str, active: str) -> types.SimpleNamespace:
        hc = MagicMock(last_update_success=True, data={"running": False})
        qc = MagicMock(
            data={"active_account": active, "accounts": ["solo@x"]},
            _account_pool=pool,
            _allow_free_accounts=True,
            auto_resume_enabled=True,
            emit_account_switched=MagicMock(),
            _async_save_cache=AsyncMock(),
            async_force_refresh=AsyncMock(),
        )
        client = MagicMock(async_switch_account=AsyncMock(return_value={"active_account": "solo@x"}))
        return types.SimpleNamespace(device_info=types.SimpleNamespace(name=name), health_coordinator=hc, quota_coordinator=qc, client=client)

    oracle = _rt("Oracle", "")
    ha = _rt("HA", "solo@x")
    meta = {
        "oracle": types.SimpleNamespace(entry_id="oracle", data={}, options={CONF_CLUSTER_ENABLED: True, CONF_NODE_PRIORITY: "normal"}),
        "ha": types.SimpleNamespace(entry_id="ha", data={}, options={CONF_CLUSTER_ENABLED: True, CONF_NODE_PRIORITY: "low"}),
    }
    hass = types.SimpleNamespace(
        data={DOMAIN: {"oracle": oracle, "ha": ha}},
        config_entries=types.SimpleNamespace(async_get_entry=lambda eid: meta.get(eid), async_entries=lambda _d: list(meta.values())),
    )
    res = await cluster_ops.async_rebalance_cluster(hass)
    assert res["results"]["oracle"]["to"] == "solo@x"
    assert res["results"]["ha"]["reason"] == "reserved_for_higher_priority"


@pytest.mark.asyncio
async def test_switch_button_avoids_peer_active_and_passes_reason() -> None:
    pool = cache.AccountPoolCache({"a@x": _acc("pro", 95.0), "b@x": _acc("pro", 90.0), "c@x": _acc("pro", 85.0)})
    qc_dell = MagicMock(
        data={"active_account": "a@x", "accounts": ["a@x", "b@x", "c@x"]},
        _account_pool=pool,
        _entry_id="dell",
        _allow_free_accounts=True,
        emit_account_switched=MagicMock(),
        async_force_refresh=AsyncMock(),
    )
    qc_oracle = MagicMock(data={"active_account": "b@x", "accounts": ["a@x", "b@x", "c@x"]})
    rt_dell = types.SimpleNamespace(device_info=types.SimpleNamespace(name="Dell"), quota_coordinator=qc_dell, health_coordinator=MagicMock(data={"running": False}), client=MagicMock(async_switch_account=AsyncMock(return_value={"ok": True})))
    rt_oracle = types.SimpleNamespace(device_info=types.SimpleNamespace(name="Oracle"), quota_coordinator=qc_oracle, health_coordinator=MagicMock(data={"running": False}))
    btn = button.AgySwitchAccountButton(rt_dell, "dell")
    btn.hass = types.SimpleNamespace(
        data={DOMAIN: {"dell": rt_dell, "oracle": rt_oracle}},
        config_entries=types.SimpleNamespace(
            async_get_entry=lambda eid: types.SimpleNamespace(entry_id=eid, data={}, options={CONF_NODE_PRIORITY: "normal"}),
            async_entries=lambda _d: [],
        ),
    )
    await btn.async_press()
    rt_dell.client.async_switch_account.assert_awaited_once_with("c@x", reason="manual_button")
    assert pool.active_claims().get("c@x") == "dell"


@pytest.mark.asyncio
async def test_cluster_sync_sends_ha_claims_and_tiers() -> None:
    pool = cache.AccountPoolCache({"a@x": _acc("pro")})
    pool.claim_account("a@x", "dell", ttl=300.0)
    pool.set_account_tier("a@x", "pro_trial", source="manual")
    client = MagicMock(
        async_cluster_sync=AsyncMock(return_value={"peers_result": {}}),
        async_cluster_accounts_sync=AsyncMock(return_value={"imported": []}),
    )
    rt = types.SimpleNamespace(
        device_info=types.SimpleNamespace(name="Dell"),
        health_coordinator=MagicMock(data={}),
        quota_coordinator=MagicMock(_account_pool=pool, async_force_refresh=AsyncMock()),
        client=client,
    )
    hass = types.SimpleNamespace(
        data={DOMAIN: {"dell": rt}},
        config_entries=types.SimpleNamespace(async_get_entry=lambda eid: types.SimpleNamespace(entry_id=eid, data={}, options={CONF_CLUSTER_ENABLED: True})),
    )
    await cluster_ops.async_sync_cluster_tokens(hass)
    kwargs = client.async_cluster_sync.await_args.kwargs
    assert kwargs["ha_claims"] == {"a@x": "dell"}
    assert kwargs["account_tiers"]["a@x"]["plan_tier"] == "pro_trial"


@pytest.mark.asyncio
async def test_peer_timeout_retains_last_active_account_exclusion() -> None:
    pool = cache.AccountPoolCache({"a@x": _acc("pro", 95.0), "b@x": _acc("pro", 90.0)})
    qc_peer = MagicMock(data={}, _last_active_account="a@x", _account_pool=pool)
    rt_peer = types.SimpleNamespace(
        device_info=types.SimpleNamespace(name="Oracle"),
        health_coordinator=MagicMock(last_update_success=False, data={}),
        quota_coordinator=qc_peer,
        client=MagicMock(async_switch_account=AsyncMock()),
    )
    qc_dell = MagicMock(
        data={"active_account": "b@x", "accounts": ["a@x", "b@x"]},
        _last_active_account="b@x",
        _account_pool=pool,
        _allow_free_accounts=True,
        auto_resume_enabled=True,
        emit_account_switched=MagicMock(),
        _async_save_cache=AsyncMock(),
        async_force_refresh=AsyncMock(),
    )
    rt_dell = types.SimpleNamespace(
        device_info=types.SimpleNamespace(name="Dell"),
        health_coordinator=MagicMock(last_update_success=True, data={"running": False}),
        quota_coordinator=qc_dell,
        client=MagicMock(async_switch_account=AsyncMock(return_value={"active_account": "b@x"})),
    )
    meta = {
        "oracle": types.SimpleNamespace(entry_id="oracle", data={}, options={CONF_CLUSTER_ENABLED: True, CONF_NODE_PRIORITY: "normal"}),
        "dell": types.SimpleNamespace(entry_id="dell", data={}, options={CONF_CLUSTER_ENABLED: True, CONF_NODE_PRIORITY: "high"}),
    }
    hass = types.SimpleNamespace(
        data={DOMAIN: {"oracle": rt_peer, "dell": rt_dell}},
        config_entries=types.SimpleNamespace(async_get_entry=lambda eid: meta.get(eid), async_entries=lambda _d: list(meta.values())),
    )
    usage = cluster_ops.collect_peer_usage(hass, "dell", pool)
    assert "a@x" in usage["peer_active"]
    res = await cluster_ops.async_rebalance_cluster(hass)
    assert res["results"]["oracle"]["skipped"] == "offline"
    assert res["results"]["dell"]["active_account"] == "b@x"
    rt_dell.client.async_switch_account.assert_not_awaited()
