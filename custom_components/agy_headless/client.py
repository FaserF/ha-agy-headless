"""Async client for HA Supervisor add-on and universal remote headless instances."""

from __future__ import annotations

import asyncio
import logging
import os
from datetime import datetime, timezone
from typing import Any

import aiohttp

from .const import INSTANCE_TYPE_ADDON, TOS_SIGNAL_REASONS
from .exceptions import CannotConnectError, InvalidAuthError, RateLimitedError

_LOGGER = logging.getLogger(__name__)
SUPERVISOR_URL = "http://supervisor"


def _parse_reset_iso(value: Any) -> str | None:
    """Convert epoch seconds/ms or ISO string into a JSON-safe UTC ISO-8601 string."""
    if value is None or value == "" or value == 0 or value == 0.0:
        return None
    if isinstance(value, datetime):
        dt = value if value.tzinfo else value.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    if isinstance(value, (int, float)):
        ts = float(value)
        if ts <= 0:
            return None
        if ts > 1e12:
            ts /= 1000.0
        return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat()
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return None
        try:
            return _parse_reset_iso(float(text))
        except ValueError:
            pass
        try:
            dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
            dt = dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc).isoformat()
        except ValueError:
            return None
    return None


def _normalize_quota_payload(raw: dict[str, Any], fallback_provider: str) -> dict[str, Any]:
    """Normalize quota/account/ToS fields from any backend payload."""
    reason = str(raw.get("reason") or raw.get("reason_code") or "").lower()
    tos_status = str(raw.get("tos_status") or ("violation" if reason in TOS_SIGNAL_REASONS else "ok"))
    if "tos_healthy" in raw and isinstance(raw["tos_healthy"], bool):
        tos_healthy = raw["tos_healthy"]
        if not tos_healthy and tos_status == "ok":
            tos_status = "violation"
    else:
        tos_healthy = tos_status in {"ok", "disabled"}
    exhausted = bool(raw.get("quota_exhausted", False))
    gemini_rem = raw.get("gemini_rem")
    claude_rem = raw.get("claude_rem")
    if isinstance(gemini_rem, (int, float)) and gemini_rem <= 0.05:
        exhausted = True
    backoff_state = str(
        raw.get("backoff_state") or ("paused" if not tos_healthy else ("fallback" if exhausted else "active"))
    )
    active_account = raw.get("active_account") or raw.get("email")
    accounts = raw.get("accounts") if isinstance(raw.get("accounts"), list) else ([active_account] if active_account else [])
    accounts_count = int(raw.get("accounts_count") or len(accounts))
    raw_quotas = raw.get("account_quotas")
    account_quotas: dict[str, dict[str, Any]] = {}
    if isinstance(raw_quotas, dict):
        for em, info in raw_quotas.items():
            if not isinstance(info, dict):
                continue
            g = info.get("gemini_rem")
            c = info.get("claude_rem")
            account_quotas[em] = {
                "email": em,
                "gemini_rem": round(float(g) * 100, 1) if isinstance(g, (int, float)) and g <= 1.0 else g,
                "claude_rem": round(float(c) * 100, 1) if isinstance(c, (int, float)) and c <= 1.0 else c,
                "gemini_reset": _parse_reset_iso(info.get("gemini_reset")),
                "claude_reset": _parse_reset_iso(info.get("claude_reset")),
                "gemini_weekly_reset": _parse_reset_iso(info.get("gemini_weekly_reset")),
                "claude_weekly_reset": _parse_reset_iso(info.get("claude_weekly_reset")),
                "tos_healthy": bool(info.get("tos_healthy", True)),
                "tos_status": info.get("tos_status", "ok"),
                "quota_exhausted": bool(info.get("quota_exhausted", False)),
                "eligible": bool(info.get("eligible", True)),
                "subscription": info.get("subscription"),
                "assigned_node": info.get("assigned_node"),
                "last_checked": info.get("last_checked"),
            }
    return {
        "active_account": active_account,
        "subscription": raw.get("subscription"),
        "accounts": accounts,
        "accounts_count": accounts_count,
        "account_quotas": account_quotas,
        "gemini_rem": round(float(gemini_rem) * 100, 1)
        if isinstance(gemini_rem, (int, float)) and gemini_rem <= 1.0
        else gemini_rem,
        "claude_rem": round(float(claude_rem) * 100, 1)
        if isinstance(claude_rem, (int, float)) and claude_rem <= 1.0
        else claude_rem,
        "gemini_reset": _parse_reset_iso(raw.get("gemini_reset")),
        "claude_reset": _parse_reset_iso(raw.get("claude_reset")),
        "gemini_weekly_reset": _parse_reset_iso(raw.get("gemini_weekly_reset")),
        "claude_weekly_reset": _parse_reset_iso(raw.get("claude_weekly_reset")),
        "tos_status": tos_status,
        "tos_healthy": tos_healthy,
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
        self._addon_status_url = ""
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
            hostname = str(info.get("hostname") or self._addon_slug.replace("_", "-")).strip()
            self._addon_status_url = f"http://{hostname}:8091/status"
            local: dict[str, Any] = {}
            target_url = self._status_url or self._addon_status_url
            if target_url:
                try:
                    local = await self._get_json(target_url.replace("/status", "/health"))
                except CannotConnectError:
                    local = {}
            return {
                "running": bool(local.get("running", False)),
                "agents_running": int(local.get("agents_running") or 0),
                "remote_control_active": bool(local.get("remote_control_active", info.get("state") == "started")),
                "reachable": info.get("state") == "started" or bool(local.get("reachable")),
                "version": local.get("version") or info.get("version"),
                "mac_address": local.get("mac_address"),
                "state": local.get("state") or info.get("state"),
                "runtime": local.get("runtime", "ha-addon"),
            }
        if not self._status_url:
            raise CannotConnectError("Missing status_url for remote instance")
        data = await self._get_json(self._status_url)
        return {
            "running": bool(data.get("running", False)),
            "agents_running": int(data.get("agents_running") or 0),
            "remote_control_active": bool(data.get("remote_control_active", False)),
            "reachable": bool(data.get("reachable", True)),
            "version": data.get("version"),
            "mac_address": data.get("mac_address"),
            "state": data.get("state", "running" if data.get("running") else "idle"),
            "runtime": data.get("runtime", "remote-headless"),
        }

    async def async_get_quota(self) -> dict[str, Any]:
        """Fetch quota/ToS status from remote status endpoint or add-on local server."""
        target_url = self._status_url or self._addon_status_url
        if not target_url:
            return _normalize_quota_payload({"tos_status": "ok"}, self._fallback_provider)
        try:
            data = await self._get_json(target_url)
        except CannotConnectError:
            if self._instance_type == INSTANCE_TYPE_ADDON and not self._status_url:
                return _normalize_quota_payload({"tos_status": "ok"}, self._fallback_provider)
            raise
        return _normalize_quota_payload(data, self._fallback_provider)

    def _action_url(self, action: str) -> str:
        """Build action URL for Jarvis Hub (/api/agy/status/<node>) or standalone/addon (:8091/status)."""
        base = self._status_url or self._addon_status_url
        if not base:
            raise CannotConnectError(f"No endpoint configured for {action}")
        if "/api/agy/status/" in base:
            prefix, node = base.rsplit("/api/agy/status/", 1)
            return f"{prefix}/api/agy/nodes/{node.strip('/')}/{action}"
        if base.endswith("/status"):
            return f"{base[:-7]}/{action}"
        return f"{base}/{action}"

    async def async_restart(self) -> None:
        """Restart the HA add-on via Supervisor API or remote instance via POST /restart."""
        if self._instance_type == INSTANCE_TYPE_ADDON and not self._status_url:
            url = f"{SUPERVISOR_URL}/addons/{self._addon_slug}/restart"
        else:
            url = self._action_url("restart")
        try:
            async with asyncio.timeout(20):
                async with self._session.post(url, headers=self._headers()) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Restart unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Restart failed ({resp.status})")
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Restart request failed") from err

    async def async_switch_account(self, account: str | None = None) -> dict[str, Any]:
        """Switch to next or specified configured account on the target node."""
        url = self._action_url("switch")
        payload = {"account": account} if account else {}
        try:
            async with asyncio.timeout(45):
                async with self._session.post(url, headers=self._headers(), json=payload) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Switch unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Switch failed ({resp.status})")
                    data = await resp.json()
                    return data if isinstance(data, dict) else {"ok": True}
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Switch request failed") from err

    async def async_login_account(self, oauth_json: str) -> dict[str, Any]:
        """Register/sign in an account on the target node using OAuth JSON."""
        url = self._action_url("accounts/login")
        try:
            async with asyncio.timeout(30):
                async with self._session.post(url, headers=self._headers(), json={"oauth_json": oauth_json}) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Login unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Login failed ({resp.status})")
                    data = await resp.json()
                    return data if isinstance(data, dict) else {"ok": True}
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Login request failed") from err

    async def async_logout_account(self, account: str) -> dict[str, Any]:
        """Log out / remove an account from the target node."""
        url = self._action_url("accounts/logout")
        try:
            async with asyncio.timeout(30):
                async with self._session.post(url, headers=self._headers(), json={"account": account}) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Logout unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Logout failed ({resp.status})")
                    data = await resp.json()
                    return data if isinstance(data, dict) else {"ok": True}
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Logout request failed") from err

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

    async def async_get_github_release_notes(self, api_url: str) -> str | None:
        """Fetch Markdown release notes body from GitHub Releases API."""
        try:
            async with asyncio.timeout(10):
                async with self._session.get(api_url, headers={"Accept": "application/vnd.github+json"}) as resp:
                    if resp.status >= 400:
                        return None
                    data = await resp.json()
                    body = data.get("body") if isinstance(data, dict) else None
                    return str(body).strip() if isinstance(body, str) and body.strip() else None
        except (aiohttp.ClientError, TimeoutError):
            return None

    async def async_update_cli(self) -> None:
        """Trigger Antigravity CLI update on remote endpoint or add-on status server."""
        url = self._action_url("update-cli")
        try:
            async with asyncio.timeout(90):
                async with self._session.post(url, headers=self._headers()) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Update unauthorized ({resp.status})")
                    if resp.status >= 400:
                        raise CannotConnectError(f"Update failed ({resp.status})")
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CannotConnectError("Update request failed") from err
