"""Autonomous Paseo handoff dispatch lifecycle helpers."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant

from .const import (
    CONF_PASEO_API_KEY,
    CONF_PASEO_ENABLED,
    CONF_PASEO_URL,
    DOMAIN,
)
from .supervisor_paseo import async_dispatch_paseo_task, list_paseo_candidates

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)

EVENT_HANDOFF_TRIGGERED = f"{DOMAIN}_handoff_triggered"


def select_paseo_candidate(
    hass: HomeAssistant, target_node: str
) -> dict[str, Any] | None:
    """Resolve the best Paseo candidate for a handoff target."""
    target = target_node.strip().lower()
    candidates = list_paseo_candidates(hass)
    if target:
        for cand in candidates:
            name = str(cand.get("name") or "").strip().lower()
            eid = str(cand.get("entry_id") or "").strip().lower()
            if target in {name, eid} or (name and target in name):
                return cand
    for cand in candidates:
        if cand.get("online") and not cand.get("sleeping"):
            return cand
    if candidates:
        return candidates[0]
    ce = getattr(hass, "config_entries", None)
    if ce is not None:
        for entry in ce.async_entries(DOMAIN):
            cfg = {**entry.data, **entry.options}
            p_url = str(cfg.get(CONF_PASEO_URL) or "").strip().rstrip("/")
            if cfg.get(CONF_PASEO_ENABLED, False) and p_url:
                return {
                    "entry_id": entry.entry_id,
                    "name": entry.title or target_node or "paseo",
                    "runtime": "paseo",
                    "online": True,
                    "sleeping": False,
                    "base_url": p_url,
                    "api_token": str(cfg.get(CONF_PASEO_API_KEY) or "").strip(),
                }
    return None


async def async_execute_handoff_to_paseo(
    hass: HomeAssistant,
    eid: str,
    rt: AgyHeadlessRuntimeData,
    *,
    reason: str,
    target_node: str,
    prompt_override: str = "",
    session_id: str | None = None,
    candidate: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Checkpoint context, dispatch to Paseo, and emit the handoff event."""
    h_data = (rt.health_coordinator.data or {}) if rt.health_coordinator else {}
    q_data = (rt.quota_coordinator.data or {}) if rt.quota_coordinator else {}
    active_account = q_data.get("active_account")
    active_sid = (
        session_id
        or str(
            h_data.get("active_session_id") or h_data.get("session_id") or ""
        ).strip()
        or None
    )

    checkpoint_result: dict[str, Any] | None = None
    checkpoint_fn = getattr(rt.client, "async_checkpoint_context", None)
    if callable(checkpoint_fn) and active_sid:
        try:
            raw_cp = await checkpoint_fn(
                session_id=active_sid,
                summary=f"Automatic Paseo handoff ({reason}) -> {target_node}",
            )
            if isinstance(raw_cp, dict):
                checkpoint_result = raw_cp
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning(
                "Pre-handoff checkpoint failed for %s (%s): %s",
                eid,
                active_sid,
                err,
            )

    handoff_prompt = prompt_override or (
        f"Resume task from Antigravity node '{eid}' "
        f"(reason={reason}, target={target_node}, "
        f"active_account={active_account or 'unknown'}"
        f"{f', session_id={active_sid}' if active_sid else ''})."
    )
    resolved = candidate if candidate is not None else select_paseo_candidate(hass, target_node)
    if resolved is not None:
        dispatch_result = await async_dispatch_paseo_task(
            hass,
            resolved,
            handoff_prompt,
            title=f"AGY Handoff ({reason})",
            session_id=active_sid,
        )
    else:
        dispatch_result = {"ok": False, "error": "no_paseo_candidate"}

    dispatched = bool(dispatch_result.get("ok"))
    payload: dict[str, Any] = {
        "entry_id": eid,
        "reason": reason,
        "target_node": target_node,
        "active_account": active_account,
        "session_id": active_sid,
        "dispatched": dispatched,
        "dispatch_result": dispatch_result,
        "checkpoint": checkpoint_result,
    }
    if resolved is not None:
        payload["candidate"] = str(resolved.get("name") or resolved.get("entry_id") or "")
    hass.bus.async_fire(EVENT_HANDOFF_TRIGGERED, payload)
    _LOGGER.info(
        "Handoff %s for entry %s -> %s (dispatched=%s, error=%s)",
        EVENT_HANDOFF_TRIGGERED,
        eid,
        target_node,
        dispatched,
        dispatch_result.get("error"),
    )
    return payload
