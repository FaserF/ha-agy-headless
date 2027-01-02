"""Auto-switch orchestration mixin for AgyQuotaCoordinator."""

from __future__ import annotations

import logging
import time
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .cache import AccountPoolCache, QuotaCache
from .cache_pool_scoring import explain_switch_reason, is_free_tier, is_token_dead
from .client import AgyHeadlessClient

try:
    from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
        parse_csv_set,
    )
except ImportError:
    from .agent_supervisor_base import parse_csv_set

from .const import (
    CONF_CLAUDE_FALLBACK_MODEL,
    CONF_CLAUDE_FALLBACK_THRESHOLD,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_IS_PRIMARY_NODE,
    CONF_NODE_PRIORITY,
    DEFAULT_AUTO_SWITCH_COOLDOWN,
    DEFAULT_CLAUDE_FALLBACK_MODEL,
    DEFAULT_CLAUDE_FALLBACK_THRESHOLD,
    DEFAULT_NODE_PRIORITY,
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
    _active_model_family: str
    _active_model_override: str | None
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
        gw_raw = data.get("gemini_weekly_rem")
        c_raw = data.get("claude_rem")
        cw_raw = data.get("claude_weekly_rem")
        scale = str(data.get("quota_scale") or "percent").strip().lower()
        def _norm(val: Any) -> float | None:
            if isinstance(val, (int, float)) and not isinstance(val, bool):
                return float(val) * 100.0 if scale == "fraction" else float(val)
            return None
        g_pct, gw_pct, c_pct, cw_pct = _norm(g_raw), _norm(gw_raw), _norm(c_raw), _norm(cw_raw)
        cur_family = str(
            data.get("active_model_family") or getattr(self, "_active_model_family", "gemini")
        ).strip().lower()
        if cur_family not in {"gemini", "claude"}:
            cur_family = "gemini"
        self._active_model_family = cur_family
        if cur_family == "claude":
            low_quota = (c_pct is not None and c_pct <= 5.0) or (cw_pct is not None and cw_pct <= 5.0)
            hard_failure = (
                bool(data.get("claude_exhausted"))
                or not data.get("tos_healthy", True)
                or (c_pct is not None and c_pct <= 0.0)
                or (cw_pct is not None and cw_pct <= 0.0)
            )
        else:
            low_quota = (g_pct is not None and g_pct <= 5.0) or (gw_pct is not None and gw_pct <= 5.0)
            hard_failure = (
                bool(data.get("quota_exhausted"))
                or not data.get("tos_healthy", True)
                or (g_pct is not None and g_pct <= 0.0)
                or (gw_pct is not None and gw_pct <= 0.0)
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
            p_acc = str(
                qdata.get("active_account") or getattr(qc, "_last_active_account", None) or ""
            ).strip()
            if not p_acc:
                continue
            p_acc_l = p_acc.lower()
            peer_active_emails.add(p_acc_l)
            hc = getattr(rt, "health_coordinator", None)
            hdata = (hc.data if hc else None) or {}
            if (
                qdata.get("running")
                or hdata.get("running")
                or int(qdata.get("agents_running") or hdata.get("agents_running") or 0) > 0
            ):
                peer_busy_emails.add(p_acc_l)

        cur_family_siblings: set[str] = self._account_pool.family_siblings(cur) if cur else set()
        busy_family: set[str] = set()
        active_family: set[str] = set()
        for b_em in peer_busy_emails:
            busy_family |= self._account_pool.family_siblings(b_em)
        for a_em in peer_active_emails:
            active_family |= self._account_pool.family_siblings(a_em)

        node_prio = DEFAULT_NODE_PRIORITY
        claude_thr = DEFAULT_CLAUDE_FALLBACK_THRESHOLD
        claude_model = DEFAULT_CLAUDE_FALLBACK_MODEL
        if ce is not None and hasattr(ce, "async_get_entry"):
            own_entry = ce.async_get_entry(self._entry_id)
            if own_entry is not None:
                o_opts = {**(own_entry.data or {}), **(own_entry.options or {})}
                raw_p = str(o_opts.get(CONF_NODE_PRIORITY) or "").strip().lower()
                if raw_p in {"low", "normal", "high"}:
                    node_prio = raw_p
                elif bool(o_opts.get(CONF_IS_PRIMARY_NODE, False)):
                    node_prio = "high"
                raw_thr = o_opts.get(CONF_CLAUDE_FALLBACK_THRESHOLD)
                if isinstance(raw_thr, (int, float)) and not isinstance(raw_thr, bool):
                    claude_thr = max(5.0, min(50.0, float(raw_thr)))
                raw_mdl = str(o_opts.get(CONF_CLAUDE_FALLBACK_MODEL) or "").strip()
                if raw_mdl:
                    claude_model = raw_mdl

        claimed_others = (
            self._account_pool.claimed_by_others(self._entry_id, now=now)
            if hasattr(self._account_pool, "claimed_by_others")
            else set()
        )
        base_exclude = ({cur} if cur else set()) | recent_excluded | claimed_others
        def _pick(excl: set[str]) -> tuple[str | None, str, str]:
            if hasattr(self._account_pool, "best_switch_candidate_with_family"):
                return self._account_pool.best_switch_candidate_with_family(
                    exclude_emails=excl, paid_only=not self._allow_free_accounts,
                    allowed_emails=allowed_emails, node_priority=node_prio,
                    claude_fallback_threshold=claude_thr,
                )
            em, rs = self._account_pool.best_switch_candidate_with_reason(
                exclude_emails=excl, paid_only=not self._allow_free_accounts,
                allowed_emails=allowed_emails, node_priority=node_prio,
            )
            return em, rs, "gemini"

        chosen_family = "gemini"
        # Smart Spread priority: treat family siblings as one shared quota group.
        candidate, score_reason, chosen_family = _pick(
            base_exclude | peer_busy_emails | peer_active_emails | cur_family_siblings | busy_family | active_family
        )
        if not candidate and ((peer_active_emails | active_family) - (peer_busy_emails | busy_family)):
            candidate, score_reason, chosen_family = _pick(
                base_exclude | peer_busy_emails | cur_family_siblings | busy_family
            )
        if not candidate and (peer_busy_emails or busy_family or claimed_others):
            candidate, score_reason, chosen_family = _pick(
                ({cur} if cur else set()) | recent_excluded | cur_family_siblings
            )
        if not candidate and cur_family_siblings:
            candidate, score_reason, chosen_family = _pick(
                ({cur} if cur else set()) | recent_excluded
            )
        if not candidate and recent_excluded:
            candidate, score_reason, chosen_family = _pick(
                ({cur} if cur else set()) | manual_excluded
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
            paid_only = not self._allow_free_accounts
            for acc in accounts:
                acc_info = local_quotas.get(acc) or pool_data.get(acc) or {}
                if (
                    bool(acc_info.get("tos_healthy", True))
                    and bool(acc_info.get("eligible", True))
                    and not bool(acc_info.get("quota_exhausted", False))
                    and not is_token_dead(acc_info)
                    and not (paid_only and is_free_tier(acc_info))
                ):
                    g_rem = _norm(acc_info.get("gemini_rem"), acc_info.get("quota_scale"))
                    if g_rem is not None and g_rem <= 5.0:
                        continue
                    candidate = acc
                    score_reason = "local_fallback"
                    break
        if not candidate or (cur and candidate.lower() == cur.lower()):
            self._record_switch_diag("no_candidate", reason="no_healthy_candidate")
            return
        shared_survivor = candidate.lower() in peer_active_emails
        if hasattr(self._account_pool, "claim_account"):
            self._account_pool.claim_account(candidate, self._entry_id, ttl=300.0, now=now)
        reason_tag = (
            "tos_violation"
            if not data.get("tos_healthy", True)
            else ("claude_fallback" if chosen_family == "claude" else "quota_exhausted")
        )
        model_override = claude_model if chosen_family == "claude" else None
        try:
            try:
                res = await self.client.async_switch_account(
                    candidate,
                    auto_resume=self.auto_resume_enabled,
                    model_family=chosen_family,
                    model_override=model_override,
                    reason=reason_tag,
                    auto_resume_compact=getattr(self, "_auto_resume_compact", True),
                    auto_resume_compact_kb=getattr(self, "_auto_resume_compact_kb", 150),
                )
            except TypeError:
                res = await self.client.async_switch_account(
                    candidate, auto_resume=self.auto_resume_enabled
                )
        except InvalidAuthError as err:
            if hasattr(self._account_pool, "release_claim"):
                self._account_pool.release_claim(self._entry_id)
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
            if hasattr(self._account_pool, "release_claim"):
                self._account_pool.release_claim(self._entry_id)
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
            if hasattr(self._account_pool, "release_claim"):
                self._account_pool.release_claim(self._entry_id)
            self._record_switch_diag("error", reason="switch_no_op", target=candidate)
            _LOGGER.warning(
                "Auto-switch for %s did not change active account (%s); skipping event",
                self._entry_id,
                cur,
            )
            return
        if cur and reason_tag != "claude_fallback":
            self._account_pool.mark_account_status(
                cur,
                quota_exhausted=True,
                tos_healthy=bool(data.get("tos_healthy", True)),
                tos_status=str(data.get("tos_status") or "rate_limited"),
                now=now,
            )
            if self._save_pool_cb:
                await self._save_pool_cb()
        reason = reason_tag
        self._active_model_family = chosen_family
        self._active_model_override = model_override
        self._record_switch_diag(
            "shared_last_survivor" if shared_survivor else "switched",
            reason=reason,
            target=actual_to,
            shared_last_survivor=shared_survivor,
        )
        data["active_account"] = actual_to
        data["active_model_family"] = chosen_family
        data["active_model_override"] = model_override
        data["model_family"] = chosen_family
        data["model_override"] = model_override
        data["quota_exhausted"] = False
        data["tos_status"] = "ok"
        data["tos_healthy"] = True
        data["backoff_state"] = "active"
        data["switch_score_reason"] = explain_switch_reason(
            score_reason, shared_last_survivor=shared_survivor
        )
        if isinstance(res, dict):
            for key in (
                "resumed_chats_count",
                "resumed_session_ids",
                "failed_session_ids",
                "failed_sessions",
            ):
                if key in res:
                    data[key] = res.get(key)
        self._last_active_account = actual_to
        self._last_health_exhausted_key = None
        self.emit_account_switched(cur, actual_to, reason, data)
        failed_ids = list(data.get("failed_session_ids") or [])
        if failed_ids:
            self.hass.bus.async_fire(
                f"{DOMAIN}_resume_failed",
                {
                    "entry_id": self._entry_id,
                    "node_name": self._node_name,
                    "from_email": cur,
                    "to_email": actual_to,
                    "reason": reason,
                    "failed_session_ids": failed_ids,
                    "failed_sessions": list(data.get("failed_sessions") or [])[:5],
                },
            )
        self._cache = QuotaCache()
        if hasattr(self, "_async_save_cache"):
            await self._async_save_cache()
