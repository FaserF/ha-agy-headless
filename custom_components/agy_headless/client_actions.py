"""Action, release-note, and Scrum API mixin for AgyHeadlessClient."""

from __future__ import annotations

import asyncio
import logging
import re
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any

import aiohttp

from .client_actions_auth import AgyHeadlessAuthActionsMixin
from .const import INSTANCE_TYPE_ADDON
from .exceptions import CannotConnectError, InvalidAuthError

_LOGGER = logging.getLogger(__name__)


class AgyHeadlessActionsMixin(AgyHeadlessAuthActionsMixin):
    """High-level control, GitHub release, and Scrum API calls."""

    _session: aiohttp.ClientSession
    _status_url: str
    _addon_status_url: str
    _token: str | None
    _instance_type: str
    _addon_slug: str
    _hass: Any

    if TYPE_CHECKING:
        def _headers(self) -> dict[str, str]: ...
        def _action_url(self, action: str) -> str: ...
        async def _post_action(
            self, action: str, payload: dict[str, Any] | None = None, timeout: int = 30
        ) -> dict[str, Any]: ...
        async def _hassio_addon_info(self) -> dict[str, Any]: ...
        async def async_resolve_base_url(self) -> str: ...

    async def async_restart(self) -> None:
        """Restart the HA add-on via official hassio SupervisorClient or remote POST /restart."""
        if (
            self._instance_type == INSTANCE_TYPE_ADDON
            and self._hass is not None
            and not self._status_url
        ):
            try:
                from homeassistant.components import hassio

                get_client = getattr(hassio, "get_supervisor_client", None)
                if callable(get_client):
                    sup = get_client(self._hass)
                    await sup.addons.restart_addon(self._addon_slug)
                    return
            except Exception as err:
                _LOGGER.debug(
                    "SupervisorClient restart_addon(%s) failed, trying HTTP: %s",
                    self._addon_slug,
                    err,
                )
        await self._post_action("restart", timeout=20)

    async def async_start_addon(
        self, *, wait_ready: bool = True, timeout_seconds: int = 90
    ) -> dict[str, Any]:
        """Start the local HA Supervisor add-on and optionally wait for /status."""
        from .on_demand import start_addon_via_supervisor

        return await start_addon_via_supervisor(
            self, wait_ready=wait_ready, timeout_seconds=timeout_seconds
        )

    async def async_stop_addon(self) -> dict[str, Any]:
        """Stop the local HA Supervisor add-on cleanly."""
        from .on_demand import stop_addon_via_supervisor

        return await stop_addon_via_supervisor(self)

    async def async_switch_account(
        self, account: str | None = None, auto_resume: bool | None = None
    ) -> dict[str, Any]:
        """Switch active account by email, alias, row number, account ID, or '-'."""
        payload: dict[str, Any] = {"account": account} if account else {}
        if auto_resume is not None:
            payload["auto_resume"] = auto_resume
        try:
            return await self._post_action(
                "api/accounts/switch", payload=payload, timeout=45
            )
        except CannotConnectError as err:
            if "404" not in str(err):
                raise
            return await self._post_action("switch", payload=payload, timeout=45)

    async def async_cluster_sync(self) -> dict[str, Any]:
        """Trigger cluster quota & peer state sync on the target node."""
        return await self._post_action("cluster/sync", payload={}, timeout=30)

    async def async_cluster_accounts_sync(self) -> dict[str, Any]:
        """Trigger bidirectional OAuth token sync on the target node."""
        return await self._post_action("cluster/accounts-sync", payload={}, timeout=30)

    async def async_cluster_rebalance(self) -> dict[str, Any]:
        """Trigger smart-spread account rebalance on the target node."""
        return await self._post_action("api/cluster/rebalance", payload={}, timeout=45)

    async def async_resume_task(
        self, conversation_id: str | None = None, prompt: str | None = None
    ) -> dict[str, Any]:
        """Resume an interrupted or unfinished Antigravity conversation."""
        payload: dict[str, Any] = {}
        if conversation_id:
            payload["conversation_id"] = conversation_id
        if prompt:
            payload["prompt"] = prompt
        return await self._post_action("resume", payload=payload, timeout=45)

    async def async_set_auto_resume(self, enabled: bool) -> dict[str, Any]:
        """Enable or disable 24/7 auto-resume on the target node."""
        return await self._post_action(
            "config/auto-resume", payload={"enabled": enabled}, timeout=20
        )

    async def async_set_vector_sync(self, enabled: bool) -> dict[str, Any]:
        """Enable or disable opt-in pgvector chat sync on the target node."""
        return await self._post_action(
            "config/vector-sync", payload={"enabled": enabled}, timeout=20
        )

    async def async_trigger_vector_backfill(
        self, dry_run: bool = False
    ) -> dict[str, Any]:
        """Trigger a manual backfill of local explicit AGY chats into pgvector."""
        return await self._post_action(
            "api/vector/backfill", payload={"dry_run": dry_run}, timeout=120
        )

    async def async_login_account(self, oauth_json: str) -> dict[str, Any]:
        """Register/sign in an account on the target node using OAuth JSON."""
        return await self._post_action(
            "accounts/login", payload={"oauth_json": oauth_json}, timeout=30
        )

    async def async_logout_account(self, account: str) -> dict[str, Any]:
        """Log out / remove an account from the target node."""
        return await self._post_action(
            "accounts/logout", payload={"account": account}, timeout=30
        )

    async def async_dispatch_thread(
        self, title: str, prompt: str, session_id: str | None = None
    ) -> dict[str, Any]:
        """Dispatch an isolated background worker thread on the target node."""
        payload: dict[str, Any] = {"title": title, "prompt": prompt}
        if session_id:
            payload["session_id"] = session_id
        return await self._post_action("threads", payload=payload, timeout=30)

    async def async_schedule_routine(
        self,
        name: str,
        schedule_expr: str,
        prompt: str,
        schedule_type: str = "interval",
        precheck_type: str = "always",
        precheck_target: str = "",
    ) -> dict[str, Any]:
        """Register a proactive routine or reminder with optional zero-token pre-check."""
        return await self._post_action(
            "routines",
            payload={
                "name": name,
                "schedule_type": schedule_type,
                "schedule_expr": schedule_expr,
                "precheck_type": precheck_type,
                "precheck_target": precheck_target,
                "prompt": prompt,
            },
            timeout=20,
        )

    async def async_checkpoint_context(
        self, session_id: str, summary: str, open_items: list[str] | None = None
    ) -> dict[str, Any]:
        """Persist a compact session context checkpoint for recall."""
        return await self._post_action(
            "checkpoints",
            payload={
                "session_id": session_id,
                "summary": summary,
                "open_items": open_items or [],
            },
            timeout=20,
        )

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
        """Fetch release notes & tag via centralized GitHubApiClient + releases.atom fallback.

        Returns (body, tag_version, new_etag, rate_limit_reset_ts).
        """
        import json as _json
        import re as _re

        from .faserf_update.atom import parse_releases_atom
        from .faserf_update.github_api import GitHubApiClient
        from .faserf_update.rate_limit import parse_rate_limit_headers
        from .faserf_update.transport import AiohttpTransport

        client = GitHubApiClient(
            AiohttpTransport(self._session),
            user_agent="ha-agy-headless",
            timeout_seconds=10.0,
        )
        try:
            resp = await client.get(api_url, etag=etag or "")
            if resp is not None:
                if resp.status == 304:
                    return None, None, etag, None
                snap = parse_rate_limit_headers(resp.headers)
                reset_ts: float | None = None
                if snap.reset_at:
                    reset_ts = snap.reset_at
                elif snap.retry_after_s:
                    reset_ts = datetime.now(tz=UTC).timestamp() + snap.retry_after_s
                if resp.status < 400 and snap.remaining != 0:
                    data = _json.loads(resp.text)
                    new_etag = resp.headers.get("etag") or etag
                    body = data.get("body") if isinstance(data, dict) else None
                    tag = data.get("tag_name") if isinstance(data, dict) else None
                    clean_body = (
                        str(body).strip()
                        if isinstance(body, str) and body.strip()
                        else None
                    )
                    clean_tag = (
                        str(tag).strip().lstrip("vV")
                        if isinstance(tag, str) and tag.strip()
                        else None
                    )
                    return clean_body, clean_tag, new_etag, None
                if resp.status in (403, 429) or snap.remaining == 0:
                    repo_match = _re.search(r"/repos/([^/]+/[^/]+)/", api_url)
                    if repo_match:
                        atom_url = (
                            f"https://github.com/{repo_match.group(1)}/releases.atom"
                        )
                        try:
                            async with asyncio.timeout(10):
                                async with self._session.get(
                                    atom_url, headers={"User-Agent": "ha-agy-headless"}
                                ) as atom_resp:
                                    if atom_resp.status == 200:
                                        rels = parse_releases_atom(
                                            await atom_resp.text()
                                        )
                                        stable = next(
                                            (r for r in rels if not r.prerelease), None
                                        )
                                        if stable:
                                            return (
                                                stable.body or None,
                                                stable.tag_name.lstrip("vV"),
                                                etag,
                                                reset_ts
                                                or (
                                                    datetime.now(tz=UTC).timestamp()
                                                    + 3600
                                                ),
                                            )
                        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
                            _LOGGER.debug(
                                "releases.atom fallback failed for %s: %s",
                                atom_url,
                                exc,
                            )
                    return (
                        None,
                        None,
                        etag,
                        reset_ts or (datetime.now(tz=UTC).timestamp() + 3600),
                    )
            return None, None, etag, None
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return None, None, etag, None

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
            data = await self._post_action(
                "api/update-headless", payload={}, timeout=190
            )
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

    async def async_rename_node(self, remote_name: str) -> dict[str, Any]:
        """Persist and apply a new `AGY_REMOTE_NAME` on the target node."""
        return await self._post_action(
            "api/node/rename", payload={"remote_name": remote_name}, timeout=25
        )

    async def async_get_settings(self) -> dict[str, Any]:
        """Fetch CLI settings, plugins, skills, MCP servers, and options from the node."""
        return await self.async_scrum_request("GET", "/api/settings", timeout=20)

    async def async_update_settings(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Apply settings, options, or allow-listed CLI actions on the target node."""
        return await self.async_scrum_request(
            "POST", "/api/settings", payload=payload, timeout=35
        )

    async def async_force_quota_probe(self) -> dict[str, Any]:
        """Trigger an immediate live quota probe on the target node."""
        return await self.async_scrum_request(
            "GET", "/api/accounts/quotas?force=1", timeout=60
        )

    def _ingress_api_url(self, path: str) -> str:
        """Resolve the add-on/remote Ingress server (:7681) URL for Scrum & Repo APIs."""
        base = self._addon_status_url or self._status_url
        if not base and self._instance_type == INSTANCE_TYPE_ADDON:
            raise CannotConnectError("Add-on endpoint not yet resolved")
        clean_path = path.lstrip("/")
        if "/api/agy/status/" in base:
            prefix, node = base.rsplit("/api/agy/status/", 1)
            return f"{prefix}/api/agy/proxy/{node}/{clean_path}"
        root = base.removesuffix("/status").removesuffix("/health").rstrip("/")
        return f"{root}/{clean_path}"

    async def async_scrum_request(
        self,
        method: str,
        path: str,
        payload: dict[str, Any] | None = None,
        timeout: int = 20,
    ) -> dict[str, Any]:
        """Execute a Scrum/Repo/OmniFilter API request against the add-on Ingress server."""
        if not self._addon_status_url and self._instance_type == INSTANCE_TYPE_ADDON:
            info = await self._hassio_addon_info()
            host = info.get("hostname")
            if host:
                self._addon_status_url = f"http://{host}:7681/status"
        url = self._ingress_api_url(path)
        try:
            async with asyncio.timeout(timeout):
                async with self._session.request(
                    method,
                    url,
                    headers=self._headers(),
                    json=payload,
                    allow_redirects=False,
                ) as resp:
                    if resp.status in (301, 302, 303, 307, 308):
                        loc = resp.headers.get("Location", "")
                        raise InvalidAuthError(
                            f"Request {method} {path} redirected to auth ({resp.status}: {loc})"
                        )
                    if resp.status in (401, 403):
                        raise InvalidAuthError(
                            f"Request {method} {path} unauthorized ({resp.status})"
                        )
                    data = await resp.json()
                    if resp.status >= 400:
                        msg = (
                            str(data.get("error") or f"HTTP {resp.status}")
                            if isinstance(data, dict)
                            else str(resp.status)
                        )
                        raise CannotConnectError(msg)
                    return data if isinstance(data, dict) else {"ok": True}
        except InvalidAuthError:
            raise
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            raise CannotConnectError(f"Scrum request {method} {path} failed") from err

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
    ) -> dict[str, Any]:
        """Run a prompt via POST api/sdk/run (returns structured dict even on HTTP 409 busy)."""
        base = await self.async_resolve_base_url()
        if not base:
            return {"ok": False, "error": "no_base_url"}
        payload: dict[str, Any] = {"prompt": prompt}
        if model:
            payload["model"] = model
        if cwd:
            payload["cwd"] = cwd
        if session_id:
            payload["session_id"] = session_id
        if system_prompt:
            payload["system_prompt"] = system_prompt
        if auto_compact_threshold_pct is not None:
            payload["auto_compact_threshold_pct"] = float(auto_compact_threshold_pct)
        url = self._ingress_api_url("api/sdk/run")
        try:
            async with asyncio.timeout(timeout):
                async with self._session.post(
                    url,
                    headers=self._headers(),
                    json=payload,
                    allow_redirects=False,
                ) as resp:
                    try:
                        data = await resp.json()
                    except (aiohttp.ContentTypeError, ValueError):
                        data = {}
                    body = data if isinstance(data, dict) else {}
                    if resp.status == 409:
                        return {
                            "ok": False,
                            "status": 409,
                            "error": str(
                                body.get("error")
                                or body.get("detail")
                                or "busy_active_turn"
                            ),
                            **body,
                        }
                    if resp.status in (401, 403):
                        raise InvalidAuthError(
                            f"api/sdk/run unauthorized ({resp.status})"
                        )
                    if resp.status >= 400:
                        return {
                            "ok": False,
                            "status": resp.status,
                            "error": str(
                                body.get("error")
                                or body.get("detail")
                                or f"HTTP {resp.status}"
                            ),
                            **body,
                        }
                    text = str(
                        body.get("output")
                        or body.get("text")
                        or body.get("response")
                        or ""
                    ).strip()
                    return {"ok": body.get("ok", True), "text": text, **body}
        except InvalidAuthError:
            raise
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            return {"ok": False, "error": str(err)}

    async def async_get_provider_status(self, refresh: bool = False) -> dict[str, Any]:
        """Fetch live or cached provider health (AGX, OmniRoute, Local Qwen) from runtime API."""
        suffix = "api/providers/status?refresh=true" if refresh else "api/providers/status"
        url = self._ingress_api_url(suffix)
        try:
            async with asyncio.timeout(15):
                async with self._session.get(url, headers=self._headers(), allow_redirects=False) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"api/providers/status unauthorized ({resp.status})")
                    data = await resp.json() if resp.status < 500 else {}
                    return data if isinstance(data, dict) else {"ok": False, "status": resp.status}
        except InvalidAuthError:
            raise
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            return {"ok": False, "error": str(err), "providers": {}}

    async def async_sync_providers(self, *, force: bool = False, restart_acp: bool = True) -> dict[str, Any]:
        """Trigger provider model sync & health probe on the target instance."""
        url = self._ingress_api_url("api/omniroute/sync-models")
        try:
            async with asyncio.timeout(30):
                async with self._session.post(
                    url, headers=self._headers(), json={"force": force, "restart_acp": restart_acp}, allow_redirects=False
                ) as resp:
                    if resp.status in (401, 403):
                        raise InvalidAuthError(f"api/omniroute/sync-models unauthorized ({resp.status})")
                    data = await resp.json() if resp.status < 500 else {}
                    return data if isinstance(data, dict) else {"ok": False, "status": resp.status}
        except InvalidAuthError:
            raise
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            return {"ok": False, "error": str(err)}
