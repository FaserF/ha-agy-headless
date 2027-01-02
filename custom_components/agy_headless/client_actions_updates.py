"""CLI/Headless version check, release notes, and OTA update client mixin."""

from __future__ import annotations

import asyncio
import re
from typing import TYPE_CHECKING, Any

import aiohttp

from .client_github import fetch_changelog_markdown, fetch_github_release_notes
from .exceptions import CannotConnectError


class AgyClientUpdatesMixin:
    """Mixin for upstream version checks, changelog extraction, and OTA updates."""

    _session: aiohttp.ClientSession

    if TYPE_CHECKING:
        async def _post_action(
            self, action: str, payload: dict[str, Any] | None = None, timeout: int = 30
        ) -> dict[str, Any]: ...

    async def async_get_latest_cli_version(self, manifest_url: str) -> dict[str, Any]:
        """Fetch latest Antigravity CLI version from official manifest JSON."""
        try:
            async with asyncio.timeout(15):
                async with self._session.get(manifest_url) as resp:
                    if resp.status >= 400:
                        return {}
                    data = await resp.json()
                    return data if isinstance(data, dict) else {}
        except (aiohttp.ClientError, TimeoutError):
            return {}

    async def async_get_github_release_notes(
        self, api_url: str, etag: str | None = None
    ) -> tuple[str | None, str | None, str | None, float | None]:
        """Fetch release notes & tag via centralized GitHubApiClient + releases.atom fallback."""
        return await fetch_github_release_notes(self._session, api_url, etag=etag)

    async def async_get_latest_headless_version(self, config_url: str) -> str | None:
        """Fetch latest Antigravity Headless version from upstream config.yaml."""
        headers = {"User-Agent": "ha-agy-headless"}
        try:
            async with asyncio.timeout(10):
                async with self._session.get(config_url, headers=headers) as resp:
                    if resp.status >= 400:
                        return None
                    text = await resp.text()
        except (aiohttp.ClientError, TimeoutError):
            return None
        match = re.search(r'^version:\s*["\']?([^"\'\s]+)["\']?', text, re.MULTILINE)
        return match.group(1).strip() if match else None

    async def async_get_changelog_markdown(
        self,
        changelog_url: str,
        *,
        installed_version: str | None = None,
        latest_version: str | None = None,
        full_url: str | None = None,
        max_chars: int = 12000,
    ) -> str | None:
        """Fetch raw CHANGELOG.md and extract sections strictly in (installed, latest]."""
        return await fetch_changelog_markdown(
            self._session,
            changelog_url,
            installed_version=installed_version,
            latest_version=latest_version,
            full_url=full_url,
            max_chars=max_chars,
        )

    async def async_update_cli(self) -> dict[str, Any]:
        """Trigger Antigravity CLI update on remote endpoint or add-on status server."""
        data = await self._post_action("update-cli", timeout=135)
        if isinstance(data, dict) and data.get("ok") is False:
            detail = str(data.get("error") or data.get("detail") or "CLI update failed")
            raise CannotConnectError(detail)
        return data if isinstance(data, dict) else {"ok": True}

    async def async_update_headless(self) -> dict[str, Any]:
        """Trigger remote Antigravity Headless OTA/bundle update on non-addon nodes."""
        try:
            data = await self._post_action("api/update-headless", payload={}, timeout=190)
        except CannotConnectError as err:
            msg = str(err).lower()
            if "404" not in msg and "not found" not in msg:
                raise
            try:
                data = await self._post_action("update-headless", payload={}, timeout=190)
            except CannotConnectError as fallback_err:
                if "404" in str(fallback_err).lower() or "not found" in str(fallback_err).lower():
                    raise CannotConnectError(
                        "Remote node does not expose an in-place OTA endpoint (likely Docker/Komodo-managed). Pull the latest image or update the Komodo stack instead."
                    ) from fallback_err
                raise
        if isinstance(data, dict) and data.get("ok") is False:
            detail = str(
                data.get("error") or data.get("detail") or "Headless update failed"
            )
            raise CannotConnectError(detail)
        return data if isinstance(data, dict) else {"ok": True}
