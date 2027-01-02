"""Regression tests for Wave F2 backend P0/P1 audit fixes."""

from __future__ import annotations

import json
from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.agy_headless import (
    binary_sensor,
    diagnostics,
    mcp_tools_fleet,
    on_demand,
    repairs,
    router_service,
    supervisor_paseo,
)
from custom_components.agy_headless.const import (
    CONF_COMPACT_THRESHOLD_PCT,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_IDLE_STOP_ENABLED,
    CONF_IDLE_STOP_MINUTES,
    CONF_KEEP_AWAKE,
    CONF_MCPHUB_URL,
    CONF_ON_DEMAND_ENABLED,
    CONF_PASEO_URL,
    CONF_STARTUP_GRACE_MINUTES,
    CONF_STATUS_URL,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
)
from custom_components.agy_headless.coordinator_health import AgyHealthCoordinator


@pytest.mark.asyncio
async def test_diagnostics_redacts_urls_and_email_keyed_maps() -> None:
    entry = SimpleNamespace(
        entry_id="e1",
        data={
            CONF_STATUS_URL: "http://private.local/status",
            CONF_MCPHUB_URL: "http://mcphub.local",
            CONF_PASEO_URL: "http://paseo.local",
            CONF_EXCLUDED_ACCOUNTS: ["secret@example.com"],
        },
        options={},
    )
    # Missing runtime must not crash with KeyError.
    empty_hass = SimpleNamespace(data={DOMAIN: {}})
    res_empty = await diagnostics.async_get_config_entry_diagnostics(
        empty_hass, entry  # type: ignore[arg-type]
    )
    assert res_empty["health"] == {} and res_empty["quota"] == {}
    assert "private.local" not in json.dumps(res_empty)

    rt = SimpleNamespace(
        health_coordinator=SimpleNamespace(data={"appeal_url": "https://appeal.example"}),
        quota_coordinator=SimpleNamespace(
            data={
                "active_account": "alice@example.com",
                "accounts": ["alice@example.com", "bob@example.com"],
                "account_quotas": {
                    "alice@example.com": {"gemini_rem": 50},
                    "bob@example.com": {"gemini_rem": 80},
                },
                "accounts_summary": {"alice@example.com": "ok"},
                "tos_appeal_url": "https://tos.example",
            }
        ),
    )
    hass = SimpleNamespace(data={DOMAIN: {"e1": rt}})
    res = await diagnostics.async_get_config_entry_diagnostics(hass, entry)  # type: ignore[arg-type]
    dumped = json.dumps(res)
    assert "alice@example.com" not in dumped
    assert "bob@example.com" not in dumped
    assert "private.local" not in dumped
    assert "mcphub.local" not in dumped
    assert "paseo.local" not in dumped
    assert "tos.example" not in dumped
    assert "appeal.example" not in dumped
    assert list(res["quota"]["account_quotas"].keys()) == ["account_0", "account_1"]
    assert list(res["quota"]["accounts_summary"].keys()) == ["account_0"]
    assert "appeal_url" in diagnostics.ISSUE_KEYS_TO_REDACT


def test_coordinator_health_dedups_numeric_ids() -> None:
    fired: list[tuple[str, dict[str, Any]]] = []
    coord = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    coord.hass = SimpleNamespace(bus=SimpleNamespace(async_fire=lambda ev, d: fired.append((ev, d))))  # type: ignore[assignment]
    coord._entry_id = "e1"
    coord._last_diagnosis_id = None
    coord._last_task_summary = None
    coord._last_routine_triggered_at = None
    coord._last_switch_event_id = None
    coord._last_reauth_event_id = None
    coord._last_recovery_incident_id = None

    payload = {
        "last_diagnosis": {"diag_id": 42, "msg": "boom"},
        "last_auth_issue": {"event_id": 7, "status": "reauth"},
        "recovery_status": {"last_recovery_escalation": {"incident_id": 99}},
    }
    coord._emit_proactive_events(payload)  # baseline
    assert fired == []
    coord._emit_proactive_events(payload)  # numeric int matches stored str
    assert fired == []
    coord._emit_proactive_events(
        {
            "last_diagnosis": {"diag_id": 43, "msg": "new"},
            "last_auth_issue": {"event_id": 8, "status": "reauth"},
            "recovery_status": {"last_recovery_escalation": {"incident_id": 100}},
        }
    )
    assert [ev for ev, _ in fired] == [
        f"{DOMAIN}_failure_diagnosed",
        f"{DOMAIN}_reauth_required",
        f"{DOMAIN}_recovery_escalation",
    ]


@pytest.mark.asyncio
async def test_coordinator_health_swallows_pending_cache_save_error() -> None:
    coord = AgyHealthCoordinator.__new__(AgyHealthCoordinator)
    coord.hass = SimpleNamespace(data={DOMAIN: {}}, bus=SimpleNamespace(async_fire=MagicMock()))  # type: ignore[assignment]
    coord._entry_id = "e1"
    coord._last_diagnosis_id = None
    coord._last_task_summary = None
    coord._last_routine_triggered_at = None
    coord._last_switch_event_id = None
    coord._last_reauth_event_id = None
    coord._last_recovery_incident_id = None
    coord.last_started_ts = None
    coord.last_activity_ts = None
    coord._pending_cache_save_qc = SimpleNamespace(
        _async_save_cache=AsyncMock(side_effect=OSError("disk full"))
    )
    coord.client = SimpleNamespace(
        async_get_health=AsyncMock(return_value={"reachable": True})
    )  # type: ignore[assignment]
    data = await coord._async_update_data()
    assert data["reachable"] is True


def test_binary_sensor_attention_required_checks_permissions_and_waiting_ids() -> None:
    desc = next(d for d in binary_sensor.BINARY_SENSORS if d.key == "attention_required")
    assert desc.value_fn({"pending_permissions_count": 1}) is True
    assert desc.value_fn({"waiting_session_ids": ["s1"]}) is True
    assert desc.value_fn({"pending_permissions_count": 0, "waiting_session_ids": []}) is False


@pytest.mark.asyncio
async def test_repairs_keeps_issue_on_failed_refresh_and_sets_placeholders() -> None:
    qc = SimpleNamespace(
        last_update_success=False,
        data={"tos_healthy": True},
        async_force_refresh=AsyncMock(),
    )
    rt = SimpleNamespace(
        device_info={"name": "Dell Node"},
        client=SimpleNamespace(async_login_account=AsyncMock()),
        quota_coordinator=qc,
    )
    flow = repairs.AgyReauthRepairFlow("e1")
    flow.hass = SimpleNamespace(data={DOMAIN: {"e1": rt}})
    with patch("custom_components.agy_headless.repairs.ir.async_delete_issue") as del_mock:
        res = await flow.async_step_init(user_input={})
        assert res["type"] == "form"
        assert res["errors"]["base"] == "cannot_connect"
        assert res["description_placeholders"]["node"] == "Dell Node"
        del_mock.assert_not_called()

        qc.last_update_success = True
        qc.data = {"tos_healthy": False}
        res2 = await flow.async_step_init(user_input={})
        assert res2["type"] == "form"
        assert res2["errors"]["base"] == "invalid_auth"
        del_mock.assert_not_called()

    confirm = repairs.ConfirmRepairFlow({"domain": DOMAIN, "version": "1.9.0"})
    res_c = await confirm.async_step_confirm(user_input=None)
    assert res_c["description_placeholders"] == {"domain": DOMAIN, "version": "1.9.0"}


@pytest.mark.asyncio
async def test_router_service_auto_wake_false_wake_fail_and_quota_scale() -> None:
    assert router_service._normalize_quota_pct({"gemini_rem": 0.42, "quota_scale": "fraction"}) == pytest.approx(42.0)
    assert router_service._normalize_quota_pct({"gemini_rem": 0.5, "gemini_rem_pct": 88.0}) == 88.0

    sleeping_rt = SimpleNamespace(
        instance_type=INSTANCE_TYPE_ADDON,
        device_info={"name": "Sleepy"},
        client=SimpleNamespace(
            _instance_type=INSTANCE_TYPE_ADDON,
            async_compact_session=AsyncMock(),
            async_run_prompt=AsyncMock(return_value={"ok": True}),
        ),
        health_coordinator=SimpleNamespace(
            last_update_success=False,
            data={"reachable": False, "state": "sleeping_idle", "active_session_id": "s1"},
            mark_activity=MagicMock(),
        ),
        quota_coordinator=SimpleNamespace(data={"gemini_rem": 90, "context_usage_pct": 60}),
    )
    entry = SimpleNamespace(entry_id="e1", data={}, options={CONF_COMPACT_THRESHOLD_PCT: 50})
    hass = SimpleNamespace(
        data={DOMAIN: {"e1": sleeping_rt}},
        config_entries=SimpleNamespace(
            async_entries=lambda d: [entry] if d == DOMAIN else []
        ),
        services=SimpleNamespace(
            has_service=lambda _d, _n: True,
            async_call=AsyncMock(return_value={"ok": False, "error": "wol_failed"}),
        ),
    )

    res_no_wake = await router_service.async_route_task(
        hass, {"prompt": "hi", "auto_wake": False}  # type: ignore[arg-type]
    )
    assert res_no_wake["ok"] is False and res_no_wake["error"] == "no_candidates"

    with patch(
        "custom_components.agy_headless.router_service.async_ensure_addon_running",
        AsyncMock(return_value={"ok": False, "error": "boot_timeout"}),
    ):
        res_fail_wake = await router_service.async_route_task(
            hass, {"prompt": "hi", "auto_wake": True}  # type: ignore[arg-type]
        )
    assert res_fail_wake["ok"] is False and res_fail_wake["error"] == "boot_timeout"
    sleeping_rt.client.async_run_prompt.assert_not_awaited()


@pytest.mark.asyncio
async def test_on_demand_guards_failed_start_stop_stale_health_and_exact_match() -> None:
    rt_addon = SimpleNamespace(
        instance_type=INSTANCE_TYPE_ADDON,
        device_info={"name": "Antigravity Headless"},
        client=SimpleNamespace(
            _instance_type=INSTANCE_TYPE_ADDON,
            _addon_slug="antigravity-headless",
            async_start_addon=AsyncMock(return_value={"ok": False, "error": "timeout"}),
            async_stop_addon=AsyncMock(return_value={"ok": False, "error": "busy"}),
        ),
        health_coordinator=SimpleNamespace(
            last_update_success=False,
            data={"running": False, "addon_state": "started"},
            mark_started=MagicMock(),
            mark_activity=MagicMock(),
            async_refresh=AsyncMock(),
        ),
    )
    entry = SimpleNamespace(
        entry_id="e_addon",
        data={},
        options={
            CONF_ON_DEMAND_ENABLED: True,
            CONF_IDLE_STOP_ENABLED: True,
            CONF_IDLE_STOP_MINUTES: 1,
            CONF_STARTUP_GRACE_MINUTES: 0,
            CONF_KEEP_AWAKE: False,
        },
    )
    hass = SimpleNamespace(
        data={DOMAIN: {"e_addon": rt_addon}},
        config_entries=SimpleNamespace(
            async_get_entry=lambda eid: entry if eid == "e_addon" else None
        ),
        bus=SimpleNamespace(async_fire=MagicMock()),
    )

    res_start = await on_demand.async_ensure_addon_running(hass, "e_addon", rt_addon)  # type: ignore[arg-type]
    assert res_start["ok"] is False
    rt_addon.health_coordinator.mark_started.assert_not_called()
    hass.bus.async_fire.assert_not_called()

    res_stop = await on_demand.async_stop_addon_node(hass, "e_addon", rt_addon, force=True)  # type: ignore[arg-type]
    assert res_stop["ok"] is False
    hass.bus.async_fire.assert_not_called()

    # Stale health (last_update_success=False) skips idle auto-stop.
    assert await on_demand.async_maybe_auto_stop_idle_addon(hass, "e_addon", rt_addon) is None  # type: ignore[arg-type]

    # Exact match beats substring ambiguity.
    rt_addon2 = SimpleNamespace(
        instance_type=INSTANCE_TYPE_ADDON,
        device_info={"name": "Antigravity Headless Backup"},
        client=SimpleNamespace(_instance_type=INSTANCE_TYPE_ADDON, _addon_slug="headless-bak"),
        health_coordinator=SimpleNamespace(data={"node": "ha-bak"}),
    )
    hass.data[DOMAIN]["e_addon2"] = rt_addon2
    assert on_demand.find_addon_runtime(hass, "headless") is None  # type: ignore[arg-type]
    found_exact = on_demand.find_addon_runtime(hass, "antigravity-headless")  # type: ignore[arg-type]
    assert found_exact is not None and found_exact[0] == "e_addon"


def test_aggregate_fleet_quota_excludes_banned_dedups_case_and_prefers_5h() -> None:
    rt = SimpleNamespace(
        device_info={"name": "Node1"},
        health_coordinator=SimpleNamespace(data={"node": "n1", "running": False}),
        quota_coordinator=SimpleNamespace(
            data={
                "active_account": "Alice@example.com",
                "account_quotas": {
                    "Alice@example.com": {
                        "status": "quota_exhausted",
                        "quota_exhausted": True,
                        "tos_healthy": True,
                        "gemini_rem": 0,
                        "gemini_weekly_rem": 60,
                        "quota_scale": "percent",
                        "gemini_reset": "2099-01-01T05:00:00Z",
                        "gemini_weekly_reset": "2099-01-07T00:00:00Z",
                        "last_checked": 200,
                    },
                    "alice@example.com": {
                        "status": "ok",
                        "gemini_rem": 100,
                        "last_checked": 100,
                    },
                    "banned@example.com": {
                        "status": "tos_violation",
                        "tos_healthy": False,
                        "quota_exhausted": True,
                        "available_at": "2099-01-01T00:01:00Z",
                    },
                },
            }
        ),
    )
    hass = SimpleNamespace(data={DOMAIN: {"e1": rt}})
    with patch.object(
        mcp_tools_fleet, "_iter_runtimes", lambda _h, _eid=None: [("e1", rt)]
    ):
        agg = mcp_tools_fleet._aggregate_fleet_quota(hass)  # type: ignore[arg-type]
    assert len(agg["accounts"]) == 2
    assert agg["next_account_ready"]["email"] == "Alice@example.com"
    assert agg["next_account_ready"]["ready_at_iso"] == "2099-01-01T05:00:00Z"
    banned = next(a for a in agg["accounts"] if a["email"] == "banned@example.com")
    assert banned["ready_at_iso"] is None


@pytest.mark.asyncio
async def test_supervisor_paseo_defaults_ok_and_no_duplicate_create_on_error() -> None:
    cand_ok = {
        "runtime_obj": SimpleNamespace(
            client=SimpleNamespace(
                async_create_agent=AsyncMock(return_value={"id": "a1", "status": "running"})
            )
        )
    }
    res_ok = await supervisor_paseo.async_dispatch_paseo_task(None, cand_ok, "go")  # type: ignore[arg-type]
    assert res_ok["ok"] is True and res_ok["id"] == "a1"

    run_prompt = AsyncMock(return_value={"ok": True})
    cand_err = {
        "runtime_obj": SimpleNamespace(
            client=SimpleNamespace(
                async_create_agent=AsyncMock(side_effect=RuntimeError("timeout")),
                async_run_prompt=run_prompt,
            )
        )
    }
    res_err = await supervisor_paseo.async_dispatch_paseo_task(None, cand_err, "go")  # type: ignore[arg-type]
    assert res_err["ok"] is False and "timeout" in res_err["error"]
    run_prompt.assert_not_awaited()

    assert (
        supervisor_paseo.pick_healthy_account(
            {
                "account_quotas": {
                    "low@example.com": {"tos_healthy": True, "gemini_rem": True},
                    "high@example.com": {"tos_healthy": True, "gemini_rem": 0.9, "quota_scale": "fraction"},
                }
            },
            excluded={"LOW@EXAMPLE.COM"},
            current="",
        )
        == "high@example.com"
    )
