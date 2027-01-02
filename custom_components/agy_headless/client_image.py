"""Binary image generation client mixin and payload decoder for AgyHeadlessClient."""

from __future__ import annotations

import asyncio
import base64
import binascii
from typing import TYPE_CHECKING, Any

import aiohttp

from .const import DOMAIN
from .exceptions import InvalidAuthError

_MAX_IMAGE_BYTES = 20 * 1024 * 1024  # 20 MiB safety cap
_BASE64_KEYS = ("image_base64", "b64_json", "image", "data")


async def _read_bounded(resp: Any, limit: int = _MAX_IMAGE_BYTES) -> bytes:
    """Read up to limit + 1 bytes from resp.content when available to prevent OOM."""
    content = getattr(resp, "content", None)
    if content is not None and callable(getattr(content, "read", None)):
        return bytes(await content.read(limit + 1))
    return bytes(await resp.read())


def detect_image_content_type(data: bytes, fallback: str = "image/png") -> str:
    """Detect common image MIME types from magic bytes."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return fallback


def _normalize_mime(raw: str | None) -> str | None:
    if not raw:
        return None
    ct = raw.split(";", 1)[0].strip().lower()
    if ct == "image/jpg":
        return "image/jpeg"
    return ct if ct.startswith("image/") else None


def _decode_b64_string(value: str, fallback_mime: str = "image/png") -> tuple[bytes, str] | None:
    text = value.strip()
    if not text:
        return None
    mime = fallback_mime
    if text.startswith("data:"):
        header, sep, body = text.partition(",")
        if not sep or ";base64" not in header.lower():
            return None
        parsed_mime = _normalize_mime(header[5:].split(";", 1)[0])
        if parsed_mime:
            mime = parsed_mime
        text = body.strip()
    compact = "".join(text.split())
    if not compact:
        return None
    try:
        decoded = base64.b64decode(compact, validate=True)
    except (binascii.Error, ValueError):
        return None
    if not decoded:
        return None
    return decoded, detect_image_content_type(decoded, fallback=mime)


def decode_image_payload(payload: Any) -> tuple[bytes, str] | None:
    """Extract (image_bytes, content_type) from raw bytes, base64 fields, or data URIs."""
    if isinstance(payload, (bytes, bytearray)):
        raw = bytes(payload)
        if not raw:
            return None
        return raw, detect_image_content_type(raw)
    if isinstance(payload, str):
        return _decode_b64_string(payload)
    if not isinstance(payload, dict):
        return None
    explicit_mime = (
        _normalize_mime(str(payload.get("content_type") or ""))
        or _normalize_mime(str(payload.get("mime_type") or ""))
        or "image/png"
    )
    direct = payload.get("image_bytes")
    if isinstance(direct, (bytes, bytearray)) and direct:
        raw = bytes(direct)
        return raw, detect_image_content_type(raw, fallback=explicit_mime)
    for key in _BASE64_KEYS:
        val = payload.get(key)
        if isinstance(val, str):
            decoded = _decode_b64_string(val, fallback_mime=explicit_mime)
            if decoded is not None:
                return decoded
    nested = payload.get("raw")
    if isinstance(nested, dict) and nested is not payload:
        return decode_image_payload(nested)
    return None


class AgyHeadlessImageMixin:
    """Binary image generation endpoint helper for AgyHeadlessClient."""

    _session: aiohttp.ClientSession

    if TYPE_CHECKING:
        def _headers(self) -> dict[str, str]: ...
        def _ingress_api_url(self, path: str) -> str: ...
        async def async_resolve_base_url(self) -> str: ...
        async def async_run_prompt(
            self,
            prompt: str,
            *,
            model: str | None = None,
            cwd: str | None = None,
            session_id: str | None = None,
            system_prompt: str | None = None,
            auto_compact_threshold_pct: float | None = None,
            timeout: int = 120,
        ) -> dict[str, Any]: ...

    async def _fetch_image_url(
        self, image_url: str, timeout: int
    ) -> tuple[bytes, str] | None:
        if not image_url.startswith(("http://", "https://")):
            return None
        async with asyncio.timeout(min(timeout, 30)):
            async with self._session.get(image_url, allow_redirects=False) as resp:
                if resp.status >= 400 or resp.status in (301, 302, 303, 307, 308):
                    return None
                raw = await _read_bounded(resp)
                if not raw or len(raw) > _MAX_IMAGE_BYTES:
                    return None
                header_mime = _normalize_mime(resp.headers.get("Content-Type"))
                magic_mime = detect_image_content_type(raw, fallback="")
                ct = header_mime or magic_mime
                if not ct:
                    return None
                return raw, ct

    async def async_generate_image(
        self,
        prompt: str,
        *,
        model: str | None = None,
        size: str | None = None,
        timeout: int = 120,
    ) -> dict[str, Any]:
        """Generate an image via POST api/image/generate with fallback to api/sdk/run."""
        base = await self.async_resolve_base_url()
        if not base:
            return {"ok": False, "error": "no_base_url"}
        payload: dict[str, Any] = {"prompt": prompt}
        if model:
            payload["model"] = model
        if size:
            payload["size"] = size
        url = self._ingress_api_url("api/image/generate")
        try:
            async with asyncio.timeout(timeout):
                async with self._session.post(
                    url,
                    headers=self._headers(),
                    json=payload,
                    allow_redirects=False,
                ) as resp:
                    if resp.status in (301, 302, 303, 307, 308):
                        loc = resp.headers.get("Location", "")
                        raise InvalidAuthError(
                            f"api/image/generate redirected to auth ({resp.status}: {loc})"
                        )
                    if resp.status in (401, 403):
                        raise InvalidAuthError(
                            f"api/image/generate unauthorized ({resp.status})"
                        )
                    if resp.status in (404, 405):
                        return await self.async_run_prompt(
                            f"Generate image description or asset for: {prompt}",
                            model=model,
                            cwd="/homeassistant",
                            timeout=min(timeout, 90),
                        )
                    header_mime = _normalize_mime(resp.headers.get("Content-Type"))
                    if resp.status < 400 and header_mime:
                        raw = await _read_bounded(resp)
                        if not raw:
                            return {"ok": False, "error": "empty_image"}
                        if len(raw) > _MAX_IMAGE_BYTES:
                            return {"ok": False, "error": "image_too_large"}
                        return {
                            "ok": True,
                            "image_bytes": raw,
                            "content_type": detect_image_content_type(
                                raw, fallback=header_mime
                            ),
                            "size_bytes": len(raw),
                        }
                    try:
                        data = await resp.json(content_type=None)
                    except (aiohttp.ContentTypeError, ValueError):
                        data = {}
                    body = data if isinstance(data, dict) else {}
                    if resp.status >= 400:
                        return {
                            **body,
                            "ok": False,
                            "status": resp.status,
                            "error": str(
                                body.get("error")
                                or body.get("detail")
                                or f"HTTP {resp.status}"
                            ),
                        }
                    if body.get("ok") is False:
                        return {**body, "ok": False}
                    decoded = decode_image_payload(body)
                    if decoded is not None:
                        raw, ct = decoded
                        if len(raw) > _MAX_IMAGE_BYTES:
                            return {"ok": False, "error": "image_too_large"}
                        return {
                            **body,
                            "ok": True,
                            "image_bytes": raw,
                            "content_type": ct,
                            "size_bytes": len(raw),
                        }
                    image_url = str(body.get("image_url") or body.get("url") or "").strip()
                    if image_url:
                        fetched = await self._fetch_image_url(image_url, timeout)
                        if fetched is not None:
                            raw, ct = fetched
                            return {
                                **body,
                                "ok": True,
                                "image_bytes": raw,
                                "content_type": ct,
                                "size_bytes": len(raw),
                                "image_url": image_url,
                            }
                    return {"ok": body.get("ok", True), **body}
        except InvalidAuthError:
            raise
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            return {"ok": False, "error": str(err)}


async def async_generate_and_store_image(
    hass: Any,
    entry_id: str,
    runtime: Any,
    prompt: str,
    *,
    model: str | None = None,
    size: str | None = None,
) -> dict[str, Any]:
    """Generate an image for an entry and update its AgyLatestGeneratedImage entity."""
    client = runtime.client
    if hasattr(client, "async_generate_image"):
        res = await client.async_generate_image(prompt, model=model, size=size)
    else:
        res = await client.async_run_prompt(
            f"Generate image description or asset for: {prompt}",
            model=model,
            cwd="/homeassistant",
            timeout=90,
        )
    if not isinstance(res, dict):
        return {"ok": False, "entry_id": entry_id, "error": "invalid_response"}
    decoded = decode_image_payload(res) if res.get("ok", True) else None
    image_updated = False
    safe_res = {
        k: v
        for k, v in res.items()
        if k not in ("image_bytes", "image_base64", "b64_json", "raw")
    }
    safe_res["entry_id"] = entry_id
    if decoded is not None:
        raw, content_type = decoded
        domain_data = hass.data.get(DOMAIN, {}) if hasattr(hass, "data") else {}
        img_entity = domain_data.get(f"_image_entity_{entry_id}")
        if img_entity is not None and callable(getattr(img_entity, "set_image", None)):
            try:
                img_entity.set_image(raw, content_type=content_type)
            except TypeError:
                img_entity.set_image(raw)
            image_updated = True
        safe_res["ok"] = True
        safe_res["image_updated"] = image_updated
        safe_res["content_type"] = content_type
        safe_res["size_bytes"] = len(raw)
        return safe_res
    safe_res.setdefault("image_updated", False)
    return safe_res
