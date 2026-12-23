"""Async client for HA Supervisor add-on (via hassio helper) and remote HTTP endpoints."""

from __future__ import annotations

import asyncio
import logging
import re
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any

import aiohttp

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

from .const import INSTANCE_TYPE_ADDON, TOS_SIGNAL_REASONS
from .exceptions import CannotConnectError, InvalidAuthError, RateLimitedError

_LOGGER = logging.getLogger(__name__)


def _parse_reset_iso(value: Any) -> str | None:
    """Convert epoch seconds/ms or ISO string into a JSON-safe UTC ISO-8601 string."""
    if value is None or value == "" or value == 0 or value == 0.0:
        return None
    if isinstance(value, datetime):
        dt = value if value.tzinfo else value.replace(tzinfo=UTC)
        return dt.astimezone(UTC).isoformat()
    if isinstance(value, (int, float)):
        ts = float(value)
        if ts <= 0:
            return None
        if ts > 1e12:
            ts /= 1000.0
        return datetime.fromtimestamp(ts, tz=UTC).isoformat()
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
            dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
            return dt.astimezone(UTC).isoformat()
        except ValueError:
            return None
    return None


def _normalize_quota_payload(
    raw: dict[str, Any], fallback_provider: str
) -> dict[str, Any]:
    """Normalize quota, ToS, and AGY-Context-Plugin fields from any backend payload."""
    reason = str(raw.get("reason") or raw.get("reason_code") or "").lower()
    tos_status = str(
        raw.get("tos_status") or ("violation" if reason in TOS_SIGNAL_REASONS else "ok")
    )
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
        raw.get("backoff_state")
        or ("paused" if not tos_healthy else ("fallback" if exhausted else "active"))
    )
    active_account = raw.get("active_account") or raw.get("email")
    raw_accounts = raw.get("accounts")
    accounts: list[Any] = (
        raw_accounts
        if isinstance(raw_accounts, list)
        else ([active_account] if active_account else [])
    )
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
                "gemini_rem": round(float(g) * 100, 1)
                if isinstance(g, (int, float)) and g <= 1.0
                else g,
                "claude_rem": round(float(c) * 100, 1)
                if isinstance(c, (int, float)) and c <= 1.0
                else c,
                "gemini_reset": _parse_reset_iso(info.get("gemini_reset")),
                "claude_reset": _parse_reset_iso(info.get("claude_reset")),
                "gemini_weekly_reset": _parse_reset_iso(
                    info.get("gemini_weekly_reset")
                ),
                "claude_weekly_reset": _parse_reset_iso(
                    info.get("claude_weekly_reset")
                ),
                "tos_healthy": bool(info.get("tos_healthy", True)),
                "tos_status": info.get("tos_status", "ok"),
                "tos_source_account": info.get("tos_source_account"),
                "quota_exhausted": bool(info.get("quota_exhausted", False)),
                "eligible": bool(info.get("eligible", True)),
                "subscription": info.get("subscription"),
                "plan_tier": info.get("plan_tier"),
                "weekly_budget_usd": info.get("weekly_budget_usd"),
                "five_hour_budget_usd": info.get("five_hour_budget_usd"),
                "family_group": info.get("family_group"),
                "gemini_weekly_rem": info.get("gemini_weekly_rem"),
                "claude_weekly_rem": info.get("claude_weekly_rem"),
                "assigned_node": info.get("assigned_node"),
                "last_checked": info.get("last_checked"),
                "token_status": info.get("token_status"),
                "token_expires_at": info.get("token_expires_at"),
                "has_refresh_token": info.get("has_refresh_token"),
                "stale": bool(info.get("stale", False)),
                "quota_source": info.get("quota_source"),
            }
    ctx_avail = bool(raw.get("context_plugin_available", False))
    g_val = (
        round(float(gemini_rem) * 100, 1)
        if isinstance(gemini_rem, (int, float)) and gemini_rem <= 1.0
        else gemini_rem
    )
    if g_val is None and exhausted:
        g_val = 0.0
    c_val = (
        round(float(claude_rem) * 100, 1)
        if isinstance(claude_rem, (int, float)) and claude_rem <= 1.0
        else claude_rem
    )
    return {
        "active_account": active_account,
        "subscription": raw.get("subscription"),
        "plan_tier": raw.get("plan_tier"),
        "weekly_budget_usd": raw.get("weekly_budget_usd"),
        "five_hour_budget_usd": raw.get("five_hour_budget_usd"),
        "accounts": accounts,
        "accounts_count": accounts_count,
        "account_quotas": account_quotas,
        "gemini_rem": g_val,
        "claude_rem": c_val,
        "gemini_reset": _parse_reset_iso(raw.get("gemini_reset")),
        "claude_reset": _parse_reset_iso(raw.get("claude_reset")),
        "gemini_weekly_reset": _parse_reset_iso(raw.get("gemini_weekly_reset")),
        "claude_weekly_reset": _parse_reset_iso(raw.get("claude_weekly_reset")),
        "tos_status": tos_status,
        "tos_healthy": tos_healthy,
        "quota_exhausted": exhausted,
        "quota_exhausted_source": raw.get("quota_exhausted_source"),
        "backoff_state": backoff_state,
        "fallback_provider": fallback_provider
        if (exhausted and fallback_provider and fallback_provider.lower() != "none")
        else None,
        "reason": reason or None,
        "last_probe": _parse_reset_iso(raw.get("last_probe")),
        "context_plugin_available": ctx_avail,
        "context_usage_pct": raw.get("context_usage_pct")
        if raw.get("context_usage_pct") is not None
        else (0.0 if ctx_avail else None),
        "context_tokens_used": raw.get("context_tokens_used")
        if raw.get("context_tokens_used") is not None
        else (0 if ctx_avail else None),
        "context_limit": raw.get("context_limit")
        if raw.get("context_limit") is not None
        else (0 if ctx_avail else None),
        "prompt_cache_hit_pct": raw.get("prompt_cache_hit_pct")
        if raw.get("prompt_cache_hit_pct") is not None
        else (0.0 if ctx_avail else None),
        "efficiency_score": raw.get("efficiency_score")
        if raw.get("efficiency_score") is not None
        else (0.0 if ctx_avail else None),
        "burn_rate_eta": raw.get("burn_rate_eta") or ("Idle" if ctx_avail else None),
        "cost_today_usd": raw.get("cost_today_usd")
        if raw.get("cost_today_usd") is not None
        else (0.0 if ctx_avail else None),
        "cost_30d_usd": raw.get("cost_30d_usd")
        if raw.get("cost_30d_usd") is not None
        else (0.0 if ctx_avail else None),
        "cost_session_quota_pct": raw.get("cost_session_quota_pct")
        if raw.get("cost_session_quota_pct") is not None
        else (0.0 if ctx_avail else None),
        "active_conversations": raw.get("active_conversations")
        if raw.get("active_conversations") is not None
        else (0 if ctx_avail else None),
        "accounts_usage": raw.get("accounts_usage")
        if raw.get("accounts_usage") is not None
        else ({} if ctx_avail else None),
        "unfinished_tasks_count": int(raw.get("unfinished_tasks_count") or 0),
        "unfinished_task_id": raw.get("unfinished_task_id"),
        "unfinished_task_age_minutes": raw.get("unfinished_task_age_minutes"),
        "unfinished_task_reason": raw.get("unfinished_task_reason"),
        "auto_resume_enabled": bool(raw.get("auto_resume_enabled", True)),
        "last_resumed_task_id": raw.get("last_resumed_task_id"),
        "last_resumed_at": raw.get("last_resumed_at"),
        "tokens_per_second": (raw.get("usage") or {}).get("tps")
        if isinstance(raw.get("usage"), dict)
        else raw.get("tokens_per_second"),
        "ttft_ms": (raw.get("usage") or {}).get("ttft_ms")
        if isinstance(raw.get("usage"), dict)
        else raw.get("ttft_ms"),
        "cache_hit_rate_pct": (raw.get("usage") or {}).get("cache_hit_rate_pct")
        if isinstance(raw.get("usage"), dict)
        else raw.get("cache_hit_rate_pct"),
        "today_tokens": int(
            (
                (raw.get("usage") or {}).get("today_tokens")
                if isinstance(raw.get("usage"), dict)
                else raw.get("today_tokens")
            )
            or 0
        ),
        "usage_7d": (raw.get("usage") or {}).get("usage_7d")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("usage_7d") or {}),
        "usage_30d": (raw.get("usage") or {}).get("usage_30d")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("usage_30d") or {}),
        "top_models": (raw.get("usage") or {}).get("top_models")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("top_models") or []),
        "top_projects": (raw.get("usage") or {}).get("top_projects")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("top_projects") or []),
        "subagent_stats": (raw.get("usage") or {}).get("subagent_stats")
        if isinstance(raw.get("usage"), dict)
        else (raw.get("subagent_stats") or {}),
        "active_session_tokens": int(
            (
                (raw.get("usage") or {}).get("active_session_tokens")
                if isinstance(raw.get("usage"), dict)
                else raw.get("active_session_tokens")
            )
            or 0
        ),
        "usage_available": bool((raw.get("usage") or {}).get("available", False))
        if isinstance(raw.get("usage"), dict)
        else bool(raw.get("usage_available", False)),
        "auto_switch_diagnostics": raw.get("auto_switch_diagnostics"),
        "cluster_summary": raw.get("cluster_summary"),
    }


class AgyHeadlessClient:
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
            raise CannotConnectError(f"Connection failed for {url}") from err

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
                except Exception:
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
            "version": data.get("cli_version") or data.get("version"),
            "app_version": data.get("version"),
            "arch": data.get("arch", "amd64"),
            "mac_address": data.get("mac_address"),
            "terminal_port": data.get("terminal_port", 7681),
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
                ) as resp:
                    if resp.status in (301, 302, 303, 307, 308):
                        loc = resp.headers.get("Location", "")
                        raise InvalidAuthError(
                            f"{action} redirected to auth ({resp.status}: {loc})"
                        )
                    try:
                        data = await resp.json()
                    except aiohttp.ContentTypeError, ValueError:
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

    async def async_switch_account(
        self, account: str | None = None, auto_resume: bool | None = None
    ) -> dict[str, Any]:
        """Switch to next or specified configured account on the target node."""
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
        except aiohttp.ClientError, TimeoutError:
            return {}

    async def async_get_github_release_notes(
        self, api_url: str, etag: str | None = None
    ) -> tuple[str | None, str | None, str | None, float | None]:
        """Fetch release notes & tag with ETag and rate-limit header handling.

        Returns (body, tag_version, new_etag, rate_limit_reset_ts).
        """
        headers = {
            "Accept": "application/vnd.github+json",
            "User-Agent": "ha-agy-headless",
        }
        if etag:
            headers["If-None-Match"] = etag
        try:
            async with asyncio.timeout(10):
                async with self._session.get(api_url, headers=headers) as resp:
                    if resp.status == 304:
                        return None, None, etag, None
                    remaining = resp.headers.get("X-RateLimit-Remaining")
                    reset_hdr = resp.headers.get("X-RateLimit-Reset")
                    retry_after = resp.headers.get("Retry-After")
                    reset_ts: float | None = None
                    if reset_hdr and reset_hdr.isdigit():
                        reset_ts = float(reset_hdr)
                    elif retry_after and retry_after.isdigit():
                        reset_ts = datetime.now(tz=UTC).timestamp() + float(retry_after)
                    if resp.status in (403, 429) or remaining == "0":
                        return (
                            None,
                            None,
                            etag,
                            reset_ts or (datetime.now(tz=UTC).timestamp() + 3600),
                        )
                    if resp.status >= 400:
                        return None, None, etag, None
                    data = await resp.json()
                    new_etag = resp.headers.get("ETag") or etag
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
        except aiohttp.ClientError, TimeoutError:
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
        except aiohttp.ClientError, TimeoutError:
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
