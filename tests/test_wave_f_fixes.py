"""Regression tests for Wave F1 fixes: init locks, image guards, MCP params, unban tracking."""

from __future__ import annotations

import asyncio
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

import pytest

from custom_components.agy_headless import (
    _async_get_account_pool,
    _async_get_github_cache,
)
from custom_components.agy_headless.cache_pool import AccountPoolCache
from custom_components.agy_headless.client import AgyHeadlessClient
from custom_components.agy_headless.client_image import _MAX_IMAGE_BYTES
from custom_components.agy_headless.const import DOMAIN, INSTANCE_TYPE_REMOTE
from custom_components.agy_headless.mcp_core import McpServerCore

_PNG_BYTES = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16


class _FakeStreamContent:
    def __init__(self, payload: bytes) -> None:
        self._payload = payload
        self.requested_limits: list[int] = []

    async def read(self, n: int = -1) -> bytes:
        self.requested_limits.append(n)
        return self._payload if n < 0 else self._payload[:n]


class _FakeResp:
    def __init__(
        self,
        *,
        status: int = 200,
        headers: dict[str, str] | None = None,
        body: bytes = b"",
        json_body: Any = None,
        use_stream: bool = False,
    ) -> None:
        self.status = status
        self.headers = headers or {}
        self._body = body
        self._json_body = json_body
        self.content = _FakeStreamContent(body) if use_stream else None

    async def __aenter__(self) -> _FakeResp:
        return self

    async def __aexit__(self, *args: object) -> bool:
        return False

    async def read(self) -> bytes:
        return self._body

    async def json(self, content_type: str | None = None) -> Any:
        return self._json_body


class _FakeSession:
    def __init__(self, *, post_resp: _FakeResp | None = None, get_resp: _FakeResp | None = None) -> None:
        self._post_resp = post_resp
        self._get_resp = get_resp

    def post(self, *args: Any, **kwargs: Any) -> _FakeResp:
        assert self._post_resp is not None
        return self._post_resp

    def get(self, *args: Any, **kwargs: Any) -> _FakeResp:
        assert self._get_resp is not None
        return self._get_resp


@pytest.mark.asyncio
async def test_concurrent_account_pool_and_github_cache_init_single_load() -> None:
    pool_loads = 0
    gh_loads = 0

    class _SlowStore:
        def __init__(self, hass: Any, version: int, key: str) -> None:
            self.key = key

        async def async_load(self) -> dict[str, Any]:
            nonlocal pool_loads, gh_loads
            await asyncio.sleep(0.02)
            if "pool" in self.key:
                pool_loads += 1
            else:
                gh_loads += 1
            return {}

    hass = SimpleNamespace(data={DOMAIN: {}})
    with patch.dict(_async_get_account_pool.__globals__, {"Store": _SlowStore}):
        (p1, s1), (p2, s2) = await asyncio.gather(
            _async_get_account_pool(hass),  # type: ignore[arg-type]
            _async_get_account_pool(hass),  # type: ignore[arg-type]
        )
        (g1, gs1, gl1), (g2, gs2, gl2) = await asyncio.gather(
            _async_get_github_cache(hass),  # type: ignore[arg-type]
            _async_get_github_cache(hass),  # type: ignore[arg-type]
        )

    assert p1 is p2
    assert s1 is s2
    assert pool_loads == 1
    assert g1 is g2
    assert gs1 is gs2
    assert gl1 is gl2
    assert gh_loads == 1


@pytest.mark.asyncio
async def test_generate_image_http_500_cannot_mask_ok_false() -> None:
    sess = _FakeSession(
        post_resp=_FakeResp(
            status=500,
            headers={"Content-Type": "application/json"},
            json_body={"ok": True, "detail": "boom", "status": 200},
        )
    )
    client = AgyHeadlessClient(
        sess, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"  # type: ignore[arg-type]
    )
    res = await client.async_generate_image("test")
    assert res["ok"] is False
    assert res["status"] == 500
    assert res["error"] == "boom"


@pytest.mark.asyncio
async def test_fetch_image_url_rejects_html_and_oversized_stream() -> None:
    html_resp = _FakeResp(
        status=200,
        headers={"Content-Type": "text/html; charset=utf-8"},
        body=b"<html>error</html>",
        use_stream=True,
    )
    c_html = AgyHeadlessClient(
        _FakeSession(get_resp=html_resp),  # type: ignore[arg-type]
        INSTANCE_TYPE_REMOTE,
        status_url="http://203.0.113.10:7681/status",
    )
    assert await c_html._fetch_image_url("http://203.0.113.10/bad.png", 10) is None
    assert html_resp.content is not None
    assert html_resp.content.requested_limits == [_MAX_IMAGE_BYTES + 1]

    huge_resp = _FakeResp(
        status=200,
        headers={"Content-Type": "image/png"},
        body=_PNG_BYTES + b"\x00" * (_MAX_IMAGE_BYTES + 10),
        use_stream=True,
    )
    c_huge = AgyHeadlessClient(
        _FakeSession(get_resp=huge_resp),  # type: ignore[arg-type]
        INSTANCE_TYPE_REMOTE,
        status_url="http://203.0.113.10:7681/status",
    )
    assert await c_huge._fetch_image_url("http://203.0.113.10/huge.png", 10) is None
    assert huge_resp.content is not None
    assert huge_resp.content.requested_limits == [_MAX_IMAGE_BYTES + 1]


@pytest.mark.asyncio
async def test_mcp_core_handles_non_dict_params_on_tools_call() -> None:
    core = McpServerCore(server_name="test", server_version="1.0.0")
    res_none = await core.handle_jsonrpc(
        {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": None},
        read_only=True,
    )
    res_list = await core.handle_jsonrpc(
        {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": ["bad"]},
        read_only=True,
    )
    assert isinstance(res_none, dict) and "error" in res_none
    assert isinstance(res_list, dict) and "error" in res_list


def test_account_pool_unban_then_tos_ban_clears_recent_unbans() -> None:
    pool = AccountPoolCache()
    email = "user@example.com"
    pool.merge_accounts(
        {
            email: {
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "gemini_rem": 0.0,
                "last_checked": 10,
            }
        },
        now=10,
    )
    pool.merge_accounts(
        {
            email: {
                "tos_healthy": True,
                "tos_status": "unbanned",
                "tos_confirmed_ban": False,
                "gemini_rem": 100.0,
                "last_checked": 20,
            }
        },
        now=20,
    )
    assert pool.export()[email]["tos_healthy"] is True
    assert not getattr(pool, "_recent_unbans", set())

    # Simulate a stale/in-batch entry in _recent_unbans being cleared by incoming ToS ban.
    pool._recent_unbans = {email}
    pool.merge_accounts(
        {
            email: {
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "gemini_rem": 0.0,
                "last_checked": 30,
            }
        },
        now=30,
    )
    assert pool.export()[email]["tos_healthy"] is False
    assert email not in getattr(pool, "_recent_unbans", set())
