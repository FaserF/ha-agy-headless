"""Tests for opt-in Primary Cluster Server priority across cache, cluster_ops, and ws_admin."""

from __future__ import annotations

import inspect
import types
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless import cache, cluster_ops, ws_admin
from custom_components.agy_headless.const import (
    CONF_CLUSTER_ENABLED,
    CONF_IS_PRIMARY_NODE,
    DOMAIN,
)


def _acc(tier: str, rem: float = 0.9) -> dict:
    return {
        "plan_tier": tier,
        "gemini_rem": rem,
        "gemini_weekly_rem": rem,
        "tos_healthy": True,
        "quota_exhausted": False,
    }


def test_plan_tier_rank_order() -> None:
    """Tier ordering must be Free < Plus < Pro Trial < Pro < Ultra."""
    assert (
        cache.plan_tier_rank("free")
        < cache.plan_tier_rank("plus")
        < cache.plan_tier_rank("pro_trial")
        < cache.plan_tier_rank("pro")
        < cache.plan_tier_rank("ultra")
    )


def test_best_switch_candidate_tier_modes() -> None:
    """Primary picks highest-value tier; non-primary yields top tiers."""
    pool = cache.AccountPoolCache()
    pool._accounts = {
        "plus@example.com": _acc("plus", 0.95),
        "trial@example.com": _acc("pro_trial", 0.95),
        "pro@example.com": _acc("pro", 0.90),
        "ultra@example.com": _acc("ultra", 0.70),
    }
    assert pool.best_switch_candidate(prefer_highest_tier=True) == "ultra@example.com"
    assert pool.best_switch_candidate(prefer_lower_tier=True) == "plus@example.com"


@pytest.mark.asyncio
async def test_rebalance_reserves_sole_account_for_primary_and_skips_disabled() -> None:
    """Primary claims highest tier & sole survivor; cluster_enabled=False nodes are skipped."""
    pool = cache.AccountPoolCache()
    pool._accounts = {"solo@example.com": _acc("pro", 0.9)}

    def _mk_rt(name: str, active: str) -> types.SimpleNamespace:
        hc = MagicMock()
        hc.last_update_success = True
        hc.data = {"running": False}
        qc = MagicMock()
        qc.data = {"active_account": active, "accounts": ["solo@example.com"]}
        qc._account_pool = pool
        qc._allow_free_accounts = True
        qc.auto_resume_enabled = True
        qc.emit_account_switched = MagicMock()
        qc.async_force_refresh = AsyncMock()
        client = MagicMock()
        client.async_switch_account = AsyncMock(
            return_value={"active_account": "solo@example.com"}
        )
        return types.SimpleNamespace(
            device_info=types.SimpleNamespace(name=name),
            health_coordinator=hc,
            quota_coordinator=qc,
            client=client,
        )

    dell = _mk_rt("Dell Worker", "solo@example.com")
    oracle = _mk_rt("Oracle VM", "")
    pixel = _mk_rt("Pixel Android", "")
    entries_meta = {
        "dell": types.SimpleNamespace(
            entry_id="dell",
            data={},
            options={CONF_CLUSTER_ENABLED: True, CONF_IS_PRIMARY_NODE: True},
        ),
        "oracle": types.SimpleNamespace(
            entry_id="oracle",
            data={},
            options={CONF_CLUSTER_ENABLED: True, CONF_IS_PRIMARY_NODE: False},
        ),
        "pixel": types.SimpleNamespace(
            entry_id="pixel",
            data={},
            options={CONF_CLUSTER_ENABLED: False, CONF_IS_PRIMARY_NODE: False},
        ),
    }
    hass = types.SimpleNamespace(
        data={DOMAIN: {"dell": dell, "oracle": oracle, "pixel": pixel}},
        config_entries=types.SimpleNamespace(
            async_get_entry=lambda eid: entries_meta.get(eid)
        ),
    )

    res = await cluster_ops.async_rebalance_cluster(hass)
    assert res["results"]["dell"]["active_account"] == "solo@example.com"
    assert res["results"]["oracle"]["reason"] == "reserved_for_primary"
    assert res["results"]["oracle"]["reserved_for_primary"] is True
    assert "pixel" not in res["results"]


@pytest.mark.asyncio
async def test_ws_admin_enforces_single_primary_node() -> None:
    """Enabling is_primary_node clears it on all other entries."""
    e1 = types.SimpleNamespace(
        entry_id="n1",
        title="Dell Worker",
        data={},
        options={CONF_IS_PRIMARY_NODE: True},
    )
    e2 = types.SimpleNamespace(
        entry_id="n2", title="Oracle VM", data={}, options={CONF_IS_PRIMARY_NODE: False}
    )
    meta = {"n1": e1, "n2": e2}

    def _update(entry: types.SimpleNamespace, **kwargs: object) -> None:
        if "options" in kwargs:
            entry.options = dict(kwargs["options"])  # type: ignore[arg-type]

    hass = types.SimpleNamespace(
        data={DOMAIN: {"n1": MagicMock(), "n2": MagicMock()}},
        config_entries=types.SimpleNamespace(
            async_get_entry=lambda eid: meta.get(eid),
            async_update_entry=_update,
        ),
    )
    conn = MagicMock()
    await inspect.unwrap(ws_admin.ws_node_settings_set)(
        hass, conn, {"id": 1, "entry_id": "n2", "patch": {CONF_IS_PRIMARY_NODE: True}}
    )
    assert e2.options[CONF_IS_PRIMARY_NODE] is True
    assert e1.options[CONF_IS_PRIMARY_NODE] is False
