"""Tests for end-to-end binary generate_image pipeline and AgyLatestGeneratedImage."""

from __future__ import annotations

import base64
import json
from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless import image, services_ai
from custom_components.agy_headless.client import AgyHeadlessClient
from custom_components.agy_headless.client_image import (
    async_generate_and_store_image,
    decode_image_payload,
    detect_image_content_type,
)
from custom_components.agy_headless.const import DOMAIN, INSTANCE_TYPE_REMOTE
from custom_components.agy_headless.exceptions import InvalidAuthError

_PNG_BYTES = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDRtest"
_JPEG_BYTES = b"\xff\xd8\xff\xe0\x00\x10JFIFtest"
_GIF_BYTES = b"GIF89a\x01\x00\x01\x00"
_WEBP_BYTES = b"RIFF\x12\x00\x00\x00WEBPtest"


class _FakeResp:
    def __init__(
        self,
        *,
        status: int = 200,
        headers: dict[str, str] | None = None,
        body: bytes = b"",
        json_data: Any = None,
    ) -> None:
        self.status = status
        self.headers = headers or {}
        self._body = body
        self._json_data = json_data

    async def __aenter__(self) -> _FakeResp:
        return self

    async def __aexit__(self, *args: object) -> None:
        return None

    async def read(self) -> bytes:
        return self._body

    async def json(self, content_type: str | None = None) -> Any:
        if self._json_data is not None:
            return self._json_data
        raise ValueError("no json")


def _make_session(
    *,
    post_resp: _FakeResp | None = None,
    get_resp: _FakeResp | None = None,
) -> SimpleNamespace:
    return SimpleNamespace(
        post=MagicMock(return_value=post_resp or _FakeResp()),
        get=MagicMock(return_value=get_resp or _FakeResp()),
    )


def _make_hass(runtimes: dict[str, Any]) -> SimpleNamespace:
    data: dict[str, Any] = {DOMAIN: dict(runtimes)}
    registered: dict[str, Any] = {}

    def _register(
        domain: str,
        service: str,
        handler: Any,
        supports_response: Any = None,
        schema: Any = None,
    ) -> None:
        registered[service] = handler

    return SimpleNamespace(
        data=data,
        bus=SimpleNamespace(async_listen_once=MagicMock()),
        services=SimpleNamespace(
            async_register=_register,
            has_service=lambda d, s: s in registered,
            _handlers=registered,
        ),
        config_entries=SimpleNamespace(async_entries=lambda d: []),
    )


def _make_entry(entry_id: str) -> SimpleNamespace:
    return SimpleNamespace(entry_id=entry_id, title=f"Entry {entry_id}")


def _make_image_entity(hass: SimpleNamespace, entry_id: str) -> image.AgyLatestGeneratedImage:
    rt = SimpleNamespace(device_info={"identifiers": {(DOMAIN, entry_id)}})
    ent = image.AgyLatestGeneratedImage(hass, _make_entry(entry_id), rt)  # type: ignore[arg-type]
    ent.hass = hass  # type: ignore[assignment]
    ent.entity_id = f"image.{entry_id}_latest_generated_image"
    ent.async_write_ha_state = MagicMock()  # type: ignore[method-assign]
    hass.data[DOMAIN][f"_image_entity_{entry_id}"] = ent
    return ent


def test_detect_image_content_type() -> None:
    assert detect_image_content_type(_PNG_BYTES) == "image/png"
    assert detect_image_content_type(_JPEG_BYTES) == "image/jpeg"
    assert detect_image_content_type(_GIF_BYTES) == "image/gif"
    assert detect_image_content_type(_WEBP_BYTES) == "image/webp"
    assert detect_image_content_type(b"unknown", fallback="image/png") == "image/png"


def test_decode_image_payload_variants() -> None:
    b64_png = base64.b64encode(_PNG_BYTES).decode("ascii")
    b64_jpeg = base64.b64encode(_JPEG_BYTES).decode("ascii")

    assert decode_image_payload(_PNG_BYTES) == (_PNG_BYTES, "image/png")
    assert decode_image_payload({"image_bytes": _JPEG_BYTES}) == (_JPEG_BYTES, "image/jpeg")
    assert decode_image_payload({"image_base64": b64_png}) == (_PNG_BYTES, "image/png")
    assert decode_image_payload({"b64_json": b64_jpeg}) == (_JPEG_BYTES, "image/jpeg")
    assert decode_image_payload(
        {"image": f"data:image/jpg;base64,{b64_jpeg}"}
    ) == (_JPEG_BYTES, "image/jpeg")
    assert decode_image_payload({"raw": {"image_base64": b64_png}}) == (_PNG_BYTES, "image/png")
    assert decode_image_payload({"image_base64": "!!!not-base64!!!"}) is None
    assert decode_image_payload(b"") is None
    assert decode_image_payload({"text": "just text"}) is None


@pytest.mark.asyncio
async def test_client_generate_image_binary_response() -> None:
    sess = _make_session(
        post_resp=_FakeResp(
            status=200,
            headers={"Content-Type": "image/png"},
            body=_PNG_BYTES,
        )
    )
    client = AgyHeadlessClient(
        sess, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    res = await client.async_generate_image("a cat", model="imagen-4", size="1024x1024")
    assert res["ok"] is True
    assert res["image_bytes"] == _PNG_BYTES
    assert res["content_type"] == "image/png"
    assert res["size_bytes"] == len(_PNG_BYTES)
    _, kwargs = sess.post.call_args
    assert kwargs["json"] == {"prompt": "a cat", "model": "imagen-4", "size": "1024x1024"}


@pytest.mark.asyncio
async def test_client_generate_image_json_base64_and_url() -> None:
    b64_webp = base64.b64encode(_WEBP_BYTES).decode("ascii")
    sess_b64 = _make_session(
        post_resp=_FakeResp(
            status=200,
            headers={"Content-Type": "application/json"},
            json_data={"ok": True, "image_base64": b64_webp, "model": "m1"},
        )
    )
    client_b64 = AgyHeadlessClient(
        sess_b64, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    res_b64 = await client_b64.async_generate_image("logo")
    assert res_b64["ok"] is True
    assert res_b64["image_bytes"] == _WEBP_BYTES
    assert res_b64["content_type"] == "image/webp"

    sess_url = _make_session(
        post_resp=_FakeResp(
            status=200,
            headers={"Content-Type": "application/json"},
            json_data={"ok": True, "image_url": "https://example.test/out.jpg"},
        ),
        get_resp=_FakeResp(
            status=200,
            headers={"Content-Type": "image/jpeg"},
            body=_JPEG_BYTES,
        ),
    )
    client_url = AgyHeadlessClient(
        sess_url, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    res_url = await client_url.async_generate_image("sunset")
    assert res_url["ok"] is True
    assert res_url["image_bytes"] == _JPEG_BYTES
    assert res_url["content_type"] == "image/jpeg"
    assert res_url["image_url"] == "https://example.test/out.jpg"


@pytest.mark.asyncio
async def test_client_generate_image_errors_and_404_fallback() -> None:
    sess_404 = _make_session(post_resp=_FakeResp(status=404))
    client_404 = AgyHeadlessClient(
        sess_404, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    client_404.async_run_prompt = AsyncMock(  # type: ignore[method-assign]
        return_value={"ok": True, "text": "fallback desc"}
    )
    res = await client_404.async_generate_image("mountain")
    assert res == {"ok": True, "text": "fallback desc"}
    client_404.async_run_prompt.assert_awaited_once()

    sess_401 = _make_session(post_resp=_FakeResp(status=401))
    client_401 = AgyHeadlessClient(
        sess_401, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    with pytest.raises(InvalidAuthError):
        await client_401.async_generate_image("secret")

    sess_empty = _make_session(
        post_resp=_FakeResp(
            status=200, headers={"Content-Type": "image/png"}, body=b""
        )
    )
    client_empty = AgyHeadlessClient(
        sess_empty, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    assert await client_empty.async_generate_image("empty") == {
        "ok": False,
        "error": "empty_image",
    }

    sess_500 = _make_session(
        post_resp=_FakeResp(status=500, json_data={"error": "backend_boom"})
    )
    client_500 = AgyHeadlessClient(
        sess_500, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    err_res = await client_500.async_generate_image("fail")
    assert err_res["ok"] is False
    assert err_res["status"] == 500
    assert err_res["error"] == "backend_boom"

    client_no_url = AgyHeadlessClient(sess_500, INSTANCE_TYPE_REMOTE, status_url="")
    assert await client_no_url.async_generate_image("nope") == {
        "ok": False,
        "error": "no_base_url",
    }


@pytest.mark.asyncio
async def test_service_generate_image_updates_only_target_entry() -> None:
    sess = _make_session(
        post_resp=_FakeResp(
            status=200,
            headers={"Content-Type": "image/jpeg"},
            body=_JPEG_BYTES,
        )
    )
    c1 = AgyHeadlessClient(
        sess, INSTANCE_TYPE_REMOTE, status_url="http://203.0.113.10:7681/status"
    )
    rt1 = SimpleNamespace(client=c1)
    rt2 = SimpleNamespace(
        client=SimpleNamespace(
            async_run_prompt=AsyncMock(return_value={"ok": True, "text": "only text"})
        )
    )
    hass = _make_hass({"e1": rt1, "e2": rt2})
    ent1 = _make_image_entity(hass, "e1")
    ent2 = _make_image_entity(hass, "e2")

    def _iter_runtimes(h: Any, entry_id: str | None = None):
        if entry_id:
            if entry_id in h.data[DOMAIN]:
                yield entry_id, h.data[DOMAIN][entry_id]
            return
        for k, v in h.data[DOMAIN].items():
            if not k.startswith("_"):
                yield k, v

    await services_ai.async_register_ai_services(hass, _iter_runtimes)  # type: ignore[arg-type]
    handler = hass.services._handlers["generate_image"]
    call = SimpleNamespace(data={"entry_id": "e1", "prompt": "cat", "size": "512x512"})
    res = await handler(call)
    # Response must be JSON-serializable and must not contain raw bytes
    json.dumps(res)
    assert res["ok"] is True
    assert res["entry_id"] == "e1"
    assert res["image_updated"] is True
    assert res["content_type"] == "image/jpeg"
    assert res["size_bytes"] == len(_JPEG_BYTES)
    assert "image_bytes" not in res

    assert await ent1.async_image() == _JPEG_BYTES
    assert ent1.content_type == "image/jpeg"
    assert ent1.image_last_updated is not None
    ent1.async_write_ha_state.assert_called_once()

    # Second entry must remain untouched
    assert await ent2.async_image() is None
    ent2.async_write_ha_state.assert_not_called()

    # Backward-compat path: client without async_generate_image returning base64 in raw
    b64_png = base64.b64encode(_PNG_BYTES).decode("ascii")
    rt2.client.async_run_prompt = AsyncMock(
        return_value={"ok": True, "text": "ok", "raw": {"image_base64": b64_png}}
    )
    res2 = await async_generate_and_store_image(hass, "e2", rt2, "dog")
    json.dumps(res2)
    assert res2["ok"] is True
    assert res2["image_updated"] is True
    assert res2["content_type"] == "image/png"
    assert await ent2.async_image() == _PNG_BYTES

    # Missing image entity returns image_updated=False without crashing
    hass.data[DOMAIN].pop("_image_entity_e2")
    res3 = await async_generate_and_store_image(hass, "e2", rt2, "bird")
    assert res3["ok"] is True
    assert res3["image_updated"] is False
