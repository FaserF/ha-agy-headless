"""Dual-tier DataUpdateCoordinators with ToS-safe caching and cooldowns."""

from __future__ import annotations

import logging
import random
import time
from collections.abc import Awaitable, Callable
from datetime import timedelta
from typing import Any
from urllib.parse import quote

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .cache import AccountPoolCache, QuotaCache
from .client import AgyHeadlessClient
from .const import (
    CACHE_STORAGE_KEY,
    CACHE_STORAGE_VERSION,
    DEFAULT_AUTO_SWITCH_COOLDOWN,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
    DEFAULT_SWITCH_RECENT_EXCLUDE_SECONDS,
    DOMAIN,
    MIN_HEALTH_SCAN_INTERVAL,
    MIN_QUOTA_SCAN_INTERVAL,
    MIN_REFRESH_COOLDOWN,
)
from .exceptions import (
    AgyHeadlessError,
    CooldownActiveError,
    InvalidAuthError,
    RateLimitedError,
)

_LOGGER = logging.getLogger(__name__)


class AgyHealthCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Polls local add-on/container health (0 external Google API calls)."""

    def __init__(
        self,
        hass: HomeAssistant,
        client: AgyHeadlessClient,
        scan_interval: int = DEFAULT_HEALTH_SCAN_INTERVAL,
    ) -> None:
        interval = max(MIN_HEALTH_SCAN_INTERVAL, int(scan_interval))
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_health",
            update_interval=timedelta(seconds=interval),
        )
        self.client = client
        self._last_diagnosis_id: str | None = None
        self._last_task_summary: str | None = None
        self._last_routine_triggered_at: str | None = None

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            data = await self.client.async_get_health()
        except AgyHeadlessError as err:
            raise UpdateFailed(str(err)) from err
        self._emit_proactive_events(data)
        return data

    def _emit_proactive_events(self, data: dict[str, Any]) -> None:
        """Emit deduplicated HA bus events for proactive routines, collapsed summaries, and diagnoses."""
        diag = data.get("last_diagnosis")
        if (
            isinstance(diag, dict)
            and diag.get("diag_id")
            and diag.get("diag_id") != self._last_diagnosis_id
        ):
            if self._last_diagnosis_id is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_failure_diagnosed", dict(diag))
            self._last_diagnosis_id = str(diag["diag_id"])
        summary = data.get("last_task_summary")
        if isinstance(summary, str) and summary and summary != self._last_task_summary:
            if self._last_task_summary is not None:
                self.hass.bus.async_fire(f"{DOMAIN}_task_summary", {"summary": summary})
            self._last_task_summary = summary
        rtn_ts = data.get("last_routine_triggered_at")
        if (
            isinstance(rtn_ts, str)
            and rtn_ts
            and rtn_ts != self._last_routine_triggered_at
        ):
            if self._last_routine_triggered_at is not None:
                self.hass.bus.async_fire(
                    f"{DOMAIN}_routine_triggered", {"triggered_at": rtn_ts}
                )
            self._last_routine_triggered_at = rtn_ts


class AgyQuotaCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Polls quota/account/ToS status conservatively with persistent + negative caching."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry_id: str,
        client: AgyHeadlessClient,
        scan_interval: int = DEFAULT_QUOTA_SCAN_INTERVAL,
        refresh_cooldown: int = DEFAULT_REFRESH_COOLDOWN,
        negative_cache_seconds: int = DEFAULT_NEGATIVE_CACHE_SECONDS,
        jitter_seconds: int = DEFAULT_JITTER_SECONDS,
        enabled: bool = True,
        account_pool: AccountPoolCache | None = None,
        save_pool_cb: Callable[[], Awaitable[None]] | None = None,
        auto_switch: bool | None = None,
        node_name: str = "",
        allow_free_accounts: bool = False,
    ) -> None:
        self.quota_interval = max(MIN_QUOTA_SCAN_INTERVAL, int(scan_interval))
        self.refresh_cooldown = max(MIN_REFRESH_COOLDOWN, int(refresh_cooldown))
        self.negative_cache_seconds = max(300, int(negative_cache_seconds))
        self.jitter_seconds = max(0, int(jitter_seconds))
        self.enabled = enabled
        self.client = client
        self._entry_id = entry_id
        self._node_name = node_name or entry_id
        self._allow_free_accounts = allow_free_accounts
        self._last_manual_refresh: float = 0.0
        self._store: Store[dict[str, Any]] = Store(
            hass, CACHE_STORAGE_VERSION, f"{CACHE_STORAGE_KEY}_{entry_id}"
        )
        self._cache = QuotaCache()
        self._account_pool = account_pool or AccountPoolCache()
        self._save_pool_cb = save_pool_cb
        self.auto_switch_override = auto_switch
        self.auto_resume_override: bool | None = None
        self._last_active_account: str | None = None
        self._bypass_next_cache: bool = False
        self._last_tos_healthy: bool | None = None
        self._last_exhausted: bool | None = None
        self._last_unfinished_id: str | None = None
        self._last_resumed_at: str | None = None
        self._last_auto_switch_ts: float = 0.0
        self._last_switched_from: dict[str, float] = {}
        self._last_health_exhausted_key: tuple[str, str] | None = None
        self.last_switch_diagnostics: dict[str, Any] = {
            "state": "idle",
            "reason": None,
            "target": None,
            "error": None,
            "cooldown_remaining_sec": 0,
            "shared_last_survivor": False,
            "checked_at": None,
        }
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_quota",
            update_interval=timedelta(
                seconds=self.quota_interval
                + (random.randint(0, self.jitter_seconds) if self.jitter_seconds else 0)
            ),
        )

    async def async_load_cache(self) -> None:
        """Load persisted cache from HA storage."""
        stored = await self._store.async_load()
        if isinstance(stored, dict):
            self._cache = QuotaCache(stored)
            prev = (stored.get("quota") or {}).get("payload")
            if isinstance(prev, dict) and prev.get("active_account"):
                self._last_active_account = str(prev["active_account"])

    async def _async_save_cache(self) -> None:
        await self._store.async_save(self._cache.export())

    @property
    def auto_switch_enabled(self) -> bool:
        """Return whether auto-switching is enabled for this node."""
        if self.auto_switch_override is not None:
            return self.auto_switch_override
        data = self.data or {}
        return int(data.get("accounts_count") or 0) > 1

    @property
    def auto_resume_enabled(self) -> bool:
        """Return whether auto-resume on account switch & watchdog is enabled."""
        if self.auto_resume_override is not None:
            return self.auto_resume_override
        return bool((self.data or {}).get("auto_resume_enabled", True))

    async def async_manual_refresh(self, bypass_cache: bool = True) -> None:
        """Trigger manual refresh only if cooldown has elapsed."""
        now = time.time()
        remaining = int(self.refresh_cooldown - (now - self._last_manual_refresh))
        if self._last_manual_refresh and remaining > 0:
            raise CooldownActiveError(
                f"Manual refresh cooldown active ({remaining}s remaining)"
            )
        self._last_manual_refresh = now
        if bypass_cache:
            self._cache = QuotaCache()
            self._bypass_next_cache = True
        await self.async_refresh()

    async def async_force_refresh(self) -> None:
        """Bypass TTL cache for an explicit service refresh."""
        self._cache = QuotaCache()
        self._bypass_next_cache = True
        await self.async_refresh()

    def update_cached_active_account(
        self, account: str, payload: dict[str, Any]
    ) -> None:
        """Update in-memory quota cache after an explicit account switch."""
        self._last_active_account = account
        self._cache.set_success("quota", payload)

    async def async_notify_local_exhaustion(
        self, health_data: dict[str, Any] | None
    ) -> None:
        """Immediately propagate local log-detected quota exhaustion without external API calls."""
        if not self.enabled or not isinstance(health_data, dict):
            return
        if not (
            health_data.get("quota_exhausted")
            or health_data.get("tos_status") == "rate_limited"
        ):
            return
        cur_data = dict(self.data or {})
        if (
            cur_data.get("quota_exhausted")
            and cur_data.get("tos_status") == "rate_limited"
        ):
            return
        active = str(cur_data.get("active_account") or "").strip()
        source = str(
            health_data.get("quota_exhausted_source")
            or health_data.get("tos_status")
            or "local_logs"
        )
        health_key = (active, source)
        if (
            self._last_health_exhausted_key == health_key
            and (time.time() - self._last_auto_switch_ts) < DEFAULT_AUTO_SWITCH_COOLDOWN
        ):
            return
        self._last_health_exhausted_key = health_key
        cur_data["quota_exhausted"] = True
        cur_data["tos_status"] = "rate_limited"
        cur_data["backoff_state"] = "fallback"
        cur_data["quota_exhausted_source"] = source
        await self._maybe_auto_switch(cur_data)
        self._emit_transition_events(cur_data)
        self.async_set_updated_data(cur_data)

    def _emit_transition_events(self, data: dict[str, Any]) -> None:
        """Fire HA bus events on ToS or quota state transitions for Telegram automations."""
        tos_ok = bool(data.get("tos_healthy", True))
        exhausted = bool(data.get("quota_exhausted", False))
        base_payload = {
            "entry_id": self._entry_id,
            "node_name": self._node_name,
            **data,
        }
        if self._last_tos_healthy is not False and not tos_ok:
            self.hass.bus.async_fire(f"{DOMAIN}_tos_alert", base_payload)
        if self._last_exhausted is not True and exhausted:
            self.hass.bus.async_fire(f"{DOMAIN}_quota_exhausted", base_payload)
        self._last_tos_healthy = tos_ok
        self._last_exhausted = exhausted
        unfinished_cnt = int(data.get("unfinished_tasks_count") or 0)
        unfinished_id = str(data.get("unfinished_task_id") or "").strip() or None
        if (
            unfinished_cnt > 0
            and unfinished_id
            and unfinished_id != self._last_unfinished_id
        ):
            self.hass.bus.async_fire(f"{DOMAIN}_unfinished_task", base_payload)
        self._last_unfinished_id = unfinished_id if unfinished_cnt > 0 else None
        resumed_at = str(data.get("last_resumed_at") or "").strip() or None
        if resumed_at and resumed_at != self._last_resumed_at:
            self.hass.bus.async_fire(f"{DOMAIN}_task_resumed", base_payload)
        self._last_resumed_at = resumed_at
        issue_id = f"reauth_{self._entry_id}"
        tos_status = str(data.get("tos_status") or "ok").lower()
        if tos_status in {
            "auth_expired",
            "missing_token",
            "unauthenticated",
            "verification_required",
        }:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                is_fixable=True,
                severity=ir.IssueSeverity.WARNING,
                translation_key="reauth_required",
                translation_placeholders={"node": self._node_name},
                data={"entry_id": self._entry_id},
            )
        elif tos_status == "ok":
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    def emit_account_switched(
        self,
        from_email: str,
        to_email: str,
        reason: str,
        data: dict[str, Any] | None = None,
    ) -> None:
        """Fire normalized agy_headless_account_switched event for HA automations & Telegram."""
        snap = data or self.data or {}
        target_info = self._account_pool.export().get(to_email) or {}
        raw_rem = target_info.get("gemini_rem")
        if raw_rem is None:
            raw_rem = snap.get("gemini_rem")
        rem_pct: float | None = None
        if isinstance(raw_rem, (int, float)):
            rem_f = float(raw_rem)
            rem_pct = round(rem_f * 100.0 if rem_f <= 1.0 else rem_f, 1)
        chooser_url = (
            "https://accounts.google.com/AccountChooser?continue="
            + quote("https://antigravity.google.com", safe="")
            + "&Email="
            + quote(to_email, safe="")
        )
        self.hass.bus.async_fire(
            f"{DOMAIN}_account_switched",
            {
                "entry_id": self._entry_id,
                "node_name": self._node_name,
                "from_email": from_email,
                "to_email": to_email,
                "reason": reason,
                "subscription": target_info.get("subscription")
                or snap.get("subscription"),
                "gemini_rem": rem_pct,
                "claude_rem": target_info.get("claude_rem"),
                "gemini_reset": target_info.get("gemini_reset")
                or snap.get("gemini_reset"),
                "healthy_accounts": snap.get("healthy_accounts"),
                "total_accounts": snap.get("total_accounts"),
                "remote_control_url": chooser_url,
            },
        )

    def _record_switch_diag(
        self,
        state: str,
        *,
        reason: str | None = None,
        target: str | None = None,
        error: str | None = None,
        cooldown_remaining_sec: int = 0,
        shared_last_survivor: bool = False,
    ) -> None:
        self.last_switch_diagnostics = {
            "state": state,
            "reason": reason,
            "target": target,
            "error": error,
            "cooldown_remaining_sec": max(0, int(cooldown_remaining_sec)),
            "shared_last_survivor": shared_last_survivor,
            "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }

    async def _maybe_auto_switch(self, data: dict[str, Any]) -> None:
        """Automatically switch to best healthy account when enabled and current account is exhausted/banned."""
        if not self.auto_switch_enabled:
            self._record_switch_diag("disabled", reason="auto_switch_disabled")
            return
        g_raw = data.get("gemini_rem")
        g_pct = (
            (float(g_raw) * 100.0 if float(g_raw) <= 1.0 else float(g_raw))
            if isinstance(g_raw, (int, float))
            else None
        )
        low_quota = g_pct is not None and g_pct <= 5.0
        if not (
            data.get("quota_exhausted")
            or low_quota
            or not data.get("tos_healthy", True)
        ):
            self._record_switch_diag("healthy", reason="active_account_ok")
            return
        now = time.time()
        if (
            self._last_auto_switch_ts
            and (now - self._last_auto_switch_ts) < DEFAULT_AUTO_SWITCH_COOLDOWN
        ):
            rem = int(DEFAULT_AUTO_SWITCH_COOLDOWN - (now - self._last_auto_switch_ts))
            self._record_switch_diag("cooldown", reason="cooldown_active", cooldown_remaining_sec=rem)
            _LOGGER.debug(
                "Skipping auto-switch for %s: cooldown active (%ds)", self._entry_id, rem
            )
            return
        cur = str(data.get("active_account") or "").strip()
        self._last_switched_from = {
            em: ts
            for em, ts in self._last_switched_from.items()
            if (now - ts) < DEFAULT_SWITCH_RECENT_EXCLUDE_SECONDS
        }
        recent_excluded = set(self._last_switched_from.keys())
        allowed_emails = {
            str(a).strip() for a in (data.get("accounts") or []) if a
        } or None
        peer_busy_emails: set[str] = set()
        peer_active_emails: set[str] = set()
        for eid, rt in self.hass.data.get(DOMAIN, {}).items():
            if eid == self._entry_id or str(eid).startswith("_"):
                continue
            qc = getattr(rt, "quota_coordinator", None)
            qdata = (qc.data if qc else None) or {}
            p_acc = str(qdata.get("active_account") or "").strip()
            if not p_acc:
                continue
            peer_active_emails.add(p_acc)
            if qdata.get("running") or int(qdata.get("agents_running") or 0) > 0:
                peer_busy_emails.add(p_acc)

        cur_family = self._account_pool.family_siblings(cur) if cur else set()
        busy_family: set[str] = set()
        for b_em in peer_busy_emails:
            busy_family |= self._account_pool.family_siblings(b_em)

        base_exclude = ({cur} if cur else set()) | recent_excluded
        # Smart Spread priority: avoid busy+idle peers & families first, then fall back to last survivor.
        candidate = self._account_pool.best_switch_candidate(
            exclude_emails=base_exclude | peer_busy_emails | peer_active_emails | cur_family | busy_family,
            paid_only=not self._allow_free_accounts,
            allowed_emails=allowed_emails,
        )
        if not candidate and (peer_active_emails - peer_busy_emails):
            candidate = self._account_pool.best_switch_candidate(
                exclude_emails=base_exclude | peer_busy_emails | cur_family | busy_family,
                paid_only=not self._allow_free_accounts,
                allowed_emails=allowed_emails,
            )
        if not candidate and (peer_busy_emails or busy_family):
            candidate = self._account_pool.best_switch_candidate(
                exclude_emails=base_exclude | cur_family,
                paid_only=not self._allow_free_accounts,
                allowed_emails=allowed_emails,
            )
        if not candidate and cur_family:
            candidate = self._account_pool.best_switch_candidate(
                exclude_emails=base_exclude,
                paid_only=not self._allow_free_accounts,
                allowed_emails=allowed_emails,
            )
        if not candidate and recent_excluded:
            candidate = self._account_pool.best_switch_candidate(
                exclude_emails={cur} if cur else set(),
                paid_only=not self._allow_free_accounts,
                allowed_emails=allowed_emails,
            )
        if not candidate:
            local_quotas = data.get("account_quotas") or {}
            accounts = [
                str(a).strip()
                for a in (data.get("accounts") or [])
                if a
                and str(a).strip().lower() != cur.lower()
                and str(a).strip().lower() not in recent_excluded
            ]
            pool_data = self._account_pool.export()
            for acc in accounts:
                acc_info = local_quotas.get(acc) or pool_data.get(acc) or {}
                if bool(acc_info.get("tos_healthy", True)) and not bool(
                    acc_info.get("quota_exhausted", False)
                ):
                    candidate = acc
                    break
        if not candidate or (cur and candidate.lower() == cur.lower()):
            self._record_switch_diag("no_candidate", reason="no_healthy_candidate")
            return
        shared_survivor = candidate in peer_active_emails
        if cur:
            self._account_pool.mark_account_status(
                cur,
                quota_exhausted=True,
                tos_healthy=bool(data.get("tos_healthy", True)),
                tos_status=str(data.get("tos_status") or "rate_limited"),
                now=now,
            )
            if self._save_pool_cb:
                await self._save_pool_cb()
        try:
            res = await self.client.async_switch_account(
                candidate, auto_resume=self.auto_resume_enabled
            )
        except InvalidAuthError as err:
            self._record_switch_diag(
                "auth_error",
                reason="switch_auth_failed",
                target=candidate,
                error=str(err),
                shared_last_survivor=shared_survivor,
            )
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                f"reauth_{self._entry_id}",
                is_fixable=True,
                severity=ir.IssueSeverity.WARNING,
                translation_key="reauth_required",
                translation_placeholders={"node": self._node_name, "error": str(err)},
                data={"entry_id": self._entry_id},
            )
            _LOGGER.warning(
                "Auto-switch auth error for %s -> %s: %s", self._entry_id, candidate, err
            )
            return
        except AgyHeadlessError as err:
            self._record_switch_diag(
                "error",
                reason="switch_request_failed",
                target=candidate,
                error=str(err),
                shared_last_survivor=shared_survivor,
            )
            _LOGGER.warning(
                "Auto-switch failed for %s -> %s: %s", self._entry_id, candidate, err
            )
            return
        ir.async_delete_issue(self.hass, DOMAIN, f"reauth_{self._entry_id}")
        actual_to = (
            str((res or {}).get("active_account") or candidate).strip() or candidate
        )
        self._last_auto_switch_ts = now
        if cur:
            self._last_switched_from[cur.lower()] = now
        if cur and actual_to.lower() == cur.lower():
            self._record_switch_diag("error", reason="switch_no_op", target=candidate)
            _LOGGER.warning(
                "Auto-switch for %s did not change active account (%s); skipping event",
                self._entry_id,
                cur,
            )
            return
        reason = (
            "tos_violation" if not data.get("tos_healthy", True) else "quota_exhausted"
        )
        self._record_switch_diag(
            "shared_last_survivor" if shared_survivor else "switched",
            reason=reason,
            target=actual_to,
            shared_last_survivor=shared_survivor,
        )
        data["active_account"] = actual_to
        data["quota_exhausted"] = False
        data["tos_status"] = "ok"
        data["tos_healthy"] = True
        data["backoff_state"] = "active"
        self._last_active_account = actual_to
        self._last_health_exhausted_key = None
        self.emit_account_switched(cur, actual_to, reason, data)
        self._cache = QuotaCache()

    def _preserve_snapshot_fields(self, data: dict[str, Any]) -> None:
        """Backfill missing account/quota/subscription fields from pool or prior snapshot."""
        prev = self.data if isinstance(self.data, dict) else {}
        if not data.get("active_account"):
            data["active_account"] = (
                prev.get("active_account") or self._last_active_account
            )
        active = str(data.get("active_account") or "").strip()
        pool_info = (self._account_pool.export().get(active) or {}) if active else {}
        for key in (
            "subscription",
            "gemini_rem",
            "claude_rem",
            "gemini_reset",
            "claude_reset",
            "gemini_weekly_reset",
            "claude_weekly_reset",
        ):
            if data.get(key) is None:
                val = (
                    pool_info.get(key)
                    if pool_info.get(key) is not None
                    else prev.get(key)
                )
                if val is not None:
                    data[key] = val
        if not data.get("accounts") and prev.get("accounts"):
            data["accounts"] = prev["accounts"]
            data["accounts_count"] = prev.get("accounts_count") or len(data["accounts"])
        if not data.get("last_probe"):
            data["last_probe"] = prev.get("last_probe") or time.strftime(
                "%Y-%m-%dT%H:%M:%SZ", time.gmtime()
            )

    async def _async_update_data(self) -> dict[str, Any]:
        if not self.enabled:
            disabled_payload: dict[str, Any] = {
                "tos_status": "disabled",
                "tos_healthy": True,
                "backoff_state": "disabled",
                **self._account_pool.summary(),
            }
            self._preserve_snapshot_fields(disabled_payload)
            return disabled_payload
        bypass = self._bypass_next_cache
        self._bypass_next_cache = False
        if not bypass:
            cached = self._cache.get_valid("quota", self.quota_interval)
            if cached is not None and cached.get("tos_status") == "rate_limited":
                out = {**cached, **self._account_pool.summary()}
                self._preserve_snapshot_fields(out)
                await self._maybe_auto_switch(out)
                self._emit_transition_events(out)
                return out
        try:
            data = await self.client.async_get_quota()
            if not data.get("last_probe"):
                data["last_probe"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            if data.get("active_account"):
                self._last_active_account = str(data["active_account"])
            quotas = dict(data.get("account_quotas") or {})
            existing_pool = self._account_pool.export()
            for acc in data.get("accounts") or []:
                acc_str = str(acc).strip()
                if acc_str and acc_str not in quotas and acc_str not in existing_pool:
                    quotas[acc_str] = {
                        "email": acc_str,
                        "status": "unknown",
                        "tos_healthy": True,
                        "eligible": False,
                        "quota_exhausted": False,
                    }
            if data.get("active_account") and data["active_account"] not in quotas:
                quotas[str(data["active_account"])] = {
                    "email": data["active_account"],
                    "gemini_rem": data.get("gemini_rem"),
                    "claude_rem": data.get("claude_rem"),
                    "gemini_reset": data.get("gemini_reset"),
                    "claude_reset": data.get("claude_reset"),
                    "gemini_weekly_reset": data.get("gemini_weekly_reset"),
                    "claude_weekly_reset": data.get("claude_weekly_reset"),
                    "tos_healthy": data.get("tos_healthy", True),
                    "tos_status": data.get("tos_status", "ok"),
                    "quota_exhausted": data.get("quota_exhausted", False),
                    "eligible": data.get("tos_healthy", True),
                    "subscription": data.get("subscription"),
                }
            if quotas:
                self._account_pool.merge_accounts(quotas)
                self._account_pool.prune_stale()
                if self._save_pool_cb:
                    await self._save_pool_cb()
            active_em = str(data.get("active_account") or "").strip()
            if active_em:
                active_pool = self._account_pool.export().get(active_em) or {}
                if active_pool.get("tos_healthy") is False:
                    data["tos_healthy"] = False
                    data["tos_status"] = (
                        active_pool.get("tos_status") or "family_tos_ban"
                    )
                    if active_pool.get("tos_source_account"):
                        data["tos_source_account"] = active_pool["tos_source_account"]
                    data["backoff_state"] = "paused"
                elif active_pool.get("quota_exhausted"):
                    data["quota_exhausted"] = True
                    data["eligible"] = False
                    if active_pool.get("gemini_rem") is not None:
                        data["gemini_rem"] = active_pool["gemini_rem"]
                    if str(data.get("tos_status") or "ok").lower() == "ok":
                        data["tos_status"] = "rate_limited"
                    data["backoff_state"] = "fallback"
                if active_pool.get("family_group") and not data.get("family_group"):
                    data["family_group"] = active_pool["family_group"]
            data.update(self._account_pool.summary())
            self._preserve_snapshot_fields(data)
            await self._maybe_auto_switch(data)
            self._emit_transition_events(data)
            self._cache.set_success("quota", data)
            await self._async_save_cache()
            return data
        except RateLimitedError as err:
            payload: dict[str, Any] = {
                "tos_status": "rate_limited",
                "tos_healthy": False,
                "quota_exhausted": True,
                "gemini_rem": 0.0,
                "backoff_state": "paused",
                "reason": str(err),
                "last_probe": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                **self._account_pool.summary(),
            }
            self._preserve_snapshot_fields(payload)
            await self._maybe_auto_switch(payload)
            self._emit_transition_events(payload)
            self._cache.set_negative("quota", payload, self.negative_cache_seconds)
            await self._async_save_cache()
            return payload
        except AgyHeadlessError as err:
            err_payload = {
                "tos_status": "error",
                "tos_healthy": True,
                "backoff_state": "backoff",
                "reason": str(err),
            }
            self._cache.set_negative(
                "quota", err_payload, min(self.negative_cache_seconds, 900)
            )
            await self._async_save_cache()
            raise UpdateFailed(str(err)) from err
