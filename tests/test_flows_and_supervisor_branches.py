"""Branch coverage tests for flows, supervisor, router, MCP, and coordinator."""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, MagicMock, patch

import aiohttp
import pytest
from homeassistant.helpers import frame
from homeassistant.helpers.update_coordinator import UpdateFailed

from custom_components.agy_headless import config_flow as cf
from custom_components.agy_headless import config_flow_introspection_extract as ext
from custom_components.agy_headless import const as c
from custom_components.agy_headless import coordinator as cm
from custom_components.agy_headless import exceptions as exc
from custom_components.agy_headless import mcp_tools as mcp
from custom_components.agy_headless import mcp_tools_fleet as mcpf
from custom_components.agy_headless import router_service as rtr
from custom_components.agy_headless import supervisor as sm
from custom_components.agy_headless import supervisor_paseo as sp

BASE, URL = "http://203.0.113.10:7681", "http://203.0.113.10:7681/status"
PASEO = "http://203.0.113.40:6767"


class _Resp:
    def __init__(self, status: int, body: dict | None = None, bad: bool = False):
        self.status, self._body, self._bad = status, body or {}, bad

    async def json(self):
        if self._bad:
            raise ValueError("bad json")
        return self._body

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_a):
        return False


def _ok(**kw):
    return AsyncMock(return_value={"ok": True, **kw})


def _ent(eid: str, data=None, opts=None, title: str = "N"):
    return NS(entry_id=eid, title=title, data=data or {}, options=opts or {})


def _rt(eid: str, name: str, h=None, q=None):
    sw = AsyncMock(return_value={"active_account": "b@x.t"})
    sc = AsyncMock(return_value={"sessions": [{"id": "s1"}]})
    m = {k: _ok() for k in ("compact_session", "resume_task", "restart")}
    m.update(login_account=_ok(), logout_account=_ok(), cluster_sync=_ok(synced=True))
    m.update(switch_account=sw, run_prompt=_ok(session_id="s1"), scrum_request=sc)
    cli = NS(api_token="tok", base_url=BASE, **{f"async_{k}": v for k, v in m.items()})
    hc = NS(last_update_success=True, data=h or {}, async_refresh=_ok())
    qc = NS(last_update_success=True, data=q or {}, async_force_refresh=_ok())
    qc.async_manual_refresh = _ok()
    return NS(
        client=cli,
        instance_type=c.INSTANCE_TYPE_REMOTE,
        device_info=NS(name=name),
        health_coordinator=hc,
        quota_coordinator=qc,
    )


def _hass(rts: dict, ents=None, p_ents=None, p_data=None, svcs=None, cdir="/tmp"):
    smap, reg, evs = dict(svcs or {}), {}, []
    data = {c.DOMAIN: dict(rts), **({"paseo": dict(p_data)} if p_data else {})}

    async def _call(d: str, s: str, p: dict, **_kw):
        return await smap[(d, s)](p) if (d, s) in smap else None

    def _reg(d: str, s: str, fn, **_kw):
        reg[(d, s)] = smap[(d, s)] = fn

    def _rm(d: str, s: str):
        reg.pop((d, s), None), smap.pop((d, s), None)

    ce = NS(
        async_entries=lambda d: list((ents if d == c.DOMAIN else p_ents) or []),
        async_entry_for_domain_unique_id=lambda *_a, **_k: None,
        flow=NS(async_progress_by_handler=lambda *_a, **_k: []),
    )
    svc = NS(has_service=lambda d, s: (d, s) in smap, async_call=_call, _reg=reg)
    svc.async_register, svc.async_remove = _reg, _rm
    bus = NS(async_fire=lambda e, p: evs.append((e, p)), _ev=evs)
    cfg = NS(language="en", config_dir=cdir)
    return NS(data=data, config=cfg, config_entries=ce, services=svc, bus=bus)


def test_introspection_extract_helpers(tmp_path: Path) -> None:
    rr, fmt = ext._registrable_root, ext.format_external_apis
    assert rr("www.sub.api.co.uk") == "api.co.uk" and rr("solo.io") == "solo.io"
    assert rr("a.b.example.org") == "example.org"
    assert "None" in fmt([]) and "Keine" in fmt([], lang="de")
    hs = [f"h{i}.{d}" for d in ("a.com", "b.net", "c.org", "d.io") for i in range(2)]
    grp = fmt(hs, selected_hosts=["s.io"], max_items=3)
    assert "s.io" in grp and "more" in grp
    assert "weitere" in fmt(hs, lang="de", max_items=1)
    got = ext._extract_entry_hosts({c.CONF_STATUS_URL: URL}, ["https://f.io"])
    assert "203.0.113.10" in got and "f.io" in got
    fn, dest = "introspect_integration_package", ext._extract_destinations
    loc, cld = {"iot_class": "local_polling"}, {"iot_class": "cloud_polling"}
    ed, calc = {c.CONF_STATUS_URL: URL}, {"iot_class": "calculated"}
    with patch.object(ext._get_intro(), fn, return_value={"external_hosts": []}):
        assert "no external cloud" in dest(None, loc, ed, None)
        assert "no external network" in dest(None, calc, {}, None)
        assert "HTTPS" in dest(None, cld, {}, None)
        assert "Configured" in dest(None, {}, {}, None)
    with patch.object(ext._get_intro(), fn, return_value={"external_hosts": ["f.io"]}):
        assert "optional external" in dest(None, loc, ed, None)
        assert "External API" in dest(None, cld, {}, None)
    assert ext._format_interval(3600) == "Every 1 h (polling)"
    assert ext._format_interval(120, lang="de") == "Alle 2 Min. (Polling)"
    assert ext._format_interval(45) == "Every 45 s (polling)"
    cp, freq = tmp_path / "const.py", ext._extract_frequency
    cp.write_text("SCAN_INTERVAL = timedelta(minutes=5)\n", encoding="utf-8")
    assert freq(tmp_path, {}, {}, None) == "Every 5 min (polling)"
    cp.write_text("DEFAULT_SCAN_INTERVAL = 90\n", encoding="utf-8")
    assert freq(tmp_path, {}, {}, None) == "Every 90 s (polling)"
    assert freq(None, {"iot_class": "local_push"}, {}, None) == "Real-time push"
    assert freq(None, {}, {"interval": 60}, None) == "Every 1 min (polling)"
    assert "no third-party" in ext._extract_storage(tmp_path)
    (tmp_path / "diagnostics.py").write_text("TO_REDACT = {'tok'}\n", encoding="utf-8")
    assert "redacted" in ext._extract_storage(tmp_path)


def test_config_flow_helpers() -> None:
    hint = cf._format_terminal_hint
    assert "Antigravity" in hint({c.CONF_INSTANCE_TYPE: c.INSTANCE_TYPE_ADDON})
    rmt = {c.CONF_INSTANCE_TYPE: c.INSTANCE_TYPE_REMOTE, c.CONF_STATUS_URL: URL}
    assert "203.0.113.10" in hint(rmt)
    assert ":7681" in hint({c.CONF_INSTANCE_TYPE: c.INSTANCE_TYPE_REMOTE})
    cl = cf._clamp_settings(
        {c.CONF_HEALTH_SCAN_INTERVAL: 1, c.CONF_JITTER_SECONDS: 9999}
    )
    assert cl[c.CONF_HEALTH_SCAN_INTERVAL] == c.MIN_HEALTH_SCAN_INTERVAL
    assert cl[c.CONF_QUOTA_SCAN_INTERVAL] == c.DEFAULT_QUOTA_SCAN_INTERVAL
    assert cl[c.CONF_JITTER_SECONDS] <= 999


@pytest.mark.asyncio
async def test_config_flow_steps() -> None:
    f = cf.AgyHeadlessConfigFlow()
    f.hass, f.context = _hass({}), {}  # type: ignore[assignment]
    assert (await f.async_step_user())["step_id"] == "user"
    inp = {"name": "N1", c.CONF_INSTANCE_TYPE: "remote", c.CONF_STATUS_URL: URL}
    p1, p2 = (
        patch.object(cf, "async_get_clientsession"),
        patch.object(cf, "AgyHeadlessClient"),
    )
    with p1, p2 as k:
        k.return_value.async_get_health = AsyncMock(
            side_effect=exc.InvalidAuthError("b")
        )
        assert (await f.async_step_user(inp))["errors"]["base"] == "invalid_auth"
        k.return_value.async_get_health = AsyncMock(
            side_effect=exc.CannotConnectError("n")
        )
        assert (await f.async_step_user(inp))["errors"]["base"] == "cannot_connect"
        k.return_value.async_get_health = _ok()
        res = await f.async_step_user(inp)
        if res["type"] == "form":
            res = await f.async_step_privacy({"privacy_accepted": True})
        assert res["type"] == "create_entry"
    zi = NS(host="203.0.113.20", port=7681, properties={"node": "z1"})
    assert (await f.async_step_zeroconf(zi))["step_id"] == "zeroconf_confirm"
    zd = await f.async_step_zeroconf_confirm({"name": "Z2", "cluster_enabled": False})
    assert zd["type"] == "create_entry" and zd["title"] == "Z2"
    hi = NS(config={"slug": "agy-t", "host": "203.0.113.30"}, slug="agy-t")
    with patch.object(f, "async_finish_with_privacy", _ok(type="create_entry")) as fin:
        await f.async_step_hassio(hi)
        await f.async_step_discovery({"slug": "agy-d", "host": "203.0.113.31"})
        assert fin.call_count == 2
    re_e = _ent("e1", {c.CONF_INSTANCE_TYPE: "remote", c.CONF_API_TOKEN: "o"})
    with (
        patch.object(f, "_get_reauth_entry", return_value=re_e),
        patch.object(f, "async_update_reload_and_abort", return_value={"reason": "ok"}),
        patch.object(cf, "async_get_clientsession"),
        patch.object(cf, "AgyHeadlessClient") as k,
    ):
        k.return_value.async_login_account = AsyncMock(
            side_effect=exc.InvalidAuthError("x")
        )
        k.return_value.async_get_health = _ok()
        assert (await f.async_step_reauth({}))["step_id"] == "reauth_confirm"
        r1 = await f.async_step_reauth_confirm({"oauth_json": "{}"})
        assert r1["errors"]["base"] == "invalid_oauth_json"
        k.return_value.async_login_account = _ok()
        r2 = await f.async_step_reauth_confirm({c.CONF_API_TOKEN: "n"})
        assert r2["reason"] == "ok"


@pytest.mark.asyncio
async def test_options_flow_steps() -> None:
    rt = _rt("e1", "N1", q={"accounts": ["a@x.t"], "active_account": "a@x.t"})
    entry = _ent("e1", {c.CONF_STATUS_URL: URL}, {})
    opt = cf.AgyHeadlessOptionsFlow()
    opt.hass, opt.handler = _hass({"e1": rt}, [entry]), "e1"  # type: ignore[assignment]
    with patch.object(type(opt), "config_entry", new=property(lambda _s: entry)):
        assert (await opt.async_step_init())["type"] == "menu"
        assert (await opt.async_step_ai_chat({"ha_chat_max_keep": 5}))[
            "type"
        ] == "create_entry"
        assert (await opt.async_step_integrations())["step_id"] == "integrations"
        r_in = await opt.async_step_integrations({"auto_sync_integrations": False})
        assert r_in["type"] == "create_entry"
        assert (await opt.async_step_settings())["step_id"] == "settings"
        done = await opt.async_step_settings({c.CONF_HEALTH_SCAN_INTERVAL: 1})
        assert done["data"][c.CONF_HEALTH_SCAN_INTERVAL] == c.MIN_HEALTH_SCAN_INTERVAL
        rt.client.async_login_account.side_effect = exc.CannotConnectError("down")
        a1 = await opt.async_step_accounts({"login_oauth_json": "{}"})
        assert a1["errors"]["base"] == "cannot_connect"
        rt.client.async_login_account.side_effect = None
        assert (await opt.async_step_accounts({"logout_account": "a@x.t"}))[
            "type"
        ] == "create_entry"


@pytest.mark.asyncio
async def test_supervisor_failover_reply_gate_and_retry_cap(monkeypatch) -> None:
    monkeypatch.setattr(frame, "report_usage", lambda *_a, **_k: None)
    opts = {c.CONF_MAX_AUTO_RETRIES: 1, c.CONF_EXCLUDED_ACCOUNTS: "skip@x.t"}
    h = {"active_session_id": "s1", "waiting_for_user": True, "idle_minutes": 45}
    h.update(pending_question="Run pytest?", last_error="HTTP 503 unavailable")
    aq = {
        "a@x.t": {"tos_healthy": True, "quota_exhausted": True, "gemini_rem": 0},
        "skip@x.t": {"tos_healthy": True, "gemini_rem": 99},
        "b@x.t": {"tos_healthy": True, "gemini_rem": 88},
    }
    q = {"quota_exhausted": True, "active_account": "a@x.t", "context_usage_pct": 82}
    q["account_quotas"] = aq
    rt = _rt("e1", "Oracle", h=h, q=q)
    pd = {"online": True, "idle_minutes": 40, "waiting_for_user": True}
    p_rt = NS(
        client=NS(async_run_prompt=_ok()),
        coordinator=NS(last_update_success=True, data=pd),
    )
    svcs = {("omniroute", "execute_ai_task"): AsyncMock(return_value={"text": "Yes."})}
    hass = _hass(
        {"e1": rt},
        [_ent("e1", opts=opts)],
        [_ent("p1", {"url": PASEO})],
        {"p1": p_rt},
        svcs,
    )
    sup = sm.AgyFleetSupervisorCoordinator(hass)  # type: ignore[arg-type]
    kinds = {a["kind"] for a in (await sup.async_run_tick())["actions"]}
    assert {"quota_failover", "auto_reply", "auto_heal_transient"} <= kinds
    rt.client.async_switch_account.assert_awaited_once_with(
        "b@x.t", auto_resume=True, reason="supervisor_failover"
    )
    rt.client.async_compact_session.assert_awaited_once_with("s1")
    h["pending_question"] = "Run rm -rf /prod and force push?"
    k2 = [a["kind"] for a in (await sup.async_run_tick())["actions"]]
    assert "approval_required" in k2 and "auto_heal_transient" not in k2
    assert any(ev == f"{c.DOMAIN}_approval_required" for ev, _ in hass.bus._ev)
    hass.loop = MagicMock(time=lambda: 0.0)
    s_ref = await sm.async_ensure_supervisor(hass)  # type: ignore[arg-type]
    assert await sm.async_ensure_supervisor(hass) is s_ref  # type: ignore[arg-type]
    assert "_supervisor_unsub" in hass.data[c.DOMAIN]
    hass.loop.call_at.assert_called()
    hass.data[c.DOMAIN].pop("e1")
    hass.data[c.DOMAIN]["e1_non_runtime"] = object()
    await sm.async_unload_supervisor(hass)  # type: ignore[arg-type]
    assert "_supervisor" not in hass.data[c.DOMAIN]
    assert "_supervisor_unsub" not in hass.data[c.DOMAIN]


@pytest.mark.asyncio
async def test_supervisor_paseo_discovery_and_dispatch() -> None:
    p_ent = _ent("p1", {"url": PASEO, "api_key": "k"}, title="D")
    pd = {"online": True, "idle_seconds": 2400, "waiting_for_user": True}
    hass = _hass(
        {}, [], [p_ent], {"p1": NS(coordinator=NS(last_update_success=True, data=pd))}
    )
    assert sp.get_supervisor_config(hass)["supervisor_enabled"] is True  # type: ignore[arg-type]
    qm = {"account_quotas": {"a@x": {"gemini_rem": 50}, "b@x": {"gemini_rem": 90}}}
    assert sp.pick_healthy_account(qm, set(), "a@x") == "b@x"
    cand, disp = sp.list_paseo_candidates(hass)[0], sp.async_dispatch_paseo_task  # type: ignore[arg-type]
    assert cand["idle_minutes"] == 40.0
    cand["runtime_obj"] = NS(client=NS(async_run_prompt=_ok(via="cli")))
    assert (await disp(hass, cand, "hi", session_id="s1"))["via"] == "cli"  # type: ignore[arg-type]
    cand["runtime_obj"], sess = None, MagicMock()
    sess.post = MagicMock(return_value=_Resp(200, {"task_id": "t1"}))
    with patch.object(sp, "async_get_clientsession", return_value=sess):
        assert (await disp(hass, cand, "hi"))["task_id"] == "t1"  # type: ignore[arg-type]
        sess.post.return_value = _Resp(500, bad=True)
        assert (await disp(hass, cand, "hi"))["status"] == 500  # type: ignore[arg-type]
        sess.post.side_effect = aiohttp.ClientError("boom")
        assert "boom" in (await disp(hass, cand, "hi"))["error"]  # type: ignore[arg-type]
    cand["base_url"] = ""
    assert (await disp(hass, cand, "hi"))["error"] == "paseo_dispatch_unavailable"  # type: ignore[arg-type]
    hass.services._reg[("paseo", "execute_task")] = AsyncMock()
    hass.services.has_service = lambda d, s: (d, s) == ("paseo", "execute_task")
    assert (await disp(hass, cand, "hi"))["via"] == "service"  # type: ignore[arg-type]


@pytest.mark.asyncio
async def test_router_service_scoring_wol_compact_and_paseo() -> None:
    h1 = {
        "reachable": True,
        "running": True,
        "hardware": {"ram_free_mb": 256, "battery_pct": 10},
    }
    h2 = {"reachable": False, "state": "sleeping_idle", "active_session_id": "s2"}
    h2["hardware"] = {"ram_free_mb": 16384}
    low = _rt("r1", "Lap", h=h1)
    big = _rt("r2", "Dell", h=h2, q={"gemini_rem": 90, "context_usage_pct": 85})
    e2 = _ent("r2", opts={c.CONF_PREFERRED_DOMAINS: "docker"})
    wake, rf = AsyncMock(), rtr.async_route_task
    hass = _hass({"r1": low, "r2": big}, [e2], svcs={(c.DOMAIN, "wake_node"): wake})
    assert (await rf(hass, {"prompt": ""}))["error"] == "missing_prompt"  # type: ignore[arg-type]
    p = {"prompt": "b", "workload_type": "docker"}
    assert (await rf(hass, {**p, "dry_run": True}))["decision"]["entry_id"] == "r2"  # type: ignore[arg-type]
    run = await rf(hass, p)  # type: ignore[arg-type]
    assert run["woke"] is True and run["compacted"] is True
    wake.assert_awaited_once()
    big.client.async_compact_session.assert_awaited_once_with("s2")
    p_rt = NS(
        client=NS(async_run_prompt=_ok()),
        coordinator=NS(last_update_success=True, data={"online": True}),
    )
    h2s = _hass({"r1": low}, [], [_ent("p1", {"url": PASEO})], {"p1": p_rt})
    assert (await rf(h2s, {"prompt": "f", "prefer_runtime": "paseo"}))["decision"][
        "runtime"
    ] == "paseo"  # type: ignore[arg-type]
    await rtr.async_register_router_service(h2s)  # type: ignore[arg-type]
    assert (c.DOMAIN, "route_task") in h2s.services._reg


@pytest.mark.asyncio
async def test_mcp_tools_and_fleet_helpers(monkeypatch) -> None:
    monkeypatch.setattr(frame, "report_usage", lambda *_a, **_k: None)
    assert mcp._device_name({"name": "D"}) == "D" and mcp._device_name(None) is None
    assert mcpf._parse_epoch(1700000000000) == 1700000000.0
    assert mcpf._parse_epoch("2026-01-01T00:00:00Z") is not None
    assert mcpf._minutes_until("invalid", 0.0) is None
    b = {"status": "quota_exhausted", "quota_exhausted": True}
    b["gemini_reset"] = "2099-01-01T00:00:00Z"
    aq = {
        "a@x.t": {"status": "ok", "gemini_rem": 50, "quota_scale": "percent"},
        "b@x.t": b,
    }
    q = {"active_account": "a@x.t", "gemini_rem": 50, "account_quotas": aq}
    h = {
        "reachable": True,
        "node": "oracle",
        "running": True,
        "active_session_id": "s1",
    }
    hass = _hass({"e1": _rt("e1", "Oracle", h=h, q=q)}, [_ent("e1")])
    assert len(mcp._iter_runtimes(hass, "oracle")) == 1  # type: ignore[arg-type]
    t = mcp.build_agy_fleet_mcp_core(hass)._tools  # type: ignore[arg-type]
    ok_cases = [
        ("refresh_quota", {"force": True}),
        ("switch_account", {"account_email": "b@x.t"}),
        ("sync_cluster", {}),
        ("wake_node", {"node_id": "d"}),
        ("restart_instance", {"node": "oracle"}),
        ("resume_task", {"node": "oracle", "conversation_id": "s1"}),
        ("dispatch_thread", {"node": "oracle", "prompt": "g"}),
        ("handoff_to_paseo", {"node": "oracle"}),
        ("schedule_routine", {"name": "n", "prompt": "p"}),
        ("route_task", {"prompt": "hi", "dry_run": True}),
        ("supervise", {"dry_run": True}),
        ("chat", {"action": "list"}),
        ("chat", {"action": "history", "session_id": "s1"}),
        ("chat", {"action": "send", "prompt": "h"}),
        ("chat", {"action": "compact", "session_id": "s1"}),
    ]
    for k, a in ok_cases:
        assert (await t[f"agy_fleet_{k}"].handler(a))["ok"] is True
    assert (await t["agy_fleet_status"].handler({}))["online_nodes"] == 1
    assert (await t["agy_fleet_list_agents_and_tasks"].handler({}))["count"] == 1
    assert not (await t["agy_fleet_switch_account"].handler({"account_email": ""}))[
        "ok"
    ]
    for k, a, e in [
        ("resume_task", {"node": "x"}, "node_not_found"),
        ("chat", {"action": "history"}, "session_id_required"),
        ("chat", {"action": "send"}, "prompt_required"),
        ("chat", {"action": "bogus"}, "unsupported_action:bogus"),
    ]:
        assert (await t[f"agy_fleet_{k}"].handler(a))["error"] == e
    qs = await t["agy_fleet_quota_summary"].handler({})
    assert (
        qs["ready_accounts"] == ["a@x.t"]
        and qs["next_account_ready"]["email"] == "b@x.t"
    )


@pytest.mark.asyncio
async def test_coordinator_refresh_errors_and_auto_switch(
    tmp_path: Path, monkeypatch
) -> None:
    monkeypatch.setattr(frame, "report_usage", lambda *_a, **_k: None)
    hass = _hass({}, [_ent("e1")], cdir=str(tmp_path))
    aq = {
        "a@x.t": {"quota_exhausted": True, "gemini_rem": 0.0},
        "b@x.t": {"gemini_rem": 0.9},
    }
    pay = {
        "active_account": "a@x.t",
        "accounts": ["a@x.t", "b@x.t"],
        "accounts_count": 2,
    }
    pay.update(
        gemini_rem=0.0,
        quota_exhausted=True,
        tos_status="rate_limited",
        account_quotas=aq,
    )
    pay.update(
        unfinished_tasks_count=1,
        unfinished_task_id="t1",
        last_resumed_at="2026-01-01T00:00:00Z",
    )
    sw = AsyncMock(return_value={"active_account": "b@x.t"})
    cli = NS(async_get_quota=AsyncMock(return_value=pay), async_switch_account=sw)
    co = cm.AgyQuotaCoordinator(hass, "e1", cli, jitter_seconds=0, auto_switch=True)  # type: ignore[arg-type]
    co._store = NS(async_load=AsyncMock(return_value=None), async_save=AsyncMock())  # type: ignore[assignment]
    p1 = patch("custom_components.agy_headless.coordinator.ir")
    p2 = patch("homeassistant.helpers.issue_registry.async_delete_issue")
    p3 = patch("homeassistant.helpers.issue_registry.async_create_issue")
    with p1, p2, p3:
        assert (await co._async_update_data())["active_account"] == "b@x.t"
        assert co.last_switch_diagnostics["state"] == "switched"
        assert any(ev == f"{c.DOMAIN}_account_switched" for ev, _ in hass.bus._ev)
        co._bypass_next_cache = True
        cli.async_get_quota.side_effect = exc.RateLimitedError("429")
        assert (await co._async_update_data())["tos_status"] == "rate_limited"
        co._bypass_next_cache = True
        cli.async_get_quota.side_effect = exc.AgyHeadlessError("boom")
        with pytest.raises(UpdateFailed):
            await co._async_update_data()
        co._last_manual_refresh = 1e12
        with pytest.raises(exc.CooldownActiveError):
            await co.async_manual_refresh()
        co.enabled = False
        assert (await co._async_update_data())["tos_status"] == "disabled"
        co.enabled, co._last_auto_switch_ts = True, 0.0
        co._account_pool.merge_accounts(
            {"c@x.t": {"tos_healthy": True, "gemini_rem": 0.8}}
        )
        cli.async_switch_account.side_effect = exc.InvalidAuthError("expired")
        await co.async_notify_local_exhaustion(
            {"quota_exhausted": True, "tos_status": "rate_limited"}
        )
        assert co.last_switch_diagnostics["state"] == "auth_error"
