"""GitHub release-notes fetcher with ETag + releases.atom fallback."""

from __future__ import annotations

import asyncio
import json
import logging
import re
from datetime import UTC, datetime

import aiohttp

from .faserf_update.atom import parse_releases_atom
from .faserf_update.github_api import GitHubApiClient
from .faserf_update.rate_limit import parse_rate_limit_headers
from .faserf_update.transport import AiohttpTransport, HttpResponse, HttpTransport

_LOGGER = logging.getLogger(__name__)
_REPO_RE = re.compile(r"/repos/([^/]+/[^/]+)/")


class _DuckTransport:
    """Minimal duck-typed HttpTransport fallback for mock sessions in tests."""

    def __init__(self, session: object) -> None:
        self._session = session

    async def get(
        self,
        url: str,
        headers: dict[str, str],
        timeout_seconds: float,
    ) -> HttpResponse:
        async with asyncio.timeout(timeout_seconds):
            async with self._session.get(url, headers=headers) as resp:  # type: ignore[attr-defined]
                hdrs = {k.lower(): str(v) for k, v in resp.headers.items()}
                text = "" if resp.status == 304 else await resp.text()
                return HttpResponse(status=resp.status, headers=hdrs, text=text)


async def fetch_github_release_notes(
    session: aiohttp.ClientSession,
    api_url: str,
    etag: str | None = None,
) -> tuple[str | None, str | None, str | None, float | None]:
    """Fetch release notes & tag via GitHubApiClient + releases.atom fallback.

    Returns (body, tag_version, new_etag, rate_limit_reset_ts).
    """
    transport: HttpTransport = (
        AiohttpTransport(session)
        if isinstance(session, aiohttp.ClientSession)
        else _DuckTransport(session)
    )
    client = GitHubApiClient(
        transport,
        user_agent="ha-agy-headless",
        timeout_seconds=10.0,
    )
    try:
        resp = await client.get(api_url, etag=etag or "")
        if resp is None:
            return None, None, etag, None
        if resp.status == 304:
            return None, None, etag, None
        snap = parse_rate_limit_headers(resp.headers)
        reset_ts: float | None = None
        if snap.reset_at:
            reset_ts = snap.reset_at
        elif snap.retry_after_s:
            reset_ts = datetime.now(tz=UTC).timestamp() + snap.retry_after_s
        if resp.status < 400 and snap.remaining != 0:
            data = json.loads(resp.text)
            new_etag = resp.headers.get("etag") or etag
            body = data.get("body") if isinstance(data, dict) else None
            tag = data.get("tag_name") if isinstance(data, dict) else None
            clean_body = (
                str(body).strip() if isinstance(body, str) and body.strip() else None
            )
            clean_tag = (
                str(tag).strip().lstrip("vV")
                if isinstance(tag, str) and tag.strip()
                else None
            )
            return clean_body, clean_tag, new_etag, None
        if resp.status in (403, 429) or snap.remaining == 0:
            fallback_ts = reset_ts or (datetime.now(tz=UTC).timestamp() + 3600)
            repo_match = _REPO_RE.search(api_url)
            if repo_match:
                atom_url = f"https://github.com/{repo_match.group(1)}/releases.atom"
                try:
                    async with asyncio.timeout(10):
                        async with session.get(
                            atom_url, headers={"User-Agent": "ha-agy-headless"}
                        ) as atom_resp:
                            if atom_resp.status == 200:
                                rels = parse_releases_atom(await atom_resp.text())
                                stable = next((r for r in rels if not r.prerelease), None)
                                if stable:
                                    return (
                                        stable.body or None,
                                        stable.tag_name.lstrip("vV"),
                                        etag,
                                        fallback_ts,
                                    )
                except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
                    _LOGGER.debug(
                        "releases.atom fallback failed for %s: %s",
                        atom_url,
                        exc,
                    )
            return None, None, etag, fallback_ts
        return None, None, etag, None
    except (aiohttp.ClientError, TimeoutError, ValueError):
        return None, None, etag, None
