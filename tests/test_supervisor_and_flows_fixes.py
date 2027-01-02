"""Regression tests for Wave B supervisor, options flow, button, select, and sensor fixes."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import frame

from custom_components.agy_headless.button import (
    AgyResumeTaskButton,
    AgySwitchAccountButton,
)
from custom_components.agy_headless.cache import AccountPoolCache
from custom_components.agy_headless.config_flow_options import AgyHeadlessOptionsFlow
from custom_components.agy_headless.const import (
    CONF_API_TOKEN,
    CONF_AUTO_REPLY_ENABLED,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_IDLE_AUTO_REPLY_MINUTES,
    CONF_OMNIROUTE_MODEL,
    CONF_QUOTA_SCAN_INTERVAL,
    DOMAIN,
)
from custom_components.agy_headless.select import AgyAccountSelectEntity
from custom_components.agy_headless.sensor import _compact_subagent_stats
from custom_components.agy_headless.supervisor import AgyFleetSupervisorCoordinator
from custom_components.agy_headless.switch import (
    AgyAutoResumeEntity,
    AgyVectorSyncSwitchEntity,
)
from custom_components.agy_headless.update_headless import AgyHeadlessUpdateEntity


@pytest.mark.asyncio
async def test_options_step_settings_preserves_other_tab_options() -> None:
    entry = SimpleNamespace(
        entry_id="e1",
        data={"instance_type": "remote"},
        options={
            CONF_AUTO_REPLY_ENABLED: True,
            CONF_OMNIROUTE_MODEL: "auto/smart",
            CONF_API_TOKEN: "tok",
        },
    )
    flow = AgyHeadlessOptionsFlow(entry)  # type: ignore[arg-type]
    with patch.object(
        AgyHeadlessOptionsFlow,
        "config_entry",
        new_callable=lambda: property(lambda _self: entry),
    ):
        res = await flow.async_step_settings({CONF_QUOTA_SCAN_INTERVAL: 120})
    assert res["type"] == "create_entry"
    assert res["data"][CONF_QUOTA_SCAN_INTERVAL] == 120
    assert res["data"][CONF_AUTO_REPLY_ENABLED] is True
    assert res["data"][CONF_OMNIROUTE_MODEL] == "auto/smart"


def test_compact_subagent_stats_handles_dicts_and_malformed_numbers() -> None:
    out = _compact_subagent_stats(
        {
            "research": {"calls": "3", "totalTokens": 1200, "costUsd": "0.12345"},
            "bad": {"calls": "nope", "total_tokens": None, "cost_usd": "bad"},
            "flat": 42,
        }
    )
    assert out["research"] == {"calls": 3, "total_tokens": 1200, "cost_usd": 0.1235}
    assert out["bad"] == {"calls": 0, "total_tokens": 0, "cost_usd": 0.0}
    assert out["flat"] == 42


@pytest.mark.asyncio
async def test_supervisor_isolates_node_errors_and_blocks_destructive_reply() -> None:
    events: list[tuple[str, dict]] = []
    rt_bad = SimpleNamespace(
        health_coordinator=SimpleNamespace(data={}),
        quota_coordinator=SimpleNamespace(data={}),
    )
    rt_good = SimpleNamespace(
        health_coordinator=SimpleNamespace(
            data={"waiting_for_user": True, "idle_minutes": 45, "pending_question": "Continue?"}
        ),
        quota_coordinator=SimpleNamespace(data={"quota_exhausted": False}),
        client=SimpleNamespace(async_run_prompt=AsyncMock()),
    )
    hass = SimpleNamespace(
        data={DOMAIN: {"bad": rt_bad, "good": rt_good}},
        config_entries=SimpleNamespace(async_entries=lambda _d: [], async_get_entry=lambda _e: None),
        bus=SimpleNamespace(async_fire=lambda ev, pay: events.append((ev, pay))),
        services=SimpleNamespace(
            has_service=lambda d, s: (d, s) == ("omniroute", "execute_ai_task"),
            async_call=AsyncMock(return_value={"text": "rm -rf /"}),
        ),
    )
    with patch.object(frame, "report_usage", lambda *_a, **_k: None):
        sup = AgyFleetSupervisorCoordinator(hass)  # type: ignore[arg-type]

    orig_supervise = sup._supervise_agy_node

    async def _wrapped(eid, rt, cfg, dry_run):
        if eid == "bad":
            raise RuntimeError("node exploded")
        return await orig_supervise(eid, rt, cfg, dry_run)

    sup._supervise_agy_node = _wrapped  # type: ignore[method-assign]
    res = await sup.async_run_tick(dry_run=False)
    kinds = {a["entry_id"]: a["kind"] for a in res["actions"]}
    assert kinds["bad"] == "supervisor_error"
    assert kinds["good"] == "approval_required"
    rt_good.client.async_run_prompt.assert_not_awaited()
    assert any(ev == f"{DOMAIN}_approval_required" for ev, _ in events)


@pytest.mark.asyncio
async def test_supervisor_paseo_skips_busy_and_checks_dispatch_ok() -> None:
    events: list[tuple[str, dict]] = []
    hass = SimpleNamespace(
        data={DOMAIN: {}},
        config_entries=SimpleNamespace(async_entries=lambda _d: []),
        bus=SimpleNamespace(async_fire=lambda ev, pay: events.append((ev, pay))),
        services=SimpleNamespace(has_service=lambda _d, _s: False),
    )
    with patch.object(frame, "report_usage", lambda *_a, **_k: None):
        sup = AgyFleetSupervisorCoordinator(hass)  # type: ignore[arg-type]
    busy_item = {
        "entry_id": "p1",
        "session_id": "s1",
        "online": True,
        "busy": True,
        "sleeping": False,
        "waiting_for_user": True,
        "idle_minutes": 99,
        "error_text": "HTTP 503",
    }
    assert await sup._supervise_paseo_node(busy_item, {CONF_IDLE_AUTO_REPLY_MINUTES: 10}, False) == []

    fail_item = {
        "entry_id": "p2",
        "session_id": "s2",
        "online": True,
        "busy": False,
        "sleeping": False,
        "error_text": "HTTP 503 unavailable",
        "runtime_obj": SimpleNamespace(client=SimpleNamespace(async_run_prompt=AsyncMock(return_value={"ok": False, "error": "down"}))),
    }
    acts = await sup._supervise_paseo_node(fail_item, {CONF_IDLE_AUTO_REPLY_MINUTES: 10}, False)
    assert acts and acts[0]["error"] == "down"
    assert not any(ev == f"{DOMAIN}_supervisor_healed" for ev, _ in events)
    assert "paseo:p2" not in sup._last_healed_errors


@pytest.mark.asyncio
async def test_button_refuses_excluded_or_banned_fallback_and_checks_ok() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "cur@example.com": {"tos_healthy": True, "quota_exhausted": True, "gemini_rem": 0.0},
            "excl@example.com": {"tos_healthy": True, "quota_exhausted": False, "gemini_rem": 90.0},
            "ban@example.com": {"tos_healthy": False, "tos_status": "tos_violation", "gemini_rem": 0.0},
        }
    )
    entry = SimpleNamespace(entry_id="e1", data={}, options={CONF_EXCLUDED_ACCOUNTS: "excl@example.com"})
    hass = SimpleNamespace(
        data={DOMAIN: {}},
        config_entries=SimpleNamespace(async_entries=lambda _d: [entry], async_get_entry=lambda _e: entry),
    )
    qc = SimpleNamespace(
        hass=hass,
        _entry_id="e1",
        _account_pool=pool,
        _allow_free_accounts=True,
        data={"active_account": "cur@example.com", "accounts": ["cur@example.com", "excl@example.com", "ban@example.com"]},
        emit_account_switched=MagicMock(),
        async_force_refresh=AsyncMock(),
    )
    rt = SimpleNamespace(
        quota_coordinator=qc,
        health_coordinator=SimpleNamespace(data={"unfinished_task_id": "t1"}, async_refresh=AsyncMock()),
        client=SimpleNamespace(
            async_switch_account=AsyncMock(return_value={"ok": False, "error": "nope"}),
            async_resume_task=AsyncMock(return_value={"ok": False, "error": "resume_bad"}),
        ),
        device_info={},
    )
    btn = AgySwitchAccountButton(rt, "e1")  # type: ignore[arg-type]
    btn.hass = hass  # type: ignore[assignment]
    with pytest.raises(HomeAssistantError, match="No eligible non-excluded"):
        await btn.async_press()

    resume_btn = AgyResumeTaskButton(rt, "e1")  # type: ignore[arg-type]
    with pytest.raises(HomeAssistantError, match="resume_bad"):
        await resume_btn.async_press()


@pytest.mark.asyncio
async def test_select_checks_ok_false_and_replaces_stale_quota() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "a@example.com": {"tos_healthy": True, "gemini_rem": 88.0, "eligible": True},
            "b@example.com": {"tos_healthy": True, "gemini_rem": 42.0, "claude_rem": 77.0, "eligible": True},
        }
    )
    qc = SimpleNamespace(
        _entry_id="e1",
        _account_pool=pool,
        data={"active_account": "a@example.com", "gemini_rem": 88.0, "account_quotas": {}},
        update_cached_active_account=MagicMock(),
        emit_account_switched=MagicMock(),
        async_set_updated_data=MagicMock(),
    )
    cli = SimpleNamespace(async_switch_account=AsyncMock(return_value={"ok": False, "error": "fail"}))
    ent = AgyAccountSelectEntity(SimpleNamespace(quota_coordinator=qc, client=cli, device_info={}), "e1")  # type: ignore[arg-type]
    with pytest.raises(HomeAssistantError, match="fail"):
        await ent.async_select_option("b@example.com")
    assert pool.claimed_by_others("e2") == set()

    cli.async_switch_account = AsyncMock(return_value={"ok": True, "active_account": "b@example.com"})
    await ent.async_select_option("b@example.com")
    updated = qc.async_set_updated_data.call_args[0][0]
    assert updated["active_account"] == "b@example.com"
    assert updated["gemini_rem"] == 42.0
    assert updated["claude_rem"] == 77.0


@pytest.mark.asyncio
async def test_switch_ok_false_raises_and_headless_clamps_version() -> None:
    entry = SimpleNamespace(entry_id="e1", data={}, options={})
    hass = SimpleNamespace(config_entries=SimpleNamespace(async_update_entry=MagicMock()))
    qc = SimpleNamespace(data={}, auto_resume_enabled=False, auto_resume_override=None)
    hc = SimpleNamespace(data={"app_version": "2.0.0"}, async_request_refresh=AsyncMock())
    cli = SimpleNamespace(
        async_set_auto_resume=AsyncMock(return_value={"ok": False, "error": "ar_fail"}),
        async_set_vector_sync=AsyncMock(return_value={"ok": False, "error": "vs_fail"}),
    )
    rt = SimpleNamespace(quota_coordinator=qc, health_coordinator=hc, client=cli, device_info={})

    ar = AgyAutoResumeEntity(hass, entry, rt)  # type: ignore[arg-type]
    with pytest.raises(HomeAssistantError, match="ar_fail"):
        await ar.async_turn_on()
    hass.config_entries.async_update_entry.assert_not_called()

    vs = AgyVectorSyncSwitchEntity(hass, entry, rt)  # type: ignore[arg-type]
    with pytest.raises(HomeAssistantError, match="vs_fail"):
        await vs.async_turn_on()
    hass.config_entries.async_update_entry.assert_not_called()

    upd = AgyHeadlessUpdateEntity(rt, "e1")  # type: ignore[arg-type]
    upd._latest_version = "1.5.0"
    assert upd.latest_version == "2.0.0"


@pytest.mark.asyncio
async def test_options_step_accounts_reports_error_when_runtime_missing() -> None:
    entry = SimpleNamespace(entry_id="e1", data={"instance_type": "remote"}, options={})
    flow = AgyHeadlessOptionsFlow(entry)  # type: ignore[arg-type]
    flow.hass = SimpleNamespace(data={DOMAIN: {}})  # type: ignore[assignment]
    with patch.object(
        AgyHeadlessOptionsFlow,
        "config_entry",
        new_callable=lambda: property(lambda _self: entry),
    ):
        res = await flow.async_step_accounts({"login_oauth_json": "{}"})
    assert res["type"] == "form"
    assert res["errors"]["base"] == "cannot_connect"


@pytest.mark.asyncio
async def test_select_alias_reclaim_and_available_plus_supervisor_interval() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "alias@example.com": {"tos_healthy": True, "gemini_rem": 50.0, "eligible": True},
            "real@example.com": {"tos_healthy": True, "gemini_rem": 91.0, "eligible": True},
        }
    )
    qc = SimpleNamespace(
        _entry_id="e1",
        _account_pool=pool,
        last_update_success=False,
        data={"active_account": "a@example.com", "account_quotas": {}},
        update_cached_active_account=MagicMock(),
        emit_account_switched=MagicMock(),
        async_set_updated_data=MagicMock(),
    )
    cli = SimpleNamespace(async_switch_account=AsyncMock(return_value={"ok": True, "active_account": "real@example.com"}))
    ent = AgyAccountSelectEntity(SimpleNamespace(quota_coordinator=qc, client=cli, device_info={}), "e1")  # type: ignore[arg-type]
    assert ent.available is True
    await ent.async_select_option("alias@example.com")
    assert "real@example.com" in pool.claimed_by_others("e2")

    entry = SimpleNamespace(entry_id="e1", data={}, options={"supervisor_enabled": True, "supervisor_interval_seconds": 300})
    hass = SimpleNamespace(
        data={DOMAIN: {}},
        config_entries=SimpleNamespace(async_entries=lambda _d: [entry], async_get_entry=lambda _e: entry),
    )
    with patch.object(frame, "report_usage", lambda *_a, **_k: None):
        sup = AgyFleetSupervisorCoordinator(hass)  # type: ignore[arg-type]
    entry.options["supervisor_interval_seconds"] = 45
    await sup.async_run_tick(dry_run=True)
    assert sup.update_interval.total_seconds() == 45.0
