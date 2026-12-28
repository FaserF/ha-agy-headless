"""Auto-switch orchestration mixin for AgyQuotaCoordinator."""

from __future__ import annotations

import logging
import time
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .cache import AccountPoolCache, QuotaCache
from .client import AgyHeadlessClient

try:
    from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
        parse_csv_set,
    )
except ImportError:
    from .agent_supervisor_base import parse_csv_set

from .const import (
    CONF_EXCLUDED_ACCOUNTS,
    DEFAULT_AUTO_SWITCH_COOLDOWN,
    DEFAULT_SWITCH_RECENT_EXCLUDE_SECONDS,
    DOMAIN,
)
from .exceptions import AgyHeadlessError, InvalidAuthError

_LOGGER = logging.getLogger(__name__)


class AutoSwitchMixin:
    """Automatic account failover and repair-issue helper mixin."""

    hass: HomeAssistant
    client: AgyHeadlessClient
    _entry_id: str
    _node_name: str | None
    _allow_free_accounts: bool
    _last_active_account: str | None
    _account_pool: AccountPoolCache
    _save_pool_cb: Any
    _last_auto_switch_ts: float
    _last_switched_from: dict[str, float]
    _last_health_exhausted_key: tuple[str, str] | None
    last_switch_diagnostics: dict[str, Any]

    if TYPE_CHECKING:
        @property
        def auto_switch_enabled(self) -> bool: ...
        @property
        def auto_resume_enabled(self) -> bool: ...
        def _record_switch_diag(
            self,
            state: str,
            *,
            reason: str | None = None,
            target: str | None = None,
            error: str | None = None,
            cooldown_remaining_sec: int = 0,
            shared_last_survivor: bool = False,
        ) -> None: ...
        def emit_account_switched(
            self,
            from_email: str,
            to_email: str,
            reason: str,
            data: dict[str, Any] | None = None,
        ) -> None: ...

    async def _maybe_auto_switch(self, data: dict[str, Any]) -> None:
        """Automatically switch to best healthy account when enabled and current account is exhausted/banned."""
        if not self.auto_switch_enabled:
            self._record_switch_diag("disabled", reason="auto_switch_disabled")
            return
        g_raw = data.get("gemini_rem")
        scale = str(data.get("quota_scale") or "percent").strip().lower()
        if isinstance(g_raw, (int, float)) and not isinstance(g_raw, bool):
            g_pct: float | None = (
                float(g_raw) * 100.0 if scale == "fraction" else float(g_raw)
            )
        else:
            g_pct = None
        low_quota = g_pct is not None and g_pct <= 5.0
        hard_failure = (
            bool(data.get("quota_exhausted"))
            or not data.get("tos_healthy", True)
            or (g_pct is not None and g_pct <= 0.0)
        )
        if not (hard_failure or low_quota):
            self._record_switch_diag("healthy", reason="active_account_ok")
            return
        if low_quota and not hard_failure:
            own_rt = self.hass.data.get(DOMAIN, {}).get(self._entry_id)
            own_hc = getattr(own_rt, "health_coordinator", None)
            own_h = (own_hc.data if own_hc else None) or {}
            if bool(own_h.get("running")) or int(own_h.get("agents_running") or 0) > 0:
                self._record_switch_diag("deferred_busy", reason="low_quota_while_busy")
                _LOGGER.debug(
                    "Deferring low-quota switch for %s: node is busy",
                    self._entry_id,
                )
                return
        now = time.time()
        if (
            self._last_auto_switch_ts
            and (now - self._last_auto_switch_ts) < DEFAULT_AUTO_SWITCH_COOLDOWN
        ):
            rem = int(DEFAULT_AUTO_SWITCH_COOLDOWN - (now - self._last_auto_switch_ts))
            self._record_switch_diag(
                "cooldown", reason="cooldown_active", cooldown_remaining_sec=rem
            )
            _LOGGER.debug(
                "Skipping auto-switch for %s: cooldown active (%ds)",
                self._entry_id,
                rem,
            )
            return
        cur = str(data.get("active_account") or "").strip()
        self._last_switched_from = {
            em: ts
            for em, ts in self._last_switched_from.items()
            if (now - ts) < DEFAULT_SWITCH_RECENT_EXCLUDE_SECONDS
        }
        recent_excluded = set(self._last_switched_from.keys())
        manual_excluded: set[str] = set()
        ce = getattr(self.hass, "config_entries", None)
        if ce is not None:
            for entry in ce.async_entries(DOMAIN):
                opts = {**(entry.data or {}), **(entry.options or {})}
                manual_excluded |= parse_csv_set(opts.get(CONF_EXCLUDED_ACCOUNTS))
        recent_excluded |= manual_excluded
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
            exclude_emails=base_exclude
            | peer_busy_emails
            | peer_active_emails
            | cur_family
            | busy_family,
            paid_only=not self._allow_free_accounts,
            allowed_emails=allowed_emails,
        )
        if not candidate and (peer_active_emails - peer_busy_emails):
            candidate = self._account_pool.best_switch_candidate(
                exclude_emails=base_exclude
                | peer_busy_emails
                | cur_family
                | busy_family,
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
                exclude_emails=({cur} if cur else set()) | manual_excluded,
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
            from . import coordinator as _coord_mod

            _ir = _coord_mod.ir
            _ir.async_create_issue(
                self.hass,
                DOMAIN,
                f"reauth_{self._entry_id}",
                is_fixable=True,
                severity=_ir.IssueSeverity.WARNING,
                translation_key="reauth_required",
                translation_placeholders={
                    "node": str(self._node_name or ""),
                    "error": str(err),
                },
                data={"entry_id": self._entry_id},
            )
            _LOGGER.warning(
                "Auto-switch auth error for %s -> %s: %s",
                self._entry_id,
                candidate,
                err,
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
        if isinstance(res, dict) and "resumed_chats_count" in res:
            data["resumed_chats_count"] = res.get("resumed_chats_count")
        self._last_active_account = actual_to
        self._last_health_exhausted_key = None
        self.emit_account_switched(cur, actual_to, reason, data)
        self._cache = QuotaCache()
        if hasattr(self, "_async_save_cache"):
            await self._async_save_cache()
