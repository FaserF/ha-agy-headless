"""Unit tests for agy_headless platforms, diagnostics, repairs, services, and init."""

from __future__ import annotations

import asyncio
import importlib.util
import sys
import types
from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.core import Context, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir


def _stub_opt(name: str, **attrs: Any) -> None:
    root = name.split(".")[0]
    if root in sys.modules or importlib.util.find_spec(root) is None:
        mod = sys.modules.setdefault(name, types.ModuleType(name))
        [setattr(mod, k, v) for k, v in attrs.items()]


_stub_opt("hassil")
_stub_opt("hassil.recognize", RecognizeResult=object)
_stub_opt("hassil.intents", Intents=object)
_stub_opt("turbojpeg", TurboJPEG=object)
if importlib.util.find_spec("gazetteer_matcher") is None:
    _da = types.ModuleType("homeassistant.components.conversation.default_agent")
    _da.async_setup_default_agent = AsyncMock()  # type: ignore[attr-defined]
    sys.modules.setdefault(_da.__name__, _da)

from homeassistant.components.ai_task import GenDataTask  # noqa: E402
from homeassistant.components.conversation import ConversationInput  # noqa: E402

import custom_components.agy_headless as init_mod  # noqa: E402
from custom_components.agy_headless import (  # noqa: E402
    ai_task,
    button,
    conversation,
    diagnostics,
    image,
    repairs,
    select,
    services,
    switch,
)
from custom_components.agy_headless.const import (  # noqa: E402
    CONF_API_TOKEN,
    CONF_AUTO_RESUME,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
    INSTANCE_TYPE_REMOTE,
)
from custom_components.agy_headless.exceptions import (  # noqa: E402
    CannotConnectError,
    InvalidAuthError,
)
from custom_components.agy_headless.supervisor import async_ensure_supervisor  # noqa: E402

_OK_CMDS = (
    "set_auto_resume restart resume_task login_account dispatch_thread "
    "schedule_routine checkpoint_context compact_session scrum_request"
).split()
_AM_H = "async_refresh async_config_entry_first_refresh".split()
_AM_Q = (
    "async_refresh async_manual_refresh async_force_refresh "
    "async_config_entry_first_refresh async_load_cache async_notify_local_exhaustion"
).split()
_MM_Q = (
    "update_cached_active_account emit_account_switched async_set_updated_data".split()
)


def _rt(eid: str = "e1") -> SimpleNamespace:
    ok = {f"async_{m}": AsyncMock(return_value={"ok": True}) for m in _OK_CMDS}
    url = "http://203.0.113.10:7681"
    q_d = {
        "active_account": "a@e.com",
        "accounts": ["a@e.com", "b@e.com"],
        "access_token": "acc",
        "refresh_token": "ref",
    }
    client = SimpleNamespace(
        base_url=url,
        api_token="secret-tok",
        async_resolve_base_url=AsyncMock(return_value=url),
        async_rotate_ha_chat=AsyncMock(return_value={"ok": True, "session_id": "r1"}),
        async_prune_project_sessions=AsyncMock(return_value={"ok": True}),
        async_run_prompt=AsyncMock(
            return_value={"ok": True, "text": "hello", "session_id": "s1"}
        ),
        async_switch_account=AsyncMock(
            return_value={"ok": True, "active_account": "b@e.com"}
        ),
        **ok,
    )
    h_c = SimpleNamespace(
        data={"unfinished_task_id": "u-1"},
        last_update_success=True,
        async_add_listener=MagicMock(return_value=lambda: None),
        **{m: AsyncMock() for m in _AM_H},
    )
    q_c = SimpleNamespace(
        data=q_d,
        last_update_success=True,
        auto_switch_enabled=True,
        auto_resume_enabled=False,
        _account_pool=SimpleNamespace(
            best_switch_candidate=MagicMock(return_value="b@e.com")
        ),
        async_add_listener=MagicMock(return_value=lambda: None),
        **{m: AsyncMock() for m in _AM_Q},
        **{m: MagicMock() for m in _MM_Q},
    )
    return SimpleNamespace(
        client=client,
        instance_type=INSTANCE_TYPE_REMOTE,
        health_coordinator=h_c,
        quota_coordinator=q_c,
        device_info={"identifiers": {(DOMAIN, eid)}, "name": "NodeOne"},
    )


def _entry(
    eid: str = "e1",
    data: dict[str, Any] | None = None,
    options: dict[str, Any] | None = None,
    title: str = "Antigravity Headless",
) -> SimpleNamespace:
    tasks: list[Any] = []
    return SimpleNamespace(
        entry_id=eid,
        domain=DOMAIN,
        title=title,
        data=data if data is not None else {CONF_API_TOKEN: "top-secret"},
        options=options if options is not None else {},
        async_create_background_task=lambda _h, coro, _n: tasks.append(coro),
        async_on_unload=lambda _cb: None,
        add_update_listener=lambda cb: cb,
        _tasks=tasks,
    )


def _hass(rts: dict[str, Any], entries: list[Any]) -> SimpleNamespace:
    h_map: dict[tuple[str, str], Any] = {}
    events: list[tuple[str, dict[str, Any]]] = []

    def _upd(e: Any, *, options: Any = None, title: Any = None) -> None:
        e.options, e.title = options or e.options, title or e.title

    async def _call(dom: str, srv: str, data: dict[str, Any], **_kw: Any) -> Any:
        fn = h_map.get((dom, srv))
        return await fn(ServiceCall(hass, dom, srv, data)) if fn else None

    ce = SimpleNamespace(
        async_entries=lambda d: list(entries) if d == DOMAIN else [],
        async_update_entry=_upd,
        async_forward_entry_setups=AsyncMock(),
        async_unload_platforms=AsyncMock(return_value=True),
        async_reload=AsyncMock(),
    )
    sv = SimpleNamespace(
        has_service=lambda d, s: (d, s) in h_map,
        async_register=lambda d, s, fn, **_kw: h_map.__setitem__((d, s), fn),
        async_remove=lambda d, s: h_map.pop((d, s), None),
        async_call=_call,
        _handlers=h_map,
    )
    bus = SimpleNamespace(
        async_fire=lambda ev, p: events.append((ev, p)),
        async_listen_once=MagicMock(),
        _events=events,
    )
    hass = SimpleNamespace(
        data={DOMAIN: dict(rts)},
        config_entries=ce,
        services=sv,
        bus=bus,
        loop=asyncio.get_event_loop(),
        http=SimpleNamespace(register_view=MagicMock()),
    )
    return hass


async def _inv(hass: Any, srv: str, **data: Any) -> Any:
    return await hass.services._handlers[(DOMAIN, srv)](
        ServiceCall(hass, DOMAIN, srv, data)
    )


def _ci(text: str, cid: str | None = None) -> ConversationInput:
    return ConversationInput(text, Context(), cid, None, None, "en", agent_id=None)


async def test_conversation_and_ai_task() -> None:
    rt, added, ents = _rt(), [], []
    opts = {
        "ha_chat_project_name": "HA Chats",
        "ha_chat_max_keep": 3,
        "ha_chat_rotate_after_messages": 2,
        "ha_chat_auto_cleanup": True,
        "chat_model": "gemini",
        "system_prompt": "Sys",
    }
    entry = _entry(options=opts)
    await conversation.async_setup_entry(
        _hass({"e1": rt}, [entry]), entry, added.extend
    )
    assert len(added) == 1 and len(entry._tasks) == 0
    ent = added[0]
    ent.async_write_ha_state = MagicMock()
    assert (
        ent.supported_languages == "*"
        and ent.extra_state_attributes["project_name"] == "HA Chats"
    )
    with patch.object(conversation.template, "Template") as tpl:
        tpl.return_value.async_render.return_value = "Rendered"
        r1 = await ent.async_process(_ci("hi"))
        assert (
            r1.conversation_id == "ha_chat_e1"
            and r1.response.speech["plain"]["speech"] == "hello"
        )
        tpl.return_value.async_render.side_effect = RuntimeError("bad")
        assert (await ent.async_process(_ci("2nd", "c1"))).conversation_id == "c1"
    rt.client.async_rotate_ha_chat.side_effect = RuntimeError("rot")
    rt.client.async_run_prompt.side_effect = RuntimeError("boom")
    assert (
        "unavailable"
        in (await ent.async_process(_ci("3rd", "c1")))
        .response.speech["plain"]["speech"]
        .lower()
    )

    rt2 = _rt()
    await ai_task.async_setup_entry(_hass({"e1": rt2}, [entry]), entry, ents.extend)
    ai_ent, log = ents[0], SimpleNamespace(conversation_id="cl-1")
    r = await ai_ent._async_generate_data(GenDataTask("t", "hi"), log)
    assert r.data == "hello" and r.conversation_id == "cl-1"
    t_json = GenDataTask("t", "json", structure={"a": int})
    rt2.client.async_run_prompt.return_value = {"ok": True, "text": '{"a": 1}'}
    assert (await ai_ent._async_generate_data(t_json, log)).data == {"a": 1}
    rt2.client.async_run_prompt.return_value = {"ok": True, "text": "{bad"}
    assert (await ai_ent._async_generate_data(t_json, log)).data == "{bad"
    rt2.client.async_run_prompt.side_effect = RuntimeError("net")
    assert (await ai_ent._async_generate_data(GenDataTask("t", "x"), log)).data == ""


async def test_switch_button_select_image_platforms() -> None:
    rt, entry = _rt(), _entry()
    hass = _hass({"e1": rt}, [entry])
    sw, btns, sels, imgs = [], [], [], []
    await switch.async_setup_entry(hass, entry, sw.extend)
    sw[0].async_write_ha_state = sw[1].async_write_ha_state = MagicMock()
    assert sw[0].is_on is True
    await sw[0].async_turn_off()
    assert rt.quota_coordinator.auto_switch_override is False
    await sw[0].async_turn_on()
    assert rt.quota_coordinator.auto_switch_override is True and sw[1].is_on is False
    await sw[1].async_turn_on()
    assert entry.options[CONF_AUTO_RESUME] is True and sw[1].is_on is True
    await sw[1].async_turn_off()
    rt.client.async_set_auto_resume.assert_awaited_with(False)

    await button.async_setup_entry(hass, entry, btns.extend)
    await btns[0].async_press()
    rt.health_coordinator.async_refresh.assert_awaited()
    await btns[1].async_press()
    rt.client.async_restart.assert_awaited_once()
    await btns[3].async_press()
    rt.client.async_resume_task.assert_awaited_with(conversation_id="u-1")
    await btns[2].async_press()
    rt.client.async_switch_account.assert_awaited_with("b@e.com", reason="manual_button")
    rt.quota_coordinator._account_pool.best_switch_candidate.return_value = None
    await btns[2].async_press()
    rt.quota_coordinator.data = {"accounts": ["a@e.com"]}
    with pytest.raises(HomeAssistantError):
        await btns[2].async_press()

    await select.async_setup_entry(hass, entry, sels.extend)
    rt.quota_coordinator.data = {"accounts": ["b@e.com"], "active_account": "a@e.com"}
    assert sels[0].options == ["a@e.com", "b@e.com"]
    assert sels[0].current_option == "a@e.com"
    await sels[0].async_select_option("Not signed in")
    await sels[0].async_select_option("b@e.com")
    rt.quota_coordinator.async_set_updated_data.assert_called_once()
    rt.quota_coordinator.data = {}
    assert sels[0].options == ["Not signed in"]
    assert sels[0].current_option == "Not signed in"

    await image.async_setup_entry(hass, entry, imgs.extend)
    imgs[0].async_write_ha_state = MagicMock()
    assert await imgs[0].async_image() is None
    imgs[0].set_image(b"PNG")
    assert await imgs[0].async_image() == b"PNG" and imgs[0].image_last_updated


async def test_diagnostics_and_repairs() -> None:
    rt = _rt()
    entry = _entry(
        data={CONF_API_TOKEN: "s", "token": "t", "ok": "v"},
        options={"refresh_token": "r"},
    )
    hass = _hass({"e1": rt}, [entry])
    d = await diagnostics.async_get_config_entry_diagnostics(hass, entry)
    assert d["entry"]["data"][CONF_API_TOKEN] == "**REDACTED**"
    assert d["entry"]["data"]["token"] == "**REDACTED**"
    assert d["entry"]["data"]["ok"] == "v"
    assert d["entry"]["options"]["refresh_token"] == "**REDACTED**"
    assert d["quota"]["access_token"] == "**REDACTED**"
    assert d["quota"]["refresh_token"] == "**REDACTED**"

    flow = await repairs.async_create_fix_flow(hass, "reauth_e1", None)
    flow.hass, step = hass, flow.async_step_init
    assert (await step(None))["type"] == "form"
    with patch.object(ir, "async_delete_issue") as del_i:
        assert (await step({"oauth_json": '{"tok":"x"}'}))["type"] == "create_entry"
        del_i.assert_called_once_with(hass, DOMAIN, "reauth_e1")
    rt.client.async_login_account.side_effect = InvalidAuthError("bad")
    assert (await step({"oauth_json": "{bad}"}))["errors"][
        "base"
    ] == "invalid_oauth_json"
    rt.quota_coordinator.async_force_refresh.side_effect = InvalidAuthError("bad")
    assert (await step({"oauth_json": ""}))["errors"]["base"] == "invalid_auth"
    rt.quota_coordinator.async_force_refresh.side_effect = CannotConnectError("down")
    assert (await step({"oauth_json": ""}))["errors"]["base"] == "cannot_connect"


async def test_services_and_ai_services_matrix() -> None:
    rt1, rt2 = _rt("e1"), _rt("e2")
    e1 = _entry(
        "e1", {"host": "203.0.113.10", "port": 7681, "api_token": "t1"}, {}, "1"
    )
    e2 = _entry("e2", {"status_url": "http://203.0.113.11:7681/status"}, {}, "2")
    hass = _hass({"e1": rt1, "e2": rt2}, [e1, e2])
    try:
        await services.async_register_services(hass)
        await services.async_register_services(hass)
        with patch("homeassistant.helpers.frame.report_usage"):
            await async_ensure_supervisor(hass)
        for srv, kw in (
            ("refresh_quota", {}),
            ("refresh_quota", {"force": True}),
            ("restart_instance", {}),
            ("handoff_to_paseo", {"reason": "low"}),
            ("resume_task", {"conversation_id": "c1"}),
            ("dispatch_thread", {"prompt": "p"}),
            ("schedule_routine", {"prompt": "p"}),
            ("checkpoint_context", {"summary": "s"}),
            ("create_scrum_task", {"prompt": "t"}),
            ("add_scrum_subtask", {"task_id": "t1", "prompt": "s"}),
        ):
            await _inv(hass, srv, entry_id="e1", **kw)
        rt1.quota_coordinator.async_manual_refresh.assert_awaited()
        rt1.quota_coordinator.async_force_refresh.assert_awaited()
        dev_r = SimpleNamespace(async_get_device=MagicMock(return_value=None))
        sess = SimpleNamespace(post=AsyncMock())
        aio = "homeassistant.helpers.aiohttp_client.async_get_clientsession"
        cfg = "custom_components.agy_headless.config_flow._discover_companion_integrations"
        with (
            patch.object(dr, "async_get", return_value=dev_r),
            patch(aio, return_value=sess),
            patch(cfg, return_value={}),
        ):
            servers_resp = (await _inv(hass, "list_servers"))["servers"]
            assert len(servers_resp) == 2
            assert all("api_token" not in s for s in servers_resp)
            assert servers_resp[0]["has_api_token"] is True
            assert servers_resp[1]["has_api_token"] is False
            hass.data[DOMAIN]["stale_non_runtime"] = object()
            rt1.client.async_sync_providers = AsyncMock(return_value={"ok": True})
            rt2.client.async_sync_providers = AsyncMock(return_value={"ok": True})
            await _inv(hass, "sync_providers")
            hass.data[DOMAIN].pop("stale_non_runtime", None)
            fake_cm = MagicMock()
            fake_cm.__aenter__ = AsyncMock(return_value=SimpleNamespace(status=200))
            fake_cm.__aexit__ = AsyncMock(return_value=False)
            sess.post = MagicMock(return_value=fake_cm)
            await _inv(hass, "sync_cluster")
            sess.post.side_effect = RuntimeError("post err")
            await _inv(hass, "sync_integrations")
            assert sess.post.call_count >= 1
        ai_ok = [
            ("execute_ai_task", {"prompt": "hi", "auto_compact_threshold_pct": 75}),
            ("analyze_camera", {"camera_entity_id": "camera.front"}),
            ("suggest_automations", {}),
            ("generate_home_briefing", {}),
            ("generate_image", {"prompt": "cat"}),
            ("rotate_account", {"account": "b@e.com"}),
            ("rotate_account", {}),
            ("new_ha_chat", {}),
            ("cleanup_ha_chats", {}),
            ("compact_session", {"session_id": "s1"}),
            ("cleanup_sessions", {"archived_repos": ["r1"], "active_repos": ["r2"]}),
        ]
        for srv, kw in ai_ok:
            assert (await _inv(hass, srv, entry_id="e1", **kw))["ok"] is True
        for srv, kw in (ai_ok[0], ai_ok[6], ai_ok[7], ai_ok[8], ai_ok[9]):
            assert (await _inv(hass, srv, entry_id="x", **kw))["error"] == "no_instance"
        rt1.client.async_rotate_ha_chat.side_effect = RuntimeError("boom")
        assert not (await _inv(hass, "new_ha_chat", entry_id="e1"))["ok"]
        rt1.client.async_compact_session.side_effect = RuntimeError("cmp")
        assert not (await _inv(hass, "compact_session", entry_id="e1", session_id="s1"))[
            "ok"
        ]
        assert (await _inv(hass, "wake_node", node_id="n1"))["dispatched_via"] == "event"
        w = await _inv(hass, "wake_node", node_id="n1", notify_service="notify.phone")
        assert w["dispatched_via"] == "notify.phone"
        assert (await _inv(hass, "route_task", prompt="hi", dry_run=True))["ok"] is True
        assert isinstance(await _inv(hass, "run_supervisor_tick", dry_run=True), dict)
    finally:
        unsub = hass.data.get(DOMAIN, {}).pop("_quota_reset_watcher_unsub", None)
        if callable(unsub):
            unsub()


async def test_init_helpers_setup_and_unload() -> None:
    fn = init_mod._resolve_device_model
    assert "AccountChooser" in init_mod._build_visit_url("u@e.com")
    assert init_mod._build_visit_url(None) == "https://antigravity.google.com/"
    assert "Home Assistant" in fn(INSTANCE_TYPE_ADDON, "ha-addon")
    assert "Docker" in fn("remote", "standalone-docker")
    assert "Remote" in fn("remote", "x")
    entry = _entry("e1", {"instance_type": INSTANCE_TYPE_ADDON}, title="agy")
    hass, rt = _hass({}, [entry]), _rt("e1")
    rt.health_coordinator.data = {
        "quota_exhausted": True,
        "mac_address": "00:11:22:33:44:55",
    }
    store = SimpleNamespace(
        async_load=AsyncMock(return_value=None), async_save=AsyncMock()
    )
    dev_r = SimpleNamespace(
        async_get_device=MagicMock(return_value=None), async_update_device=MagicMock()
    )
    a_names = "async_register_services async_ensure_supervisor".split()
    m_names = (
        "async_get_clientsession async_register_ws_api async_register_node_views "
        "async_register_a2a_views async_setup_mcp_server"
    ).split()
    p = {
        "Store": MagicMock(return_value=store),
        "AgyHealthCoordinator": MagicMock(return_value=rt.health_coordinator),
        "AgyQuotaCoordinator": MagicMock(return_value=rt.quota_coordinator),
        "async_setup_panel": AsyncMock(return_value=lambda: None),
        "async_unload_supervisor": AsyncMock(),
        **{n: AsyncMock() for n in a_names},
        **{n: MagicMock() for n in m_names},
    }
    with (
        patch.multiple(init_mod, **p),
        patch.object(dr, "async_get", return_value=dev_r),
    ):
        assert await init_mod.async_setup_entry(hass, entry) is True
        assert "e1" in hass.data[DOMAIN]
        hass.data[DOMAIN]["_image_entity_e1"] = object()
        for c in entry._tasks:
            c.close()
        await init_mod._async_update_listener(hass, entry)
        hass.config_entries.async_reload.assert_awaited_once_with("e1")
        assert await init_mod.async_unload_entry(hass, entry) is True
        assert "e1" not in hass.data[DOMAIN]
        assert "_image_entity_e1" not in hass.data[DOMAIN]
        p["async_unload_supervisor"].assert_awaited_once()
