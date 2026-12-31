"""Unit tests for Gemini-first 15% Claude fallback selection and coordinator steering."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.agy_headless.cache_pool import AccountPoolCache
from custom_components.agy_headless.cache_pool_scoring import (
    select_best_candidate_with_family,
)
from custom_components.agy_headless.const import (
    CONF_CLAUDE_FALLBACK_MODEL,
    CONF_CLAUDE_FALLBACK_THRESHOLD,
    DOMAIN,
)
from custom_components.agy_headless.coordinator import AgyQuotaCoordinator


def _acc(
    *,
    g5: float = 0.0,
    gw: float = 0.0,
    c5: float | None = None,
    cw: float | None = None,
    tier: str = "pro",
    g_wk_rst: str | None = None,
    g_h5_rst: str | None = None,
    c_wk_rst: str | None = None,
    c_h5_rst: str | None = None,
    g_exh: bool = False,
    c_exh: bool = False,
) -> dict:
    return {
        "gemini_rem": g5,
        "gemini_weekly_rem": gw,
        "claude_rem": c5,
        "claude_weekly_rem": cw,
        "plan_tier": tier,
        "subscription": tier.title(),
        "tos_healthy": True,
        "eligible": True,
        "quota_exhausted": g_exh and (c_exh or c5 is None),
        "gemini_exhausted": g_exh,
        "claude_exhausted": c_exh,
        "gemini_weekly_reset": g_wk_rst,
        "gemini_reset": g_h5_rst,
        "claude_weekly_reset": c_wk_rst,
        "claude_reset": c_h5_rst,
        "token_status": "ok",
    }


def test_gemini_above_15_beats_claude_100() -> None:
    accounts = {
        "gem@example.com": _acc(g5=20.0, gw=30.0, c5=0.0, cw=0.0),
        "claude@example.com": _acc(g5=10.0, gw=10.0, c5=100.0, cw=100.0),
    }
    em, reason, family = select_best_candidate_with_family(
        accounts, node_priority="normal", claude_fallback_threshold=15.0
    )
    assert em == "gem@example.com"
    assert family == "gemini"
    assert "claude" not in reason


def test_claude_fallback_triggered_at_or_below_15_with_7d_urgent_and_5h_tiebreak() -> None:
    now = 1_800_000_000.0
    accounts = {
        "gemlow@example.com": _acc(g5=15.0, gw=50.0, c5=0.0, cw=0.0),
        "c_late@example.com": _acc(
            g5=0.0, gw=0.0, c5=80.0, cw=80.0, c_wk_rst="2027-01-20T00:00:00+00:00", g_exh=True
        ),
        "c_soon_late5h@example.com": _acc(
            g5=0.0, gw=0.0, c5=60.0, cw=60.0,
            c_wk_rst="2027-01-16T00:00:00+00:00", c_h5_rst="2027-01-15T10:00:00+00:00", g_exh=True,
        ),
        "c_soon_early5h@example.com": _acc(
            g5=0.0, gw=0.0, c5=40.0, cw=40.0,
            c_wk_rst="2027-01-16T00:00:00+00:00", c_h5_rst="2027-01-15T09:00:00+00:00", g_exh=True,
        ),
    }
    em, reason, family = select_best_candidate_with_family(
        accounts, node_priority="normal", claude_fallback_threshold=15.0, now=now
    )
    assert em == "c_soon_early5h@example.com"
    assert family == "claude"
    assert reason.startswith("claude_fallback_")


def test_last_resort_gemini_low_when_no_claude_available() -> None:
    accounts = {
        "gemlow@example.com": _acc(g5=12.0, gw=14.0, c5=3.0, cw=50.0),
        "dead@example.com": _acc(g5=0.0, gw=0.0, c5=0.0, cw=0.0, g_exh=True, c_exh=True),
    }
    em, reason, family = select_best_candidate_with_family(
        accounts, node_priority="normal", claude_fallback_threshold=15.0
    )
    assert em == "gemlow@example.com"
    assert family == "gemini"
    assert reason.startswith("gemini_low_fallback_")


def _make_coord(hass: MagicMock, client: MagicMock, pool: AccountPoolCache) -> AgyQuotaCoordinator:
    coord = AgyQuotaCoordinator.__new__(AgyQuotaCoordinator)
    coord.hass = hass
    coord.client = client
    coord._entry_id = "node1"
    coord._node_name = "Node 1"
    coord._allow_free_accounts = False
    coord._account_pool = pool
    coord._save_pool_cb = None
    coord.auto_switch_override = True
    coord.auto_resume_override = True
    coord._last_active_account = None
    coord._active_model_family = "gemini"
    coord._active_model_override = None
    coord._last_emitted_account = None
    coord._last_switch_event_id = None
    coord._last_auto_switch_ts = 0.0
    coord._last_switched_from = {}
    coord._last_health_exhausted_key = None
    coord.last_switch_diagnostics = {}
    coord.data = {}
    coord._async_save_cache = AsyncMock()  # type: ignore[method-assign]
    return coord


@pytest.mark.asyncio
async def test_coordinator_stays_on_claude_until_exhausted_then_returns_to_gemini() -> None:
    hass = MagicMock()
    hass.bus = MagicMock()
    hass.bus.async_fire = MagicMock()
    entry = SimpleNamespace(
        entry_id="node1",
        data={},
        options={
            CONF_CLAUDE_FALLBACK_THRESHOLD: 15.0,
            CONF_CLAUDE_FALLBACK_MODEL: "claude-sonnet-4-6",
        },
    )
    hass.config_entries.async_entries.return_value = [entry]
    hass.config_entries.async_get_entry.return_value = entry
    hass.data = {DOMAIN: {}}

    pool = AccountPoolCache(
        {
            "a@example.com": _acc(g5=0.0, gw=0.0, c5=80.0, cw=80.0, g_exh=True),
            "b@example.com": _acc(g5=60.0, gw=60.0, c5=0.0, cw=0.0),
        }
    )
    client = MagicMock()
    client.async_switch_account = AsyncMock(return_value={"active_account": "b@example.com"})
    coord = _make_coord(hass, client, pool)
    coord._active_model_family = "claude"
    coord._last_active_account = "a@example.com"

    # Claude at 40% (>5%) -> must STAY on Claude even though b@example.com has 60% Gemini.
    data_stay = {
        "active_account": "a@example.com",
        "active_model_family": "claude",
        "gemini_rem": 0.0,
        "gemini_weekly_rem": 0.0,
        "claude_rem": 40.0,
        "claude_weekly_rem": 40.0,
        "tos_healthy": True,
        "accounts": ["a@example.com", "b@example.com"],
    }
    await coord._maybe_auto_switch(data_stay)
    client.async_switch_account.assert_not_awaited()

    # Claude drops to 4% (<=5%) -> re-evaluate Gemini Priority 1 first, switch to b@example.com.
    data_exh = {**data_stay, "claude_rem": 4.0, "claude_weekly_rem": 4.0}
    with patch.dict(AgyQuotaCoordinator._maybe_auto_switch.__globals__, {"ir": MagicMock()}):
        await coord._maybe_auto_switch(data_exh)
    client.async_switch_account.assert_awaited_once_with(
        "b@example.com",
        auto_resume=True,
        model_family="gemini",
        model_override=None,
        reason="quota_exhausted",
        auto_resume_compact=True,
        auto_resume_compact_kb=150,
    )
    assert coord._active_model_family == "gemini"


@pytest.mark.asyncio
async def test_coordinator_enters_claude_fallback_and_passes_override() -> None:
    hass = MagicMock()
    hass.bus = MagicMock()
    hass.bus.async_fire = MagicMock()
    entry = SimpleNamespace(
        entry_id="node1",
        data={},
        options={
            CONF_CLAUDE_FALLBACK_THRESHOLD: 15.0,
            CONF_CLAUDE_FALLBACK_MODEL: "claude-sonnet-4-6",
        },
    )
    hass.config_entries.async_entries.return_value = [entry]
    hass.config_entries.async_get_entry.return_value = entry
    hass.data = {DOMAIN: {}}

    pool = AccountPoolCache(
        {
            "cur@example.com": _acc(g5=2.0, gw=50.0, c5=0.0, cw=0.0),
            "claude@example.com": _acc(g5=0.0, gw=0.0, c5=70.0, cw=70.0, g_exh=True),
        }
    )
    client = MagicMock()
    client.async_switch_account = AsyncMock(return_value={"active_account": "claude@example.com"})
    coord = _make_coord(hass, client, pool)
    coord._last_active_account = "cur@example.com"
    data = {
        "active_account": "cur@example.com",
        "gemini_rem": 2.0,
        "gemini_weekly_rem": 50.0,
        "claude_rem": 0.0,
        "claude_weekly_rem": 0.0,
        "tos_healthy": True,
        "accounts": ["cur@example.com", "claude@example.com"],
    }
    with patch.dict(AgyQuotaCoordinator._maybe_auto_switch.__globals__, {"ir": MagicMock()}):
        await coord._maybe_auto_switch(data)
    client.async_switch_account.assert_awaited_once_with(
        "claude@example.com",
        auto_resume=True,
        model_family="claude",
        model_override="claude-sonnet-4-6",
        reason="claude_fallback",
        auto_resume_compact=True,
        auto_resume_compact_kb=150,
    )
    assert coord._active_model_family == "claude"
    assert coord._active_model_override == "claude-sonnet-4-6"
    fired = [c for c in hass.bus.async_fire.call_args_list if c.args[0] == f"{DOMAIN}_account_switched"]
    assert len(fired) == 1
    assert fired[0].args[1]["model_family"] == "claude"
    assert fired[0].args[1]["model_override"] == "claude-sonnet-4-6"

