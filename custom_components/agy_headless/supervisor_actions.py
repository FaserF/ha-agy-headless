"""Paseo supervision and waiting-user auto-reply helpers for AgyFleetSupervisorCoordinator."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any

try:
    from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
        is_context_overflow,
        is_destructive_text,
        is_transient_error,
    )
except ImportError:
    from .agent_supervisor_base import (
        is_context_overflow,
        is_destructive_text,
        is_transient_error,
    )

from .const import (
    CONF_AUTO_HEAL_ERRORS,
    CONF_AUTO_REPLY_ENABLED,
    CONF_HERMES_MANAGED_AUTO_REPLY,
    CONF_IDLE_AUTO_REPLY_MINUTES,
    CONF_OMNIROUTE_MODEL,
    DEFAULT_OMNIROUTE_MODEL,
    DOMAIN,
)
from .supervisor_paseo import async_dispatch_paseo_task

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData
    from .supervisor import AgyFleetSupervisorCoordinator

_LOGGER = logging.getLogger(__name__)


async def supervise_paseo_node(
    sup: AgyFleetSupervisorCoordinator,
    item: dict[str, Any],
    cfg: dict[str, Any],
    dry_run: bool,
) -> list[dict[str, Any]]:
    """Supervise one Paseo node: idle auto-reply and transient error auto-heal."""
    out: list[dict[str, Any]] = []
    eid, sid = item["entry_id"], item.get("session_id")
    is_online = bool(item.get("online", True))
    is_busy = bool(item.get("busy", False))
    is_sleeping = bool(item.get("sleeping", False))
    if not is_online or is_sleeping:
        return out
    if (
        not is_busy
        and item.get("waiting_for_user")
        and float(item.get("idle_minutes") or 0.0)
        >= float(cfg.get(CONF_IDLE_AUTO_REPLY_MINUTES, 30))
    ):
        out.append(
            await handle_waiting_user(
                sup,
                eid,
                "paseo",
                str(item.get("pending_question") or ""),
                sid,
                cfg,
                dry_run,
                paseo=item,
            )
        )
    err_text = str(item.get("error_text") or "").strip()
    err_key = f"paseo:{eid}"
    if (
        cfg.get(CONF_AUTO_HEAL_ERRORS, True)
        and err_text
        and not is_busy
        and err_text != sup._last_healed_errors.get(err_key)
        and (is_context_overflow(err_text) or is_transient_error(err_text))
    ):
        key = f"paseo:{eid}:{sid or 'default'}"
        if sup.retry_tracker.can_retry(key):
            heal: dict[str, Any] = {
                "entry_id": eid,
                "runtime": "paseo",
                "kind": "auto_heal_transient",
                "dry_run": dry_run,
            }
            if not dry_run:
                res = await async_dispatch_paseo_task(
                    sup.hass,
                    item,
                    "Please continue after transient error.",
                    session_id=sid,
                )
                if isinstance(res, dict) and res.get("ok") is False:
                    heal["error"] = str(res.get("error") or "paseo_dispatch_failed")
                else:
                    sup.retry_tracker.record(key)
                    sup._last_healed_errors[err_key] = err_text
                    sup.hass.bus.async_fire(f"{DOMAIN}_supervisor_healed", heal)
            out.append(heal)
    return out


async def handle_waiting_user(
    sup: AgyFleetSupervisorCoordinator,
    eid: str,
    runtime: str,
    question: str,
    sid: str | None,
    cfg: dict[str, Any],
    dry_run: bool,
    *,
    rt: AgyHeadlessRuntimeData | None = None,
    paseo: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Handle an idle agent waiting for user input with safety and dispatch checks."""
    if is_destructive_text(question):
        payload = {
            "entry_id": eid,
            "runtime": runtime,
            "session_id": sid,
            "question": question[:300],
        }
        if not dry_run:
            sup.hass.bus.async_fire(f"{DOMAIN}_approval_required", payload)
        return {**payload, "kind": "approval_required", "dry_run": dry_run}
    if cfg.get(CONF_HERMES_MANAGED_AUTO_REPLY, False):
        payload = {
            "entry_id": eid,
            "runtime": runtime,
            "session_id": sid,
            "question": question[:300],
            "delegated_to": "hermes",
        }
        if not dry_run:
            sup.hass.bus.async_fire(f"{DOMAIN}_approval_required", payload)
        return {**payload, "kind": "delegated_to_hermes", "dry_run": dry_run}
    if not cfg.get(CONF_AUTO_REPLY_ENABLED, True):
        return {
            "entry_id": eid,
            "runtime": runtime,
            "kind": "auto_reply_disabled",
            "dry_run": dry_run,
        }
    if dry_run:
        return {
            "entry_id": eid,
            "runtime": runtime,
            "kind": "auto_reply",
            "dry_run": True,
        }
    reply = await sup._ask_omniroute(
        question, str(cfg.get(CONF_OMNIROUTE_MODEL) or DEFAULT_OMNIROUTE_MODEL)
    )
    if not reply:
        return {
            "entry_id": eid,
            "runtime": runtime,
            "kind": "auto_reply_skipped",
            "reason": "no_omniroute_reply",
        }
    if is_destructive_text(reply):
        payload = {
            "entry_id": eid,
            "runtime": runtime,
            "session_id": sid,
            "question": question[:300],
            "reason": "destructive_reply_blocked",
        }
        sup.hass.bus.async_fire(f"{DOMAIN}_approval_required", payload)
        return {**payload, "kind": "approval_required", "dry_run": False}
    dispatch_res: Any = None
    if runtime == "agy" and rt is not None:
        dispatch_res = await rt.client.async_run_prompt(reply, session_id=sid)
    elif runtime == "paseo" and paseo is not None:
        dispatch_res = await async_dispatch_paseo_task(
            sup.hass, paseo, reply, session_id=sid
        )
    if isinstance(dispatch_res, dict) and dispatch_res.get("ok") is False:
        _LOGGER.warning(
            "Supervisor auto-reply dispatch failed for %s (%s): %s",
            runtime,
            eid,
            dispatch_res.get("error"),
        )
        return {
            "entry_id": eid,
            "runtime": runtime,
            "kind": "auto_reply_skipped",
            "reason": str(dispatch_res.get("error") or "dispatch_failed"),
        }
    event_payload = {
        "entry_id": eid,
        "runtime": runtime,
        "session_id": sid,
        "reply": reply[:300],
    }
    sup.hass.bus.async_fire(f"{DOMAIN}_supervisor_replied", event_payload)
    return {**event_payload, "kind": "auto_reply", "dry_run": False}
