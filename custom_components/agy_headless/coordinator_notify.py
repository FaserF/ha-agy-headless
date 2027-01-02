"""Transition event emission, switch diagnostics, and snapshot backfill mixin."""

from __future__ import annotations

import logging
import time
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .coordinator_events import (
    build_account_chooser_url,
    build_account_switched_payload,
    normalize_account_email,
)

_LOGGER = logging.getLogger(__name__)
_REAL_IR = ir


class CoordinatorNotifyMixin:
    """Mixin for HA bus transition events, repair issues, and snapshot preservation."""

    hass: HomeAssistant
    _entry_id: str
    _node_name: str | None
    _account_pool: Any
    data: dict[str, Any]
    _last_active_account: str | None
    _last_tos_healthy: bool | None
    _last_exhausted: bool | None
    _last_unfinished_id: str | None
    _last_resumed_at: str | None
    _last_emitted_account: str | None
    _last_switch_event_id: str | None
    last_switch_diagnostics: dict[str, Any]

    def _emit_transition_events(self, data: dict[str, Any]) -> None:
        """Fire HA bus events on ToS or quota state transitions for Telegram automations."""
        tos_ok = bool(data.get("tos_healthy", True))
        exhausted = bool(data.get("quota_exhausted", False))
        active_em = str(data.get("active_account") or "").strip()
        appeal_url = data.get("tos_appeal_url") or build_account_chooser_url(active_em)
        base_payload = {
            "entry_id": self._entry_id,
            "node_name": self._node_name,
            "appeal_url": appeal_url,
            **data,
        }
        if self._last_tos_healthy is not False and not tos_ok:
            self.hass.bus.async_fire(f"{DOMAIN}_tos_alert", base_payload)
        elif self._last_tos_healthy is False and tos_ok:
            self.hass.bus.async_fire(f"{DOMAIN}_account_reactivated", base_payload)
        if self._last_exhausted is not True and exhausted:
            self.hass.bus.async_fire(f"{DOMAIN}_quota_exhausted", base_payload)
        self._last_tos_healthy = tos_ok
        self._last_exhausted = exhausted
        unfinished_cnt = int(data.get("unfinished_tasks_count") or 0)
        unfinished_id = str(data.get("unfinished_task_id") or "").strip() or None
        if unfinished_cnt > 0 and unfinished_id and unfinished_id != self._last_unfinished_id:
            self.hass.bus.async_fire(f"{DOMAIN}_unfinished_task", base_payload)
        self._last_unfinished_id = unfinished_id if unfinished_cnt > 0 else None
        active = str(data.get("active_account") or "").strip()
        active_l = active.lower()
        if active_l and active_l not in {"unknown", "unavailable", "none"}:
            if self._last_emitted_account and self._last_emitted_account != active_l:
                rt = (
                    self.hass.data.get(DOMAIN, {}).get(self._entry_id)
                    if isinstance(getattr(self.hass, "data", None), dict)
                    else None
                )
                hc = getattr(rt, "health_coordinator", None)
                h_sw = ((getattr(hc, "data", None) or {}).get("last_account_switch") if hc is not None else None) or {}
                h_ev = str(h_sw.get("event_id") or "").strip() if isinstance(h_sw, dict) else ""
                h_to = normalize_account_email(h_sw.get("to_email") or h_sw.get("email")) if isinstance(h_sw, dict) else None
                h_node = str(h_sw.get("node_id") or "").strip().lower() if isinstance(h_sw, dict) else ""
                hc_data = (getattr(hc, "data", None) or {}) if hc is not None else {}
                local_nodes = {
                    str(hc_data.get("node") or "").strip().lower(),
                    str(hc_data.get("remote_name") or "").strip().lower(),
                    str(self._node_name or "").strip().lower(),
                } - {""}
                is_foreign = bool(h_node and local_nodes and h_node not in local_nodes)
                defer_to_health = bool(
                    h_ev and h_to == active_l and h_ev != self._last_switch_event_id and not is_foreign
                )
                if not defer_to_health:
                    self.emit_account_switched(
                        self._last_emitted_account,
                        active,
                        reason="node_auto_switch",
                        data=data,
                    )
            else:
                self._last_emitted_account = active_l
        resumed_at = str(data.get("last_resumed_at") or "").strip() or None
        if resumed_at and resumed_at != self._last_resumed_at:
            self.hass.bus.async_fire(f"{DOMAIN}_task_resumed", base_payload)
        self._last_resumed_at = resumed_at
        issue_id = f"reauth_{self._entry_id}"
        tos_status = str(data.get("tos_status") or "ok").lower()
        from . import coordinator as _coord_mod

        _ir = ir if _coord_mod.ir is _REAL_IR else _coord_mod.ir
        if tos_status in {
            "auth_expired", "missing_token", "unauthenticated",
            "verification_required", "validation_required", "tos_violation",
            "account_ineligible", "http_403", "family_tos_ban",
        }:
            _ir.async_create_issue(
                self.hass, DOMAIN, issue_id, is_fixable=True, severity=_ir.IssueSeverity.WARNING,
                translation_key="reauth_required",
                translation_placeholders={"node": str(self._node_name or "")},
                data={"entry_id": self._entry_id, "appeal_url": appeal_url},
            )
        elif tos_status in {"ok", "unbanned"}:
            _ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    def emit_account_switched(
        self,
        from_email: str,
        to_email: str,
        reason: str,
        data: dict[str, Any] | None = None,
    ) -> None:
        """Fire normalized agy_headless_account_switched event for HA automations & Telegram."""
        to_l = normalize_account_email(to_email)
        if to_l:
            self._last_emitted_account = to_l
        node_label = str(self._node_name or self._entry_id)
        payload = build_account_switched_payload(
            self.hass, entry_id=self._entry_id, node_name=node_label,
            from_email=from_email, to_email=to_email, reason=reason,
            data=data or self.data or {}, account_pool=self._account_pool,
        )
        _LOGGER.info("Emitting %s_account_switched (%s): %s -> %s (%s)", DOMAIN, node_label, from_email, to_email, reason)
        self.hass.bus.async_fire(f"{DOMAIN}_account_switched", payload)
        if (
            getattr(self.hass, "loop", None) is not None
            and not type(self.hass).__name__.endswith("Mock")
            and hasattr(self.hass, "async_create_task")
            and hasattr(self, "_async_save_cache")
        ):
            try:
                self.hass.async_create_task(self._async_save_cache())
            except Exception as exc:
                _LOGGER.debug("Deferred cache save after switch event skipped: %s", exc)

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

    def _preserve_snapshot_fields(self, data: dict[str, Any]) -> None:
        """Backfill missing account/quota/subscription fields from pool or prior snapshot."""
        prev = self.data if isinstance(self.data, dict) else {}
        if not data.get("active_account"):
            data["active_account"] = prev.get("active_account") or self._last_active_account
        active = str(data.get("active_account") or "").strip()
        pool_info = (self._account_pool.export().get(active) or {}) if active else {}
        for key in (
            "subscription", "gemini_rem", "claude_rem", "gemini_weekly_rem", "claude_weekly_rem",
            "gemini_reset", "claude_reset", "gemini_weekly_reset", "claude_weekly_reset",
        ):
            if data.get(key) is None:
                val = pool_info.get(key) if pool_info.get(key) is not None else prev.get(key)
                if val is not None:
                    data[key] = val
        if not data.get("accounts") and prev.get("accounts"):
            data["accounts"] = prev["accounts"]
            data["accounts_count"] = prev.get("accounts_count") or len(data["accounts"])
        if not data.get("last_probe"):
            data["last_probe"] = prev.get("last_probe") or time.strftime(
                "%Y-%m-%dT%H:%M:%SZ", time.gmtime()
            )
