"""Tests for durable ws_node Store persistence and autonomous handoff_to_paseo lifecycle."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.agy_headless import services_handoff, ws_node
from custom_components.agy_headless.const import (
    CONF_PASEO_API_KEY,
    CONF_PASEO_ENABLED,
    CONF_PASEO_URL,
    DOMAIN,
)


class _FakeStore:
    """In-memory stand-in for homeassistant.helpers.storage.Store."""

    def __init__(self, initial: dict[str, Any] | None = None) -> None:
        self.data: dict[str, Any] | None = initial
        self.saves: list[dict[str, Any]] = []

    async def async_load(self) -> dict[str, Any] | None:
        return self.data

    async def async_save(self, payload: dict[str, Any]) -> None:
        self.data = payload
        self.saves.append(payload)


class _Req:
    def __init__(
        self,
        headers: dict[str, str] | None = None,
        body: Any = None,
        query: dict[str, str] | None = None,
    ) -> None:
        self.headers = headers or {}
        self._body = body
        self.query = query or {}

    async def json(self) -> Any:
        return self._body


class _FakeWS:
    def __init__(self) -> None:
        self.sent: list[dict[str, Any]] = []

    async def prepare(self, request: Any) -> None:
        return None

    async def send_json(self, payload: dict[str, Any]) -> None:
        self.sent.append(payload)

    def __aiter__(self) -> _FakeWS:
        return self

    async def __anext__(self) -> Any:
        raise StopAsyncIteration


def _make_hass(store: _FakeStore | None = None, tok: str = "tok") -> Any:
    rt = SimpleNamespace(client=SimpleNamespace(api_token=tok))
    domain_data: dict[str, Any] = {"e1": rt}
    if store is not None:
        domain_data["_node_state_store"] = store
    return SimpleNamespace(
        data={DOMAIN: domain_data},
        config=SimpleNamespace(path=lambda *a: "/tmp/ha"),
        bus=SimpleNamespace(async_fire=MagicMock()),
        async_create_task=MagicMock(),
    )


@pytest.mark.asyncio
async def test_ws_node_backup_persists_and_reloads() -> None:
    shared_store = _FakeStore()
    auth = {"Authorization": "Bearer tok"}
    hass1 = _make_hass(shared_store)
    bv1 = ws_node.AgyNodeBackupView(hass1)
    res_post = await bv1.post(_Req(auth, {"node_id": "pixel-10", "cfg": {"a": 1}}))
    assert res_post.status == 200
    assert len(shared_store.saves) == 1
    assert shared_store.data["backups"]["pixel-10"]["cfg"] == {"a": 1}

    # Simulate HA restart with empty in-memory domain_data pointing to the same Store.
    hass2 = _make_hass(shared_store)
    bv2 = ws_node.AgyNodeBackupView(hass2)
    res_get = await bv2.get(_Req(auth, query={"node_id": "pixel-10"}))
    assert res_get.status == 200
    assert ws_node._get_backup_store(hass2)["pixel-10"]["cfg"] == {"a": 1}


@pytest.mark.asyncio
async def test_ws_node_task_queue_persists_reloads_and_drains() -> None:
    shared_store = _FakeStore()
    hass1 = _make_hass(shared_store)
    count = await ws_node.async_queue_task_for_node(
        hass1, "pixel-10", {"prompt": "run pytest"}
    )
    assert count == 1
    assert shared_store.data["task_queue"]["pixel-10"][0]["prompt"] == "run pytest"

    # Restart and drain via Reverse-WS connect.
    hass2 = _make_hass(shared_store)
    wv = ws_node.AgyNodeWebSocketView(hass2)
    fws = _FakeWS()
    with patch.object(ws_node.web, "WebSocketResponse", return_value=fws):
        await wv.get(_Req({"Authorization": "Bearer tok"}, query={"node_id": "pixel-10"}))
    assert len(fws.sent) == 1
    assert fws.sent[0]["type"] == "queued_tasks"
    assert fws.sent[0]["tasks"][0]["prompt"] == "run pytest"
    assert shared_store.data["task_queue"] == {}


@pytest.mark.asyncio
async def test_ws_node_load_failure_is_non_fatal() -> None:
    broken = _FakeStore()
    broken.async_load = AsyncMock(side_effect=OSError("disk error"))  # type: ignore[method-assign]
    hass = _make_hass(broken)
    await ws_node.async_load_node_store(hass)
    assert ws_node._get_backup_store(hass) == {}


def test_select_paseo_candidate_prefers_target_then_online_then_entry_url() -> None:
    cands = [
        {"entry_id": "p1", "name": "Oracle Paseo", "online": True, "sleeping": False},
        {"entry_id": "p2", "name": "Dell Paseo", "online": True, "sleeping": False},
    ]
    hass = SimpleNamespace(config_entries=SimpleNamespace(async_entries=lambda d: []))
    with patch.object(services_handoff, "list_paseo_candidates", return_value=cands):
        picked = services_handoff.select_paseo_candidate(hass, "dell")
        assert picked is not None and picked["entry_id"] == "p2"
        fallback = services_handoff.select_paseo_candidate(hass, "missing")
        assert fallback is not None and fallback["entry_id"] == "p1"

    entry = SimpleNamespace(
        entry_id="agy1",
        title="AGY Dell",
        data={
            CONF_PASEO_ENABLED: True,
            CONF_PASEO_URL: "http://paseo.local:8080/",
            CONF_PASEO_API_KEY: "pkey",
        },
        options={},
    )
    hass2 = SimpleNamespace(
        config_entries=SimpleNamespace(async_entries=lambda d: [entry])
    )
    with patch.object(services_handoff, "list_paseo_candidates", return_value=[]):
        picked_cfg = services_handoff.select_paseo_candidate(hass2, "dell")
        assert picked_cfg is not None
        assert picked_cfg["base_url"] == "http://paseo.local:8080"
        assert picked_cfg["api_token"] == "pkey"


@pytest.mark.asyncio
async def test_handoff_checkpoints_dispatches_and_emits_event() -> None:
    fired: list[tuple[str, dict[str, Any]]] = []
    hass = SimpleNamespace(
        bus=SimpleNamespace(async_fire=lambda ev, data: fired.append((ev, data))),
        config_entries=SimpleNamespace(async_entries=lambda d: []),
    )
    rt = SimpleNamespace(
        client=SimpleNamespace(
            async_checkpoint_context=AsyncMock(return_value={"id": "cp-1"})
        ),
        health_coordinator=SimpleNamespace(data={"active_session_id": "sess-42"}),
        quota_coordinator=SimpleNamespace(data={"active_account": "user@example.com"}),
    )
    cand = {"entry_id": "p2", "name": "Dell Paseo", "online": True, "sleeping": False}
    with patch.object(
        services_handoff,
        "async_dispatch_paseo_task",
        AsyncMock(return_value={"ok": True, "runtime": "paseo", "task_id": "t-9"}),
    ) as mock_dispatch:
        res = await services_handoff.async_execute_handoff_to_paseo(
            hass,
            "e1",
            rt,
            reason="quota_exhausted",
            target_node="dell",
            candidate=cand,
        )
    assert res["dispatched"] is True
    assert res["checkpoint"] == {"id": "cp-1"}
    assert res["session_id"] == "sess-42"
    assert res["candidate"] == "Dell Paseo"
    rt.client.async_checkpoint_context.assert_awaited_once()
    mock_dispatch.assert_awaited_once()
    assert len(fired) == 1
    assert fired[0][0] == services_handoff.EVENT_HANDOFF_TRIGGERED
    assert fired[0][1]["dispatched"] is True


@pytest.mark.asyncio
async def test_handoff_survives_checkpoint_error_and_missing_candidate() -> None:
    fired: list[tuple[str, dict[str, Any]]] = []
    hass = SimpleNamespace(
        bus=SimpleNamespace(async_fire=lambda ev, data: fired.append((ev, data))),
        config_entries=SimpleNamespace(async_entries=lambda d: []),
    )
    rt = SimpleNamespace(
        client=SimpleNamespace(
            async_checkpoint_context=AsyncMock(side_effect=RuntimeError("boom"))
        ),
        health_coordinator=SimpleNamespace(data={"active_session_id": "sess-99"}),
        quota_coordinator=SimpleNamespace(data={}),
    )
    with patch.object(services_handoff, "list_paseo_candidates", return_value=[]):
        res = await services_handoff.async_execute_handoff_to_paseo(
            hass,
            "e1",
            rt,
            reason="quota_exhausted",
            target_node="dell",
        )
    assert res["dispatched"] is False
    assert res["checkpoint"] is None
    assert res["dispatch_result"] == {"ok": False, "error": "no_paseo_candidate"}
    assert len(fired) == 1
