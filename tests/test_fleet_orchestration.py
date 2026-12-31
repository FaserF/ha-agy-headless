"""Unit tests for fleet orchestration: client, quota %, MCP, sensors, router, supervisor, A2A."""

from __future__ import annotations

import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless.a2a_view import AgyA2AView, AgyAgentCardView
from custom_components.agy_headless.client import (
    AgyHeadlessClient,
    _normalize_quota_payload,
)
from custom_components.agy_headless.const import (
    CONF_EXCLUDED_ACCOUNTS,
    CONF_IDLE_AUTO_REPLY_MINUTES,
    CONF_MAX_AUTO_RETRIES,
    CONF_PREFERRED_DOMAINS,
    DOMAIN,
)
from custom_components.agy_headless.mcp_tools import _to_pct, build_agy_fleet_mcp_core
from custom_components.agy_headless.router_service import async_route_task
from custom_components.agy_headless.sensor import (
    AgyHeadlessSensor,
    _compact_usage_bucket,
)
from custom_components.agy_headless.sensor import (
    async_setup_entry as sensor_async_setup_entry,
)
from custom_components.agy_headless.sensor_descriptions import CONTEXT_SENSORS, SENSORS
from custom_components.agy_headless.supervisor import AgyFleetSupervisorCoordinator


class _FakeResp:
    def __init__(self, status: int, body: dict):
        self.status = status
        self._body = body
        self.headers: dict[str, str] = {}

    async def json(self):
        return self._body

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args):
        return False


def _make_rt(
    entry_id: str,
    name: str,
    *,
    health: dict | None = None,
    quota: dict | None = None,
    instance_type: str = "remote",
    api_token: str = "tok-1",
) -> SimpleNamespace:
    client = SimpleNamespace(
        api_token=api_token,
        base_url=f"http://{name.lower()}.local:7681",
        async_resolve_base_url=AsyncMock(
            return_value=f"http://{name.lower()}.local:7681"
        ),
        async_switch_account=AsyncMock(
            return_value={"ok": True, "active_account": "b@example.com"}
        ),
        async_compact_session=AsyncMock(return_value={"ok": True}),
        async_resume_task=AsyncMock(return_value={"ok": True}),
        async_run_prompt=AsyncMock(
            return_value={"ok": True, "text": "done", "session_id": "s1"}
        ),
        async_scrum_request=AsyncMock(return_value={"ok": True, "sessions": []}),
    )
    return SimpleNamespace(
        client=client,
        instance_type=instance_type,
        device_info=SimpleNamespace(name=name),
        health_coordinator=SimpleNamespace(last_update_success=True, data=health or {}),
        quota_coordinator=SimpleNamespace(last_update_success=True, data=quota or {}),
    )


def _make_hass(
    rts: dict[str, SimpleNamespace],
    entries: list[SimpleNamespace] | None = None,
    *,
    services_map: dict[tuple[str, str], AsyncMock] | None = None,
) -> SimpleNamespace:
    svc_map = services_map or {}
    events: list[tuple[str, dict]] = []

    async def _async_call(dom: str, srv: str, data: dict, **_kwargs):
        fn = svc_map.get((dom, srv))
        if fn is not None:
            return await fn(data)
        return None

    return SimpleNamespace(
        data={DOMAIN: dict(rts)},
        config_entries=SimpleNamespace(
            async_entries=lambda d: list(entries or []) if d == DOMAIN else []
        ),
        services=SimpleNamespace(
            has_service=lambda dom, srv: (dom, srv) in svc_map,
            async_call=_async_call,
        ),
        bus=SimpleNamespace(
            async_fire=lambda ev, payload: events.append((ev, payload)),
            _events=events,
        ),
    )


def test_mcp_to_pct_no_double_scale() -> None:
    assert _to_pct(42.6, "percent") == 42.6
    assert _to_pct(42.6, None) == 42.6
    assert _to_pct(0.5, "percent") == 0.5
    assert _to_pct(0.426, "fraction") == 42.6
    assert _to_pct(0.426, None) == 42.6
    assert _to_pct(1.0, None) == 100.0
    assert _to_pct(0.0, None) == 0.0
    assert _to_pct(None) is None
    assert _to_pct(True) is None


def test_quota_normalization_scale_and_usage() -> None:
    norm = _normalize_quota_payload(
        {
            "active_account": "a@example.com",
            "quota_scale": "percent",
            "gemini_rem": 42.6,
            "gemini_weekly_rem": 0.8,
            "claude_rem": 75.0,
            "account_quotas": {
                "a@example.com": {
                    "gemini_5h_pct": 42.6,
                    "gemini_weekly_rem": 0.5,
                    "quota_scale": "fraction",
                }
            },
            "usage": {
                "available": True,
                "context_usage_pct": 63.2,
                "today_cost_usd": 2.34,
                "cached_tokens": 500,
                "fresh_tokens": 200,
                "total_sessions": 9,
                "hardware": {"ram_free_mb": 4096},
            },
        },
        fallback_provider="none",
    )
    assert norm["quota_scale"] == "percent"
    assert norm["gemini_rem"] == 42.6
    assert norm["gemini_weekly_rem"] == 0.8
    assert norm["account_quotas"]["a@example.com"]["quota_scale"] == "percent"
    assert norm["account_quotas"]["a@example.com"]["gemini_rem"] == 42.6
    assert norm["account_quotas"]["a@example.com"]["gemini_weekly_rem"] == 50.0
    assert norm["context_plugin_available"] is True
    assert norm["context_usage_pct"] == 63.2
    assert norm["cost_today_usd"] == 2.34
    assert norm["cached_tokens"] == 500
    assert norm["total_sessions"] == 9
    assert norm["hardware"] == {"ram_free_mb": 4096}


@pytest.mark.asyncio
async def test_client_base_url_resolve_and_run_prompt_409() -> None:
    sess = MagicMock()
    sess.post = MagicMock(return_value=_FakeResp(409, {"detail": "busy_active_turn"}))
    client = AgyHeadlessClient(
        session=sess,
        instance_type="addon",
        addon_slug="antigravity-headless",
    )
    client._hassio_addon_info = AsyncMock(return_value={"hostname": "local-agy"})  # type: ignore[method-assign]
    assert client.base_url == ""
    resolved = await client.async_resolve_base_url()
    assert resolved == "http://local-agy:7681"
    res = await client.async_run_prompt(
        "hi", session_id="s1", auto_compact_threshold_pct=75
    )
    assert res["ok"] is False
    assert res["status"] == 409
    assert res["error"] == "busy_active_turn"


@pytest.mark.asyncio
async def test_remote_context_sensors_and_hw_attrs() -> None:
    rt = _make_rt(
        "r1",
        "RemoteDock",
        instance_type="remote",
        health={
            "running": True,
            "reachable": True,
            "hardware": {
                "cpu_load_pct": 12.5,
                "ram_free_mb": 8192,
                "disk_free_gb": 90.0,
            },
        },
        quota={"context_plugin_available": False, "subagent_stats": "not-a-dict"},
    )
    hass = _make_hass({"r1": rt})
    added: list = []
    entry = SimpleNamespace(entry_id="r1")
    await sensor_async_setup_entry(hass, entry, added.extend)  # type: ignore[arg-type]
    keys = {
        e.entity_description.key
        for e in added
        if hasattr(e, "entity_description")
    }
    assert {d.key for d in CONTEXT_SENSORS} <= keys
    agents_desc = next(d for d in SENSORS if d.key == "agents_running")
    attrs = AgyHeadlessSensor(
        rt.health_coordinator, "r1", {}, agents_desc
    ).extra_state_attributes
    assert attrs is not None
    assert attrs["cpu_load_pct"] == 12.5
    assert attrs["ram_free_mb"] == 8192
    bucket = _compact_usage_bucket(
        {
            "account": {
                "totalTokens": 1200,
                "costUsd": 0.4,
                "calls": 3,
                "ignored": [1, 2],
            }
        }
    )
    assert bucket == {"account": {"totalTokens": 1200, "costUsd": 0.4, "calls": 3}}


@pytest.mark.asyncio
async def test_router_service_scoring_and_dry_run() -> None:
    rt_a = _make_rt(
        "n1",
        "AndroidNode",
        health={
            "reachable": True,
            "hardware": {"ram_free_mb": 1024, "cpu_load_pct": 60},
        },
        quota={"gemini_rem": 30.0, "quota_exhausted": False, "tos_healthy": True},
    )
    rt_b = _make_rt(
        "n2",
        "BuildNode",
        health={
            "reachable": True,
            "hardware": {"ram_free_mb": 16384, "cpu_load_pct": 15},
        },
        quota={"gemini_rem": 92.0, "quota_exhausted": False, "tos_healthy": True},
    )
    entries = [
        SimpleNamespace(
            entry_id="n1", data={}, options={CONF_PREFERRED_DOMAINS: "mobile,android"}
        ),
        SimpleNamespace(
            entry_id="n2", data={}, options={CONF_PREFERRED_DOMAINS: "docker,backend"}
        ),
    ]
    hass = _make_hass({"n1": rt_a, "n2": rt_b}, entries)
    res = await async_route_task(
        hass,  # type: ignore[arg-type]
        {
            "prompt": "build container",
            "domain_hint": "docker",
            "workload_type": "build",
            "dry_run": True,
        },
    )
    assert res["ok"] is True
    assert res["dry_run"] is True
    assert res["decision"]["entry_id"] == "n2"


@pytest.mark.asyncio
async def test_supervisor_failover_destructive_gate_reply_and_retries(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    rt_fail = _make_rt(
        "e1",
        "Node1",
        health={
            "reachable": True,
            "active_session_id": "s-1",
            "waiting_for_user": True,
            "idle_minutes": 45,
            "pending_question": "Should I run rm -rf /data?",
            "last_error": "HTTP 503 Service Unavailable",
        },
        quota={
            "active_account": "a@example.com",
            "quota_exhausted": True,
            "context_usage_pct": 85.0,
            "account_quotas": {
                "a@example.com": {
                    "tos_healthy": True,
                    "quota_exhausted": True,
                    "gemini_rem": 0.0,
                },
                "excl@example.com": {
                    "tos_healthy": True,
                    "quota_exhausted": False,
                    "gemini_rem": 99.0,
                },
                "b@example.com": {
                    "tos_healthy": True,
                    "quota_exhausted": False,
                    "gemini_rem": 80.0,
                },
            },
        },
    )
    rt_safe = _make_rt(
        "e2",
        "Node2",
        health={
            "reachable": True,
            "active_session_id": "s-2",
            "waiting_for_user": True,
            "idle_minutes": 45,
            "pending_question": "Should I run pytest on the auth module?",
        },
        quota={"active_account": "b@example.com", "quota_exhausted": False},
    )
    entries = [
        SimpleNamespace(
            entry_id="e1",
            data={},
            options={
                CONF_EXCLUDED_ACCOUNTS: "excl@example.com",
                CONF_IDLE_AUTO_REPLY_MINUTES: 30,
                CONF_MAX_AUTO_RETRIES: 1,
            },
        ),
        SimpleNamespace(
            entry_id="e2", data={}, options={CONF_IDLE_AUTO_REPLY_MINUTES: 30}
        ),
    ]
    omni = AsyncMock(return_value={"text": "Yes, run pytest and report results."})
    hass = _make_hass(
        {"e1": rt_fail, "e2": rt_safe},
        entries,
        services_map={("omniroute", "execute_ai_task"): omni},
    )
    from homeassistant.helpers import frame

    monkeypatch.setattr(frame, "report_usage", lambda *_args, **_kwargs: None)
    sup = AgyFleetSupervisorCoordinator(hass)  # type: ignore[arg-type]
    res = await sup.async_run_tick(dry_run=False)
    assert res["ok"] is True
    rt_fail.client.async_switch_account.assert_awaited_once_with(
        "b@example.com", auto_resume=True, reason="supervisor_failover"
    )
    rt_fail.client.async_compact_session.assert_awaited_once_with("s-1")
    event_names = [e[0] for e in hass.bus._events]
    assert f"{DOMAIN}_approval_required" in event_names
    assert f"{DOMAIN}_supervisor_replied" in event_names
    assert f"{DOMAIN}_supervisor_healed" in event_names
    rt_safe.client.async_run_prompt.assert_awaited_once()

    # Second tick hits retry limit (max_auto_retries=1) -> no second auto_heal for e1
    res2 = await sup.async_run_tick(dry_run=False)
    heal_e1 = [
        a
        for a in res2["actions"]
        if a["entry_id"] == "e1" and a["kind"].startswith("auto_heal")
    ]
    assert heal_e1 == []


@pytest.mark.asyncio
async def test_a2a_views_and_new_mcp_tools() -> None:
    rt = _make_rt(
        "a1",
        "Alpha",
        health={"reachable": True, "node": "alpha"},
        quota={"gemini_rem": 42.6, "quota_scale": "percent", "tos_healthy": True},
        api_token="secret-tok",
    )
    hass = _make_hass({"a1": rt})

    card_resp = await AgyAgentCardView(hass).get(SimpleNamespace())  # type: ignore[arg-type]
    card = json.loads(card_resp.text)
    assert card["protocolVersion"]
    assert "secret-tok" not in card_resp.text

    view = AgyA2AView(hass)  # type: ignore[arg-type]
    unauth_req = SimpleNamespace(headers={}, remote="8.8.8.8", get=lambda _k: None)
    unauth = await view.post(unauth_req)  # type: ignore[arg-type]
    assert unauth.status == 401

    auth_req = SimpleNamespace(
        headers={"Authorization": "Bearer secret-tok"},
        remote="8.8.8.8",
        get=lambda _k: None,
        json=AsyncMock(
            return_value={
                "jsonrpc": "2.0",
                "id": 1,
                "method": "agents/discover",
                "params": {},
            }
        ),
    )
    disc = await view.post(auth_req)  # type: ignore[arg-type]
    assert disc.status == 200
    assert json.loads(disc.text)["result"]["count"] == 1

    internal_req = SimpleNamespace(
        headers={},
        remote=".".join(("172", "30", "32", "1")),
        get=lambda _k: None,
        json=AsyncMock(
            return_value={
                "jsonrpc": "2.0",
                "id": 2,
                "method": "tasks/send",
                "params": {"id": "t-1", "prompt": "check status", "dry_run": True},
            }
        ),
    )
    send = await view.post(internal_req)  # type: ignore[arg-type]
    assert send.status == 200
    assert json.loads(send.text)["result"]["id"] == "t-1"

    get_req = SimpleNamespace(
        headers={},
        remote=".".join(("172", "30", "32", "1")),
        get=lambda _k: None,
        json=AsyncMock(
            return_value={
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tasks/get",
                "params": {"id": "t-1"},
            }
        ),
    )
    got = await view.post(get_req)  # type: ignore[arg-type]
    assert got.status == 200
    assert json.loads(got.text)["result"]["status"] == "completed"

    core = build_agy_fleet_mcp_core(hass)  # type: ignore[arg-type]
    status_res = await core.handle_jsonrpc(
        {
            "jsonrpc": "2.0",
            "id": 4,
            "method": "tools/call",
            "params": {"name": "agy_fleet_status"},
        }
    )
    sdata = json.loads(status_res["result"]["content"][0]["text"])  # type: ignore[index]
    assert sdata["nodes"][0]["gemini_5h_remaining_pct"] == 42.6
    listed = await core.handle_jsonrpc(
        {"jsonrpc": "2.0", "id": 5, "method": "tools/list"}
    )
    tool_names = {t["name"] for t in listed["result"]["tools"]}  # type: ignore[index]
    assert {
        "agy_fleet_route_task",
        "agy_fleet_chat",
        "agy_fleet_supervise",
    } <= tool_names
