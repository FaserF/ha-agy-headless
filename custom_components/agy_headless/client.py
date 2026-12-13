"""Async client for HA Supervisor add-on and universal remote headless instances."""

from __future__ import annotations

import asyncio
import logging
import os
from typing import Any

import aiohttp

from .const import INSTANCE_TYPE_ADDON, TOS_SIGNAL_REASONS
from .exceptions import CannotConnectError, InvalidAuthError, RateLimitedError

_LOGGER = logging.getLogger(__name__)
SUPERVISOR_URL = "http://supervisor"


def _normalize_quota_payload(raw: dict[str, Any], fallback_provider: str) -> dict[str, Any]:
    """Normalize quota/account/ToS fields from any backend payload."""
    reason = str(raw.get("reason") or raw.get("reason_code") or "").lower()
    tos_status = str(raw.get("tos_status") or ("violation" if reason in TOS_SIGNAL_REASONS else "ok"))
    exhausted = bool(raw.get("quota_exhausted", False))
    gemini_rem = raw.get("gemini_rem")
    claude_rem = raw.get("claude_rem")
    if isinstance(gemini_rem, (int, float)) and gemini_rem <= 0.05:
        exhausted = True
    backoff_state = str(
        raw.get("backoff_state") or ("paused" if tos_status != "ok" else ("fallback" if exhausted else "active"))
    )
    return {
        "active_account": raw.get("active_account") or raw.get("email"),
        "gemini_rem": round(float(gemini_rem) * 100, 1)
        if isinstance(gemini_rem, (int, float)) and gemini_rem <= 1.0
        else gemini_rem,
        "claude_rem": round(float(claude_rem) * 100, 1)
        if isinstance(claude_rem, (int, float)) and claude_rem <= 1.0
        else claude_rem,
        "gemini_reset": raw.get("gemini_reset"),
        "claude_reset": raw.get("claude_reset"),
        "tos_status": tos_status,
        "tos_healthy": tos_status == "ok",
        "quota_exhausted": exhausted,
        "backoff_state": backoff_state,
        "fallback_provider": fallback_provider if exhausted else None,
        "reason": reason or None,
    }


class AgyHeadlessClient:
    """Async API client supporting HA Supervisor add-on and remote HTTP endpoints."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        instance_type: str,
        addon_slug: str = "antigravity-headless",
        status_url: str = "",
        api_token: str = "",
        fallback_provider: str = "omniroute",
    ) -> None:
        self._session = session
        self._instance_type = instance_type
        self._addon_slug = addon_slug
        self._status_url = status_url.rstrip("/")
        self._api_token = api_token
        self._fallback_provider = fallback_provider

    def _headers(self) -> dict[str, str]:
        token = self._api_token or (
            os.environ.get("SUPERVISOR_TOKEN", "") if self._instance_type == INSTANCE_TYPE_ADDON else ""
        )
        return {"Authorization": f"Bearer {token}"} if token else {}

    async def _get_json(self, url: str) -> dict[str, Any]:
        try:
            async with asyncio.timeout(15):
                async with self._session.get(url, headers=self._headers()) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Authentication failed ({resp.status})")
                    if resp.status == 429:
                        raise RateLimitedError("Rate limited (HTTP 429)")
                    if resp.status >= 400:
                        raise CannotConnectError(f"HTTP {resp.status} from {url}")
                    data = await resp.json()
                    return data.get("data", data) if isinstance(data, dict) else {}
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError(f"Connection failed for {url}") from err

    async def _resolve_addon_slug(self) -> str:
        """Resolve exact Supervisor add-on slug (e.g. local_antigravity-headless or <repo>_antigravity-headless)."""
        try:
            data = await self._get_json(f"{SUPERVISOR_URL}/addons")
            for addon in data.get("addons", []):
                slug = str(addon.get("slug", ""))
                if slug == self._addon_slug or slug.endswith(f"_{self._addon_slug}") or "antigravity-headless" in slug:
                    self._addon_slug = slug
                    return slug
        except CannotConnectError:
            pass
        return self._addon_slug

    async def async_get_health(self) -> dict[str, Any]:
        """Fetch local health without touching external Google APIs."""
        if self._instance_type == INSTANCE_TYPE_ADDON:
            try:
                info = await self._get_json(f"{SUPERVISOR_URL}/addons/{self._addon_slug}/info")
            except CannotConnectError:
                resolved = await self._resolve_addon_slug()
                info = await self._get_json(f"{SUPERVISOR_URL}/addons/{resolved}/info")
            return {
                "running": info.get("state") == "started",
                "reachable": True,
                "version": info.get("version"),
                "state": info.get("state"),
                "runtime": "ha-addon",
            }
        if not self._status_url:
            raise CannotConnectError("Missing status_url for remote instance")
        data = await self._get_json(self._status_url)
        return {
            "running": bool(data.get("running", True)),
            "reachable": True,
            "version": data.get("version"),
            "state": data.get("state", "running"),
            "runtime": data.get("runtime", "remote-headless"),
        }

    async def async_get_quota(self) -> dict[str, Any]:
        """Fetch quota/ToS status from remote status endpoint if configured."""
        if self._instance_type == INSTANCE_TYPE_ADDON and not self._status_url:
            return _normalize_quota_payload({"tos_status": "ok"}, self._fallback_provider)
        if not self._status_url:
            return _normalize_quota_payload({"tos_status": "ok"}, self._fallback_provider)
        data = await self._get_json(self._status_url)
        return _normalize_quota_payload(data, self._fallback_provider)

    async def async_restart(self) -> None:
        """Restart the HA add-on via Supervisor API or remote instance via POST /restart."""
        if self._instance_type == INSTANCE_TYPE_ADDON:
            url = f"{SUPERVISOR_URL}/addons/{self._addon_slug}/restart"
        elif self._status_url:
            url = f"{self._status_url}/restart"
        else:
            raise CannotConnectError("No restart endpoint available")
        try:
            async with asyncio.timeout(20):
                async with self._session.post(url, headers=self._headers()) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Restart unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Restart failed ({resp.status})")
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Restart request failed") from err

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

    async def async_update_cli(self) -> None:
        """Trigger Antigravity CLI update on remote endpoint or restart add-on."""
        if self._instance_type == INSTANCE_TYPE_ADDON:
            await self.async_restart()
            return
        if not self._status_url:
            raise CannotConnectError("No update endpoint configured for remote instance")
        url = f"{self._status_url}/update"
        try:
            async with asyncio.timeout(60):
                async with self._session.post(url, headers=self._headers()) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Update unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Update failed ({resp.status})")
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Update request failed") from err
