"""Async client for HA Supervisor add-on (via hassio helper) and remote HTTP endpoints."""

from __future__ import annotations

import asyncio
import logging
import re
from typing import TYPE_CHECKING, Any

import aiohttp

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

from .client_actions import AgyHeadlessActionsMixin
from .client_image import AgyHeadlessImageMixin
from .client_quota import _normalize_quota_payload, _parse_reset_iso
from .const import INSTANCE_TYPE_ADDON
from .exceptions import CannotConnectError, InvalidAuthError, RateLimitedError

_LOGGER = logging.getLogger(__name__)

__all__ = [
    "AgyHeadlessClient",
    "_normalize_quota_payload",
    "_parse_reset_iso",
]


class AgyHeadlessClient(AgyHeadlessActionsMixin, AgyHeadlessImageMixin):
    """Async API client supporting HA Supervisor add-on (without SUPERVISOR_TOKEN) and remote endpoints."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        instance_type: str,
        addon_slug: str = "antigravity-headless",
        status_url: str = "",
        api_token: str = "",
        fallback_provider: str = "omniroute",
        hass: HomeAssistant | None = None,
    ) -> None:
        self._session = session
        self._hass = hass
        self._instance_type = instance_type
        self._addon_slug = addon_slug
        self._status_url = status_url.rstrip("/")
        self._addon_status_url = ""
        self._api_token = api_token
        self._fallback_provider = fallback_provider

    @property
    def api_token(self) -> str | None:
        """Expose configured Bearer API token for Reverse-WS node auth."""
        return self._api_token

    @property
    def base_url(self) -> str:
        """Return resolved HTTP base URL without trailing /status or /health."""
        raw = (self._status_url or self._addon_status_url or "").strip().rstrip("/")
        if not raw:
            return ""
        if "/api/agy/status/" in raw:
            prefix, node = raw.rsplit("/api/agy/status/", 1)
            return f"{prefix}/api/agy/proxy/{node.strip('/')}"
        return raw.removesuffix("/status").removesuffix("/health").rstrip("/")

    async def async_resolve_base_url(self) -> str:
        """Resolve and cache the base URL (querying Supervisor for add-on hostname if needed)."""
        if not self.base_url and self._instance_type == INSTANCE_TYPE_ADDON:
            info = await self._hassio_addon_info()
            hostname = str(
                info.get("hostname") or self._addon_slug.replace("_", "-")
            ).strip()
            if hostname:
                self._addon_status_url = f"http://{hostname}:7681/status"
        return self.base_url

    def _headers(self) -> dict[str, str]:
        hdrs: dict[str, str] = {"X-Agy-Coordinator": "ha"}
        if self._api_token:
            hdrs["Authorization"] = f"Bearer {self._api_token}"
        return hdrs

    async def _get_json(self, url: str) -> dict[str, Any]:
        try:
            async with asyncio.timeout(15):
                async with self._session.get(
                    url, headers=self._headers(), allow_redirects=False
                ) as resp:
                    if resp.status in (301, 302, 303, 307, 308):
                        loc = resp.headers.get("Location", "")
                        raise InvalidAuthError(
                            f"GET redirected to auth ({resp.status}: {loc})"
                        )
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"Authentication failed ({resp.status})")
                    if resp.status == 429:
                        raise RateLimitedError("Rate limited (HTTP 429)")
                    if resp.status >= 400:
                        raise CannotConnectError(f"HTTP {resp.status} from {url}")
                    data = await resp.json()
                    return data.get("data", data) if isinstance(data, dict) else {}
        except (aiohttp.ClientError, TimeoutError) as err:
            detail = f"{type(err).__name__}: {err}" if str(err) else type(err).__name__
            raise CannotConnectError(
                f"Connection failed for {url} ({detail}) — verify the node is online and reachable"
            ) from err

    async def _hassio_addon_info(self) -> dict[str, Any]:
        """Query add-on metadata via official HA hassio SupervisorClient (never raw SUPERVISOR_TOKEN)."""
        if self._hass is None:
            return {}
        try:
            from homeassistant.components import hassio
        except ImportError:
            return {}
        get_client = getattr(hassio, "get_supervisor_client", None)
        if not callable(get_client):
            return {}
        try:
            sup = get_client(self._hass)
            candidates = [self._addon_slug]
            if not self._addon_slug.startswith("local_"):
                candidates.append(f"local_{self._addon_slug}")
            info = None
            for slug in candidates:
                try:
                    info = await sup.addons.addon_info(slug)
                    self._addon_slug = slug
                    break
                except Exception as err:
                    _LOGGER.debug("Supervisor addon_info lookup failed for %s: %s", slug, err)
                    continue
            if info is None:
                addons = await sup.addons.list()
                suffix = f"_{self._addon_slug}"
                for item in addons or []:
                    s = (
                        item.get("slug")
                        if isinstance(item, dict)
                        else getattr(item, "slug", None)
                    )
                    if isinstance(s, str) and (
                        s == self._addon_slug or s.endswith(suffix)
                    ):
                        info = await sup.addons.addon_info(s)
                        self._addon_slug = s
                        break
            if info is None:
                return {}
            if isinstance(info, dict):
                return dict(info)
            state_val = getattr(info, "state", None)
            state_str = getattr(state_val, "value", state_val)
            return {
                "hostname": getattr(info, "hostname", None),
                "state": state_str,
                "version": getattr(info, "version", None),
            }
        except Exception as err:
            _LOGGER.debug(
                "hassio.get_supervisor_client.addons.addon_info(%s) failed: %s",
                self._addon_slug,
                err,
            )
            return {}

    async def async_get_health(self) -> dict[str, Any]:
        """Fetch local health without touching external Google APIs or deprecated SUPERVISOR_TOKEN."""
        if self._instance_type == INSTANCE_TYPE_ADDON:
            info = await self._hassio_addon_info()
            hostname = str(
                info.get("hostname") or self._addon_slug.replace("_", "-")
            ).strip()
            if not self._addon_status_url and hostname:
                self._addon_status_url = f"http://{hostname}:7681/status"
            target_url = self._status_url or self._addon_status_url
            local: dict[str, Any] = {}
            if target_url:
                try:
                    health_url = re.sub(r"/status/?$", "/health", target_url)
                    local = await self._get_json(health_url)
                except CannotConnectError as err:
                    if not info:
                        raise CannotConnectError(
                            "Add-on status endpoint unreachable"
                        ) from err
                    local = {}
            return {
                "running": bool(local.get("running", False)),
                "agents_running": int(local.get("agents_running") or 0),
                "remote_control_active": bool(
                    local.get("remote_control_active", info.get("state") == "started")
                ),
                "reachable": bool(local.get("reachable"))
                or info.get("state") == "started",
                "authenticated": bool(local.get("authenticated", True)),
                "cli_version": local.get("cli_version"),
                "version": local.get("cli_version") or local.get("version"),
                "app_version": local.get("version"),
                "arch": local.get("arch", "amd64"),
                "mac_address": local.get("mac_address"),
                "terminal_port": local.get("terminal_port", 7681),
                "state": local.get("state") or info.get("state") or "idle",
                "runtime": local.get("runtime", "ha-addon"),
                "quota_exhausted": bool(local.get("quota_exhausted", False)),
                "tos_status": local.get("tos_status"),
                "quota_exhausted_source": local.get("quota_exhausted_source"),
                "unfinished_tasks_count": int(local.get("unfinished_tasks_count") or 0),
                "unfinished_task_id": local.get("unfinished_task_id"),
                "unfinished_task_age_minutes": local.get("unfinished_task_age_minutes"),
                "unfinished_task_reason": local.get("unfinished_task_reason"),
                "auto_resume_enabled": bool(local.get("auto_resume_enabled", True)),
                "last_resumed_task_id": local.get("last_resumed_task_id"),
                "last_resumed_at": local.get("last_resumed_at"),
                "active_threads_count": int(local.get("active_threads_count") or 0),
                "scheduled_routines_count": int(
                    local.get("scheduled_routines_count") or 0
                ),
                "last_diagnosis": local.get("last_diagnosis"),
                "last_task_summary": local.get("last_task_summary"),
                "last_routine_triggered_at": local.get("last_routine_triggered_at"),
                "node": local.get("node"),
                "remote_name": local.get("remote_name"),
                "acp_connected": bool(local.get("acp_connected", False)),
                "active_session_id": local.get("active_session_id"),
                "hardware": local.get("hardware"),
                "auto_switch_diagnostics": local.get("auto_switch_diagnostics"),
                "quotanap": local.get("quotanap"),
                "last_account_switch": local.get("last_account_switch"),
                "last_auth_issue": local.get("last_auth_issue"),
                "os_updates": local.get("os_updates"),
                "vector_memory": local.get("vector_memory"),
                "waiting_for_user": bool(local.get("waiting_for_user", False)),
                "pending_question": local.get("pending_question"),
                "pending_permissions_count": int(local.get("pending_permissions_count") or 0),
                "waiting_session_ids": list(local.get("waiting_session_ids") or []),
                "last_error": local.get("last_error"),
            }
        if not self._status_url:
            raise CannotConnectError("Missing status_url for remote instance")
        data = await self._get_json(self._status_url)
        return {
            "running": bool(data.get("running", False)),
            "agents_running": int(data.get("agents_running") or 0),
            "remote_control_active": bool(data.get("remote_control_active", False)),
            "reachable": bool(data.get("reachable", True)),
            "authenticated": bool(data.get("authenticated", True)),
            "cli_version": data.get("cli_version"),
            "version": data.get("cli_version") or data.get("version"),
            "app_version": data.get("version"),
            "arch": data.get("arch", "amd64"),
            "mac_address": data.get("mac_address"),
            "terminal_port": data.get("terminal_port", data.get("port", 7681)),
            "state": data.get("state", "running" if data.get("running") else "idle"),
            "runtime": data.get("runtime", "standalone-docker"),
            "quota_exhausted": bool(data.get("quota_exhausted", False)),
            "tos_status": data.get("tos_status"),
            "quota_exhausted_source": data.get("quota_exhausted_source"),
            "unfinished_tasks_count": int(data.get("unfinished_tasks_count") or 0),
            "unfinished_task_id": data.get("unfinished_task_id"),
            "unfinished_task_age_minutes": data.get("unfinished_task_age_minutes"),
            "unfinished_task_reason": data.get("unfinished_task_reason"),
            "auto_resume_enabled": bool(data.get("auto_resume_enabled", True)),
            "last_resumed_task_id": data.get("last_resumed_task_id"),
            "last_resumed_at": data.get("last_resumed_at"),
            "active_threads_count": int(data.get("active_threads_count") or 0),
            "scheduled_routines_count": int(data.get("scheduled_routines_count") or 0),
            "last_diagnosis": data.get("last_diagnosis"),
            "last_task_summary": data.get("last_task_summary"),
            "last_routine_triggered_at": data.get("last_routine_triggered_at"),
            "node": data.get("node"),
            "remote_name": data.get("remote_name"),
            "acp_connected": bool(data.get("acp_connected", False)),
            "active_session_id": data.get("active_session_id"),
            "hardware": data.get("hardware"),
            "auto_switch_diagnostics": data.get("auto_switch_diagnostics"),
            "quotanap": data.get("quotanap"),
            "last_account_switch": data.get("last_account_switch"),
            "last_auth_issue": data.get("last_auth_issue"),
            "os_updates": data.get("os_updates"),
            "vector_memory": data.get("vector_memory"),
            "waiting_for_user": bool(data.get("waiting_for_user", False)),
            "pending_question": data.get("pending_question"),
            "pending_permissions_count": int(data.get("pending_permissions_count") or 0),
            "waiting_session_ids": list(data.get("waiting_session_ids") or []),
            "last_error": data.get("last_error"),
        }

    async def async_get_quota(self) -> dict[str, Any]:
        """Fetch quota/ToS status from remote status endpoint or add-on local server."""
        if (
            not self._status_url
            and not self._addon_status_url
            and self._instance_type == INSTANCE_TYPE_ADDON
        ):
            info = await self._hassio_addon_info()
            hostname = str(
                info.get("hostname") or self._addon_slug.replace("_", "-")
            ).strip()
            if hostname:
                self._addon_status_url = f"http://{hostname}:7681/status"
        target_url = self._status_url or self._addon_status_url
        if not target_url:
            return _normalize_quota_payload(
                {"tos_status": "ok"}, self._fallback_provider
            )
        try:
            data = await self._get_json(target_url)
        except CannotConnectError:
            if self._instance_type == INSTANCE_TYPE_ADDON and not self._status_url:
                return _normalize_quota_payload(
                    {"tos_status": "ok"}, self._fallback_provider
                )
            raise
        return _normalize_quota_payload(data, self._fallback_provider)

    def _action_url(self, action: str) -> str:
        """Build action URL for Jarvis Hub (/api/agy/status/<node>) or unified FastAPI (:7681/status)."""
        base = self._status_url or self._addon_status_url
        if not base:
            raise CannotConnectError(f"No endpoint configured for {action}")
        if "/api/agy/status/" in base:
            prefix, node = base.rsplit("/api/agy/status/", 1)
            return f"{prefix}/api/agy/nodes/{node.strip('/')}/{action}"
        if base.endswith("/status"):
            return f"{base[:-7]}/{action}"
        return f"{base}/{action}"

    async def _post_action(
        self, action: str, payload: dict[str, Any] | None = None, timeout: int = 30
    ) -> dict[str, Any]:
        url = self._action_url(action)
        try:
            async with asyncio.timeout(timeout):
                async with self._session.post(
                    url,
                    headers=self._headers(),
                    json=payload,
                    allow_redirects=False,
                    timeout=aiohttp.ClientTimeout(total=timeout),
                ) as resp:
                    if resp.status in (301, 302, 303, 307, 308):
                        loc = resp.headers.get("Location", "")
                        raise InvalidAuthError(
                            f"{action} redirected to auth ({resp.status}: {loc})"
                        )
                    try:
                        data = await resp.json()
                    except (aiohttp.ContentTypeError, ValueError):
                        data = {}
                    err_msg = ""
                    if isinstance(data, dict):
                        err_msg = str(data.get("detail") or data.get("error") or "")
                    if resp.status in (401, 403):
                        raise InvalidAuthError(
                            err_msg or f"{action} unauthorized ({resp.status})"
                        )
                    if resp.status == 400 and err_msg in {
                        "missing_valid_oauth_json",
                        "invalid_json",
                    }:
                        raise InvalidAuthError(err_msg)
                    if resp.status >= 400:
                        raise CannotConnectError(
                            err_msg or f"{action} failed ({resp.status})"
                        )
                    return data if isinstance(data, dict) else {"ok": True}
        except (aiohttp.ClientError, TimeoutError) as err:
            detail = f"{type(err).__name__}: {err}" if str(err) else type(err).__name__
            raise CannotConnectError(f"{action} request failed ({detail})") from err

    async def async_get_os_updates(self) -> dict[str, Any]:
        """Fetch cached OS & system package update status from the target node."""
        await self.async_resolve_base_url()
        url = self._action_url("api/os-updates")
        return await self._get_json(url)

    async def async_check_os_updates(self) -> dict[str, Any]:
        """Trigger an immediate OS & system package update check on the target node."""
        await self.async_resolve_base_url()
        return await self._post_action("api/os-updates/check", payload={}, timeout=120)

    async def async_install_os_updates(self) -> dict[str, Any]:
        """Trigger silent in-place OS & system package upgrades on the target node."""
        await self.async_resolve_base_url()
        return await self._post_action(
            "api/os-updates/install", payload={}, timeout=900
        )

    async def async_list_permissions(self) -> list[dict[str, Any]]:
        """List pending permission requests from the AGY Headless daemon."""
        await self.async_resolve_base_url()
        res = await self.async_scrum_request("GET", "api/permissions")
        if isinstance(res, dict):
            perms = res.get("permissions", [])
            return perms if isinstance(perms, list) else []
        return res if isinstance(res, list) else []

    async def async_respond_permission(
        self, request_id: str, decision: str, answer: str | None = None
    ) -> dict[str, Any]:
        """Respond to a pending permission request on the AGY Headless daemon."""
        await self.async_resolve_base_url()
        payload: dict[str, Any] = {"decision": decision}
        if answer is not None:
            payload["answer"] = answer
        res = await self.async_scrum_request(
            "POST", f"api/permissions/{request_id}/respond", payload=payload
        )
        return res if isinstance(res, dict) else {"ok": True}
