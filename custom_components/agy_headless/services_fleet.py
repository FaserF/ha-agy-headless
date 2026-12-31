"""Fleet session services for Antigravity Headless."""

from __future__ import annotations

import logging
from typing import Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


def _resolve_runtime(hass: HomeAssistant, entry_id: str | None) -> Any | None:
    """Resolve explicit entry_id runtime or fall back to the first loaded instance."""
    domain_data = hass.data.get(DOMAIN) or {}
    if entry_id:
        rt = domain_data.get(entry_id)
        return rt if rt is not None and hasattr(rt, "client") else None
    for key, rt in domain_data.items():
        if not str(key).startswith("_") and hasattr(rt, "client"):
            return rt
    return None


async def async_register_fleet_services(hass: HomeAssistant) -> None:
    """Register fleet session management services."""

    async def async_answer_session(call: ServiceCall) -> None:
        """Handle answer_session service call."""
        session_id = str(call.data.get("session_id") or "").strip()
        if not session_id:
            return
        entry_id = str(call.data.get("entry_id") or "").strip() or None
        text = call.data.get("text")
        option_indices = call.data.get("option_indices")
        approve = bool(call.data.get("approve", False))
        mode = str(call.data.get("mode") or "")
        model = str(call.data.get("model") or "")

        rt = _resolve_runtime(hass, entry_id)
        if rt is not None:
            data: dict[str, Any] = {}
            if text:
                data["text"] = text
            if option_indices:
                data["option_indices"] = option_indices
            if "approve" in call.data:
                data["approve"] = approve
            if mode:
                data["mode"] = mode
            if model:
                data["model"] = model
            try:
                await rt.client.async_scrum_request(
                    "POST", f"api/sessions/{session_id}/answer", payload=data
                )
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug(
                    "Daemon answer failed, trying async_run_prompt fallback: %s", err
                )
                fallback_prompt = str(
                    text or ("Approved." if approve else "Rejected.")
                )
                try:
                    await rt.client.async_run_prompt(
                        prompt=fallback_prompt,
                        session_id=session_id,
                        model=model or None,
                    )
                except Exception as fb_err:  # noqa: BLE001
                    _LOGGER.warning("Fallback async_run_prompt also failed: %s", fb_err)

        hass.bus.async_fire(
            f"{DOMAIN}_session_resolved",
            {"session_id": session_id, "entry_id": entry_id or ""},
        )

    async def async_stop_session(call: ServiceCall) -> None:
        """Handle stop_session service call (cancels active session run)."""
        session_id = str(call.data.get("session_id") or "").strip()
        if not session_id:
            return
        entry_id = str(call.data.get("entry_id") or "").strip() or None
        rt = _resolve_runtime(hass, entry_id)
        if rt is not None:
            try:
                await rt.client.async_scrum_request(
                    "POST", f"api/sessions/{session_id}/cancel"
                )
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Error stopping session %s: %s", session_id, err)

    async def async_archive_session(call: ServiceCall) -> None:
        """Handle archive_session service call."""
        session_id = str(call.data.get("session_id") or "").strip()
        if not session_id:
            return
        entry_id = str(call.data.get("entry_id") or "").strip() or None
        action = str(call.data.get("action") or "archive")
        archived = action == "archive"
        rt = _resolve_runtime(hass, entry_id)
        if rt is not None:
            try:
                await rt.client.async_scrum_request(
                    "PATCH",
                    f"api/sessions/{session_id}",
                    payload={"archived": archived},
                )
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Error %s session %s: %s", action, session_id, err)

        tracker = (hass.data.get(DOMAIN) or {}).get("_fleet_tracker")
        if tracker is not None:
            if archived and hasattr(tracker, "mark_archived"):
                tracker.mark_archived(session_id)
            elif not archived and hasattr(tracker, "unmark_archived"):
                tracker.unmark_archived(session_id)

    async def async_handoff_session(call: ServiceCall) -> None:
        """Handle handoff_session lifecycle/handoff service call."""
        session_id = str(call.data.get("session_id") or "").strip()
        if not session_id:
            return
        entry_id = str(call.data.get("entry_id") or "").strip() or None
        action = str(call.data.get("action") or "handoff")
        target = str(call.data.get("target") or "paseo")
        title = str(call.data.get("title") or "")
        rt = _resolve_runtime(hass, entry_id)
        if rt is not None:
            try:
                if action in ("pin", "unpin"):
                    await rt.client.async_scrum_request(
                        "PATCH",
                        f"api/sessions/{session_id}",
                        payload={"pinned": action == "pin"},
                    )
                elif action in ("archive", "unarchive"):
                    await rt.client.async_scrum_request(
                        "PATCH",
                        f"api/sessions/{session_id}",
                        payload={"archived": action == "archive"},
                    )
                elif action in ("mute", "unmute"):
                    await rt.client.async_scrum_request(
                        "PATCH",
                        f"api/sessions/{session_id}",
                        payload={"muted": action == "mute"},
                    )
                elif action == "rename":
                    await rt.client.async_scrum_request(
                        "PATCH",
                        f"api/sessions/{session_id}",
                        payload={"title": title},
                    )
                elif action == "cancel":
                    await rt.client.async_scrum_request(
                        "POST", f"api/sessions/{session_id}/cancel"
                    )
                elif action == "compact":
                    await rt.client.async_compact_session(session_id)
                elif action == "handoff":
                    await rt.client.async_scrum_request(
                        "POST",
                        f"api/sessions/{session_id}/handoff",
                        payload={"target": target},
                    )
                elif action == "delete":
                    await rt.client.async_scrum_request(
                        "DELETE", f"api/sessions/{session_id}"
                    )
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug(
                    "Error executing %s on session %s: %s", action, session_id, err
                )

        tracker = (hass.data.get(DOMAIN) or {}).get("_fleet_tracker")
        if tracker is not None and action in ("archive", "unarchive"):
            if action == "archive" and hasattr(tracker, "mark_archived"):
                tracker.mark_archived(session_id)
            elif action == "unarchive" and hasattr(tracker, "unmark_archived"):
                tracker.unmark_archived(session_id)

    schema_answer = vol.Schema(
        {
            vol.Optional("entry_id"): cv.string,
            vol.Optional("source"): str,
            vol.Required("session_id"): str,
            vol.Optional("text"): str,
            vol.Optional("option_indices"): cv.ensure_list,
            vol.Optional("approve"): bool,
            vol.Optional("mode"): str,
            vol.Optional("model"): str,
        }
    )
    schema_stop = vol.Schema(
        {vol.Optional("entry_id"): cv.string, vol.Required("session_id"): str}
    )
    schema_archive = vol.Schema(
        {
            vol.Optional("entry_id"): cv.string,
            vol.Required("session_id"): str,
            vol.Optional("action"): vol.In(["archive", "unarchive"]),
        }
    )
    schema_handoff = vol.Schema(
        {
            vol.Optional("entry_id"): cv.string,
            vol.Required("session_id"): str,
            vol.Required("action"): vol.In(
                [
                    "pin",
                    "unpin",
                    "archive",
                    "unarchive",
                    "mute",
                    "unmute",
                    "cancel",
                    "compact",
                    "handoff",
                    "delete",
                    "rename",
                ]
            ),
            vol.Optional("target"): str,
            vol.Optional("title"): str,
        }
    )

    hass.services.async_register(
        DOMAIN, "answer_session", async_answer_session, schema=cast(Any, schema_answer)
    )
    hass.services.async_register(
        DOMAIN, "stop_session", async_stop_session, schema=cast(Any, schema_stop)
    )
    hass.services.async_register(
        DOMAIN,
        "archive_session",
        async_archive_session,
        schema=cast(Any, schema_archive),
    )
    hass.services.async_register(
        DOMAIN,
        "handoff_session",
        async_handoff_session,
        schema=cast(Any, schema_handoff),
    )
    _LOGGER.info(
        "Fleet services registered: answer_session, stop_session, archive_session, handoff_session"
    )
