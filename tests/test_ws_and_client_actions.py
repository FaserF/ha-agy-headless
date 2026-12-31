"""Unit tests for ws_chat, ws_quota, ws_node, client, and client_actions."""

from __future__ import annotations

import inspect
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import aiohttp
import pytest

from custom_components.agy_headless import ws_chat, ws_node, ws_quota
from custom_components.agy_headless.client import AgyHeadlessClient
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.exceptions import (
    CannotConnectError,
    InvalidAuthError,
    RateLimitedError,
)

BASE = "http://203.0.113.10:7681/status"
HUB = "https://hub.example.test/api/agy/status/dell"
OK = {"ok": True}


class _Conn:
    def __init__(self) -> None:
        self.results, self.errors = [], []

    def send_result(self, mid: int, data: dict) -> None:
        self.results.append((mid, data))

    def send_error(self, mid: int, code: str, msg: str) -> None:
        self.errors.append((mid, code, msg))


class _Resp:
    def __init__(self, status=200, body=None, hdrs=None, text="", err=None):
        self.status, self._body = status, {} if body is None else body
        self.headers, self._text, self._err = hdrs or {}, text, err

    async def json(self):
        if self._err:
            raise self._err
        return self._body

    async def text(self) -> str:
        if self._text:
            return self._text
        return json.dumps(self._body) if self._body else ""

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_a):
        return False


class _Req:
    def __init__(self, hdrs=None, body=None, query=None):
        self.headers, self._body, self.query = hdrs or {}, body or {}, query or {}

    async def json(self) -> dict:
        return self._body


class _WS:
    def __init__(self, msgs: list[dict | str]):
        self._msgs, self.sent = msgs, []

    async def prepare(self, _r) -> None:
        return None

    async def send_json(self, d: dict) -> None:
        self.sent.append(d)

    def __aiter__(self):
        self._it = iter(self._msgs)
        return self

    async def __anext__(self):
        try:
            it = next(self._it)
        except StopIteration:
            raise StopAsyncIteration from None
        raw = it if isinstance(it, str) else json.dumps(it)
        return SimpleNamespace(
            type=aiohttp.WSMsgType.TEXT, json=lambda r=raw: json.loads(r)
        )


async def _call(fn, hass, msg: dict):
    c = _Conn()
    await inspect.unwrap(fn)(hass, c, {"id": 1, **msg})
    return (None, c.errors[-1][1]) if c.errors else (c.results[-1][1], None)


def _rt(cli=None, tok="tok-1"):
    if cli is None:
        cli = MagicMock(api_token=tok)
        cli.async_scrum_request = AsyncMock(return_value=OK)
        cli.async_run_prompt = AsyncMock(return_value={"ok": True, "text": "hi"})
        cli.async_compact_session = AsyncMock(return_value={"ok": True, "done": 1})
    return SimpleNamespace(
        client=cli, quota_coordinator=SimpleNamespace(async_force_refresh=AsyncMock())
    )


def _hass(entries=None):
    ev: list[tuple[str, dict]] = []
    bus = SimpleNamespace(async_fire=lambda e, d: ev.append((e, d)), events=ev)
    http = SimpleNamespace(register_view=MagicMock())
    return SimpleNamespace(data={DOMAIN: dict(entries or {})}, bus=bus, http=http)


@pytest.mark.asyncio
async def test_ws_chat_all() -> None:
    empty, cli = _hass({"_meta": object()}), MagicMock()
    hass, rt = _hass({"e1": _rt(cli)}), _rt()
    h2, rc = _hass({"e1": rt}), rt.client
    assert (await _call(ws_chat.ws_sessions, empty, {}))[0]["ok"] is False
    side = [{"sessions": [{"id": "s1"}], "total": 5}, {"projects": [1]}, {}, {}]
    cli.async_scrum_request = AsyncMock(side_effect=side)
    q = {"entry_id": "e1", "q": "a", "project": "p1", "include_empty": True}
    r, _ = await _call(ws_chat.ws_sessions, hass, q)
    assert r["ok"] and r["total"] == 5 and r["projects"] == [1]

    err = RuntimeError("e")
    cli.async_scrum_request = AsyncMock(side_effect=[err, {"threads": [1]}, err, err])
    with patch.object(ws_chat, "async_cached_scrum_get", AsyncMock(side_effect=err)):
        assert (await _call(ws_chat.ws_sessions, hass, {}))[0]["sessions"] == [1]

    hf, af = ws_chat.ws_session_history, ws_chat.ws_session_action
    assert (await _call(hf, empty, {"session_id": "s1"}))[0]["error"] == "no_instance"
    cli.async_scrum_request = AsyncMock(return_value={"ok": True, "messages": [1]})
    assert (await _call(hf, hass, {"session_id": "s1"}))[0]["messages"] == [1]
    cli.async_scrum_request = AsyncMock(side_effect=err)
    assert (await _call(hf, hass, {"session_id": "s1"}))[0]["error"] == "e"

    assert not (await _call(af, empty, {"action": "pin", "session_id": "s1"}))[0]["ok"]
    cli.async_scrum_request = AsyncMock(return_value=OK)
    for ex in ({"action": "pin"}, {"action": "rename"}, {"action": "delete"}):
        assert (await _call(af, hass, {"session_id": "s1", **ex}))[0]["ok"]
    cli.async_scrum_request = AsyncMock(side_effect=err)
    assert (await _call(af, hass, {"action": "delete", "session_id": "s1"}))[0]["error"]

    sp, cp, cl = (
        ws_chat.ws_send_prompt,
        ws_chat.ws_compact_session,
        ws_chat.ws_cleanup_sessions,
    )
    assert (await _call(sp, empty, {"prompt": "hi"}))[0]["error"] == "no_instance"
    pm = {"prompt": "hi", "model": "m", "cwd": "/w", "conversation_id": "c1"}
    r, _ = await _call(sp, h2, {**pm, "auto_compact_threshold_pct": 80})
    assert r["text"] == "hi"
    rc.async_run_prompt = AsyncMock(return_value="raw")
    assert (await _call(sp, h2, {"prompt": "hi"}))[0]["output"] == "raw"
    rc.async_run_prompt = AsyncMock(side_effect=err)
    assert (await _call(sp, h2, {"prompt": "hi"}))[0]["error"] == "e"

    assert not (await _call(cp, empty, {"session_id": "s1"}))[0]["ok"]
    assert (await _call(cp, h2, {"session_id": "s1"}))[0]["done"] == 1
    rc.async_compact_session = AsyncMock(side_effect=err)
    assert (await _call(cp, h2, {"session_id": "s1"}))[0]["error"] == "e"

    assert not (await _call(cl, empty, {}))[0]["ok"]
    rc.async_scrum_request = AsyncMock(return_value={"ok": True, "removed": 2})
    cm = {"older_than_days": -3, "archived_repos": ["r1"], "active_repos": ["r2"]}
    assert (await _call(cl, h2, cm))[0]["removed"] == 2
    assert rc.async_scrum_request.call_args.kwargs["payload"]["older_than_days"] == 0
    rc.async_scrum_request = AsyncMock(return_value="bad")
    assert (await _call(cl, h2, {}))[0]["error"] == "invalid_response"
    rc.async_scrum_request = AsyncMock(side_effect=err)
    assert (await _call(cl, h2, {}))[0]["error"] == "e"


@pytest.mark.asyncio
async def test_ws_quota_all() -> None:
    empty, rt = _hass(), _rt()
    hass = _hass({"e1": rt})
    cmds = (
        (ws_quota.ws_scrum_state, {}),
        (ws_quota.ws_quotanap_action, {"action": "status"}),
        (ws_quota.ws_oauth_login, {"action": "start"}),
        (ws_quota.ws_update_settings, {}),
        (ws_quota.ws_switch_account, {"account": "a@x.com"}),
        (ws_quota.ws_logout_account, {"account": "a@x.com"}),
        (ws_quota.ws_quota_overview, {}),
    )
    for fn, m in (*cmds, (ws_quota.ws_usage, {})):
        assert not (await _call(fn, empty, m))[0]["ok"]
    sc = ws_quota.ws_scrum_action
    assert (
        await _call(sc, empty, {"method": "GET", "path": "api/scrum/tasks"})
    )[1] == "not_found"
    for bad_path in (
        "api/settings",
        "api/scrum/../settings",
        "https://evil.test/api/scrum/tasks",
        "api/scrum\\..\\settings",
    ):
        assert (await _call(sc, hass, {"method": "GET", "path": bad_path}))[
            1
        ] == "invalid_path"

    from homeassistant.exceptions import Unauthorized

    non_admin_conn = _Conn()
    non_admin_conn.user = SimpleNamespace(is_admin=False)
    with pytest.raises(Unauthorized):
        ws_quota.ws_scrum_action(
            hass, non_admin_conn, {"id": 1, "method": "GET", "path": "api/scrum/tasks"}
        )

    rt.client.async_scrum_request = AsyncMock(side_effect=[OK, {"repos": ["r1"]}])
    assert (await _call(ws_quota.ws_scrum_state, hass, {}))[0]["repos"] == ["r1"]
    rt.client.async_scrum_request = AsyncMock(return_value=OK)
    assert (await _call(sc, hass, {"method": "POST", "path": "api/scrum/ideas"}))[0][
        "ok"
    ]
    assert (await _call(ws_quota.ws_quotanap_action, hass, {"action": "status"}))[0][
        "ok"
    ]
    assert rt.client.async_scrum_request.call_args.args[0] == "GET"
    rt.client.async_scrum_request = AsyncMock(return_value="raw")
    r, _ = await _call(ws_quota.ws_quotanap_action, hass, {"action": "checkpoint"})
    assert r["data"] == "raw"
    rt.client.async_scrum_request = AsyncMock(return_value={"url": "https://x.test"})
    await _call(ws_quota.ws_oauth_login, hass, {"action": "start"})
    await _call(ws_quota.ws_oauth_login, hass, {"action": "code", "code": "abc"})
    assert rt.client.async_scrum_request.call_args.args[1] == "api/accounts/login/code"

    g = "async_cached_scrum_get"
    with patch.object(ws_quota, g, AsyncMock(side_effect=[OK, {"sessions": [1]}])):
        assert (await _call(ws_quota.ws_usage, hass, {}))[0]["sessions"] == [1]
    with patch.object(ws_quota, g, AsyncMock(side_effect=RuntimeError("u"))):
        assert not (await _call(ws_quota.ws_usage, hass, {}))[0]["summary"]["available"]

    rt.client.async_scrum_request = AsyncMock(return_value=OK)
    await _call(ws_quota.ws_update_settings, hass, {"action": "force_update"})
    assert rt.client.async_scrum_request.call_args.args[1] == "update-cli"
    await _call(ws_quota.ws_update_settings, hass, {"updates": {"k": "v"}})
    await _call(ws_quota.ws_switch_account, hass, {"account": "b@x.com"})
    await _call(ws_quota.ws_logout_account, hass, {"account": "b@x.com"})
    assert rt.quota_coordinator.async_force_refresh.await_count == 2
    assert (await _call(ws_quota.ws_quota_overview, hass, {"provider": "gemini"}))[0][
        "ok"
    ]

    rt.client.async_scrum_request = AsyncMock(side_effect=RuntimeError("boom"))
    for fn, m in cmds:
        assert (await _call(fn, hass, m))[0]["error"] == "boom"
    _, se = await _call(
        ws_quota.ws_scrum_action, hass, {"method": "GET", "path": "api/scrum/tasks"}
    )
    assert se == "scrum_error"

    mod = "custom_components.agy_headless.cluster_ops"
    s, rb = AsyncMock(return_value={"n": 2}), AsyncMock(return_value={"m": 1})
    with (
        patch(f"{mod}.async_sync_cluster_tokens", s),
        patch(f"{mod}.async_rebalance_cluster", rb),
    ):
        assert (await _call(ws_quota.ws_cluster_sync_tokens, hass, {}))[0]["n"] == 2
        assert (await _call(ws_quota.ws_cluster_rebalance, hass, {}))[0]["m"] == 1


@pytest.mark.asyncio
async def test_ws_node_all() -> None:
    hass = _hass({"_cluster_tokens": {"ctok"}, "e1": _rt(tok="ntok")})
    auth = {"Authorization": "Bearer ntok"}
    for h in ({}, {"Authorization": "Bearer  "}, {"Authorization": "Bearer bad"}):
        assert not ws_node._authorize_request(hass, _Req(h))
    assert ws_node._authorize_request(hass, _Req(auth))
    assert ws_node._authorize_request(hass, _Req({"Authorization": "Bearer ctok"}))

    hv, sv = ws_node.AgyNodeHealthView(hass), ws_node.AgyNodeStateView(hass)
    bv, wv = ws_node.AgyNodeBackupView(hass), ws_node.AgyNodeWebSocketView(hass)
    assert (await hv.get(_Req())).status == 401
    assert (await hv.get(_Req(auth))).status == 200
    assert (await sv.post(_Req())).status == 401
    assert (await sv.post(_Req(auth, {}))).status == 400
    assert (await sv.post(_Req(auth, {"node_id": "n1", "state": "x"}))).status == 200
    assert ws_node._get_node_registry(hass)["n1"]["state"] == "online"

    assert (await bv.post(_Req())).status == 401
    assert (await bv.post(_Req(auth, {}))).status == 400
    assert (await bv.post(_Req(auth, {"node_id": "n1", "cfg": 1}))).status == 200
    assert (await bv.get(_Req())).status == 401
    assert (await bv.get(_Req(auth, query={"node_id": "none"}))).status == 404
    assert (await bv.get(_Req(auth, query={"node_id": "n1"}))).status == 200

    assert ws_node.queue_task_for_node(hass, "n1", {"p": "hi"}) == 1
    hass.data[DOMAIN]["_account_pool"] = SimpleNamespace(export=lambda: {"a@x.com": {}})
    assert (await wv.get(_Req())).status == 401
    msgs = [
        "bad-json",
        {"type": "heartbeat", "state": "busy"},
        {"type": "account_switch_request", "target_account": "a@x.com"},
        {"type": "accounts_sync"},
    ]
    fws = _WS(msgs)
    with patch.object(ws_node.web, "WebSocketResponse", return_value=fws):
        await wv.get(_Req(auth, query={"node_id": "n1"}))
    got = [m["type"] for m in fws.sent]
    assert got == ["queued_tasks", "ack", "account_switch_ack", "accounts_sync_ack"]
    assert hass.bus.events[0][1]["target_account"] == "a@x.com"
    assert ws_node._get_node_registry(hass)["n1"]["state"] == "offline"
    ws_node.async_register_node_views(hass)
    ws_node.async_register_node_views(hass)
    assert hass.http.register_view.call_count == 4


@pytest.mark.asyncio
async def test_client_and_actions_all() -> None:
    sess = MagicMock()
    hub = AgyHeadlessClient(sess, "remote", status_url=HUB, api_token="t1")
    assert hub.api_token == "t1" and hub.base_url.endswith("/api/agy/proxy/dell")
    assert hub._action_url("r").endswith("/api/agy/nodes/dell/r")
    assert hub._headers()["Authorization"] == "Bearer t1"

    cli = AgyHeadlessClient(sess, "remote", status_url=BASE)
    assert cli.base_url == "http://203.0.113.10:7681"
    assert cli._action_url("r") == "http://203.0.113.10:7681/r"
    assert "Authorization" not in cli._headers()

    sess.get = MagicMock(
        return_value=_Resp(200, {"data": {"running": 1, "cli_version": "1.2"}})
    )
    assert (await cli.async_get_health())["version"] == "1.2"
    for r, exc in (
        (_Resp(302, hdrs={"Location": "/l"}), InvalidAuthError),
        (_Resp(401), InvalidAuthError),
        (_Resp(429), RateLimitedError),
        (_Resp(500), CannotConnectError),
    ):
        sess.get = MagicMock(return_value=r)
        with pytest.raises(exc):
            await cli._get_json(BASE)
    sess.get = MagicMock(side_effect=aiohttp.ClientError("down"))
    with pytest.raises(CannotConnectError):
        await cli._get_json(BASE)

    no_u = AgyHeadlessClient(sess, "remote")
    with pytest.raises(CannotConnectError):
        await no_u.async_get_health()
    with pytest.raises(CannotConnectError):
        no_u._action_url("r")

    ad = AgyHeadlessClient(sess, "addon", addon_slug="antigravity_headless")
    ad._hassio_addon_info = AsyncMock(
        return_value={"hostname": "agy", "state": "started"}
    )  # type: ignore[method-assign]
    sess.get = MagicMock(side_effect=aiohttp.ClientError("off"))
    assert await ad.async_resolve_base_url() == "http://agy:7681"
    assert (await ad.async_get_health())["reachable"] is True
    assert (await ad.async_get_quota())["tos_status"] == "ok"
    ad._hassio_addon_info = AsyncMock(return_value={})  # type: ignore[method-assign]
    with pytest.raises(CannotConnectError):
        await ad.async_get_health()

    sess.post = MagicMock(return_value=_Resp(200, ["ok"]))
    assert await cli._post_action("ping") == OK
    for r, exc in (
        (_Resp(302, hdrs={"Location": "/a"}), InvalidAuthError),
        (_Resp(400, {"error": "invalid_json"}), InvalidAuthError),
        (_Resp(500, err=ValueError("bad")), CannotConnectError),
    ):
        sess.post = MagicMock(return_value=r)
        with pytest.raises(exc):
            await cli._post_action("ping")
    sess.post = MagicMock(side_effect=aiohttp.ClientError("net"))
    with pytest.raises(CannotConnectError):
        await cli._post_action("ping")

    sess.post = MagicMock(
        side_effect=[_Resp(404), _Resp(200, {"ok": 1, "active": "b"})]
    )
    assert (await cli.async_switch_account("b", auto_resume=True))["active"] == "b"
    sess.post = MagicMock(side_effect=[_Resp(500, {"error": "boom"})])
    with pytest.raises(CannotConnectError):
        await cli.async_switch_account("b")

    cli._post_action = AsyncMock(return_value=OK)  # type: ignore[method-assign]
    for m, a in (
        ("restart", ()),
        ("cluster_sync", ()),
        ("cluster_accounts_sync", ()),
        ("cluster_rebalance", ()),
        ("resume_task", ("c1", "go")),
        ("set_auto_resume", (False,)),
        ("login_account", ("{}",)),
        ("logout_account", ("a@x.com",)),
        ("dispatch_thread", ("t", "p", "s1")),
        ("schedule_routine", ("r", "5m", "p")),
        ("checkpoint_context", ("s1", "s")),
        ("rename_node", ("Dell",)),
    ):
        await getattr(cli, f"async_{m}")(*a)
    assert cli._post_action.await_count == 12

    u = "https://x.test/r"
    sess.get = MagicMock(return_value=_Resp(200, {"version": "9.9"}))
    assert (await cli.async_get_latest_cli_version(u))["version"] == "9.9"
    sess.get = MagicMock(return_value=_Resp(500))
    assert await cli.async_get_latest_cli_version(u) == {}
    sess.get = MagicMock(side_effect=aiohttp.ClientError("e"))
    assert await cli.async_get_latest_cli_version(u) == {}
    sess.get = MagicMock(return_value=_Resp(304))
    assert (await cli.async_get_github_release_notes(u, "e1"))[2] == "e1"
    sess.get = MagicMock(return_value=_Resp(429, hdrs={"Retry-After": "60"}))
    assert (await cli.async_get_github_release_notes(u))[3]
    sess.get = MagicMock(
        return_value=_Resp(200, {"body": "N", "tag_name": "v2"}, {"ETag": "e2"})
    )
    assert await cli.async_get_github_release_notes(u) == ("N", "2", "e2", None)
    sess.get = MagicMock(return_value=_Resp(200, text='version: "1.4.2"\n'))
    assert await cli.async_get_latest_headless_version(u) == "1.4.2"
    sess.get = MagicMock(return_value=_Resp(404))
    assert await cli.async_get_latest_headless_version(u) is None

    cli._post_action = AsyncMock(return_value={"ok": False})  # type: ignore[method-assign]
    with pytest.raises(CannotConnectError):
        await cli.async_update_cli()
    cli._post_action = AsyncMock(side_effect=[CannotConnectError("HTTP 404"), OK])  # type: ignore[method-assign]
    assert (await cli.async_update_headless())["ok"] is True

    sess.request = MagicMock(return_value=_Resp(200, OK))
    for m, a in (
        ("get_settings", ()),
        ("update_settings", ({"a": 1},)),
        ("force_quota_probe", ()),
        ("compact_session", ("s/1",)),
        ("rotate_ha_chat", ("p", 3)),
        ("prune_project_sessions", ("p", 2)),
        ("a2a_rpc", ("tasks/get", {"id": "1"})),
        ("get_agent_card", ()),
    ):
        await getattr(cli, f"async_{m}")(*a)
    for r, exc in ((_Resp(403), InvalidAuthError), (_Resp(500), CannotConnectError)):
        sess.request = MagicMock(return_value=r)
        with pytest.raises(exc):
            await cli.async_scrum_request("GET", "api/settings")

    sess.post = MagicMock(return_value=_Resp(200, {"output": "done"}))
    kw = {
        "model": "m",
        "cwd": "/w",
        "session_id": "s1",
        "auto_compact_threshold_pct": 70,
    }
    res = await cli.async_run_prompt("hi", system_prompt="sys", **kw)
    assert res["ok"] and res["text"] == "done"
    sess.post = MagicMock(return_value=_Resp(409, {"detail": "busy_active_turn"}))
    assert (await cli.async_run_prompt("hi"))["status"] == 409
    sess.post = MagicMock(return_value=_Resp(401))
    with pytest.raises(InvalidAuthError):
        await cli.async_run_prompt("hi")
    sess.post = MagicMock(return_value=_Resp(502, {"error": "gw"}))
    assert (await cli.async_run_prompt("hi"))["error"] == "gw"
    sess.post = MagicMock(side_effect=TimeoutError("to"))
    assert not (await cli.async_run_prompt("hi"))["ok"]
    assert (await no_u.async_run_prompt("hi"))["error"] == "no_base_url"
