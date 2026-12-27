"""Fleet services for Antigravity Headless."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


async def async_register_fleet_services(hass: HomeAssistant) -> None:
    """Register fleet management services."""

    async def async_answer_session(call: ServiceCall) -> Any:
        """Handle answer_session service call."""
        session_id = call.data.get("session_id")
        entry_id = call.data.get("entry_id")
        text = call.data.get("text")
        option_indices = call.data.get("option_indices")
        approve = call.data.get("approve", False)
        mode = call.data.get("mode", "")
        model = call.data.get("model", "")

        if not session_id:
            return

        # Route to daemon POST api/sessions/{sid}/answer
        rt = hass.data.get(DOMAIN, {}).get(entry_id) if entry_id else None
        if rt and hasattr(rt, "client"):
            try:
                data = {}
                if text:
                    data["text"] = text
                if option_indices:
                    data["option_indices"] = option_indices
                if approve:
                    data["approve"] = approve
                if mode:
                    data["mode"] = mode
                if model:
                    data["model"] = model

                await rt.client.async_scrum_request(
                    "POST", f"api/sessions/{session_id}/answer", json=data
                )
            except Exception as e:  # 404/older daemon fallback
                _LOGGER.debug("Daemon answer failed, trying async_run_prompt fallback: %s", e)
                # Fallback: async_run_prompt
                try:
                    await rt.async_run_prompt(
                        session_id=session_id,
                        prompt_text=text or "",
                        option_indices=option_indices,
                        approve=approve,
                        mode=mode,
                        model=model,
                    )
                except Exception:
                    _LOGGER.warning("Fallback async_run_prompt also failed")

        # Notify tracker resolution if applicable
        from .const import DOMAIN as DOMAIN2

        tracker = hass.data.get(DOMAIN2, {}).get("_fleet_tracker")
        if tracker and session_id:
            tracker.resolve_session(session_id)

    async def async_stop_session(call: ServiceCall) -> Any:
        """Handle stop_session service call."""
        session_id = call.data.get("session_id")
        entry_id = call.data.get("entry_id")

        if not session_id:
            return

        rt = hass.data.get(DOMAIN, {}).get(entry_id) if entry_id else None
        if rt and hasattr(rt, "client"):
            try:
                await rt.client.async_scrum_request(
                    "POST", f"api/sessions/{session_id}/stop"
                )
            except Exception as e:
                _LOGGER.debug("Error stopping session: %s", e)

        # Notify tracker
        tracker = hass.data.get(DOMAIN).get("_fleet_tracker")
        if tracker and session_id:
            tracker.resolve_session(session_id)

    async def async_archive_session(call: ServiceCall) -> Any:
        """Handle archive_session service call."""
        session_id = call.data.get("session_id")
        entry_id = call.data.get("entry_id")
        action = call.data.get("action", "archive")  # "archive" or "unarchive"

        if not session_id:
            return

        rt = hass.data.get(DOMAIN, {}).get(entry_id) if entry_id else None
        if rt and hasattr(rt, "client"):
            try:
                await rt.client.async_scrum_request(
                    "POST", f"api/sessions/{session_id}/{action}"
                )
            except Exception as e:
                _LOGGER.debug("Error %s session: %s", action, e)

        # Notify tracker
        tracker = hass.data.get(DOMAIN).get("_fleet_tracker")
        if tracker and session_id:
            if action == "archive":
                tracker.mark_archived(session_id)
            else:
                tracker.unmark_archived(session_id)

    async def async_handoff_session(call: ServiceCall) -> Any:
        """Handle handoff_session service call."""
        session_id = call.data.get("session_id")
        entry_id = call.data.get("entry_id")
        action = call.data.get("action", "handoff")  # "pin", "unpin", "archive", "unarchive", "mute", "unmute", "cancel", "compact", "handoff", "delete", "rename"
        target = call.data.get("target")
        title = call.data.get("title")

        if not session_id:
            return

        rt = hass.data.get(DOMAIN, {}).get(entry_id) if entry_id else None
        if rt and hasattr(rt, "client"):
            try:
                data: dict[str, Any] = {}
                if target:
                    data["target"] = target
                if title:
                    data["title"] = title
                await rt.client.async_scrum_request(
                    "POST", f"api/sessions/{session_id}/{action}", json=data
                )
            except Exception as e:
                _LOGGER.debug("Error handing off session: %s", e)

        # Notify tracker
        tracker = hass.data.get(DOMAIN).get("_fleet_tracker")
        if tracker and session_id:
            tracker.handle_lifecycle_action(session_id, action, target, title)

    SCHEMA_ANSWER = vol.Schema(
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

    SCHEMA_STOP = vol.Schema(
        {
            vol.Optional("entry_id"): cv.string,
            vol.Required("session_id"): str,
        }
    )

    SCHEMA_ARCHIVE = vol.Schema(
        {
            vol.Optional("entry_id"): cv.string,
            vol.Required("session_id"): str,
            vol.Optional("action"): vol.In(["archive", "unarchive"]),
        }
    )

    SCHEMA_HANDOFF = vol.Schema(
        {
            vol.Optional("entry_id"): cv.string,
            vol.Required("session_id"): str,
            vol.Required("action"): vol.In(
                ["pin", "unpin", "archive", "unarchive", "mute", "unmute", "cancel", "compact", "handoff", "delete", "rename"]
            ),
            vol.Optional("target"): str,
            vol.Optional("title"): str,
        }
    )

    async def async_list_permissions(call: ServiceCall) -> dict[str, Any]:
        """List pending permission requests across targeted AGY Headless nodes."""
        entry_id = call.data.get("entry_id")
        entries = hass.data.get(DOMAIN, {})
        targets = (
            [(entry_id, entries[entry_id])]
            if entry_id and entry_id in entries
            else [(k, v) for k, v in entries.items() if not str(k).startswith("_")]
        )
        items: list[dict[str, Any]] = []
        for eid, rt in targets:
            if hasattr(rt, "client") and hasattr(rt.client, "async_list_permissions"):
                try:
                    perms = await rt.client.async_list_permissions()
                    for p in perms:
                        items.append({"entry_id": eid, **p} if isinstance(p, dict) else {"entry_id": eid, "raw": p})
                except Exception as err:  # noqa: BLE001
                    _LOGGER.debug("Failed listing permissions for %s: %s", eid, err)
        return {"permissions": items}

    async def async_respond_permission(call: ServiceCall) -> dict[str, Any]:
        """Respond to a pending permission request on the target AGY Headless node."""
        entry_id = call.data.get("entry_id")
        request_id = str(call.data["request_id"]).strip()
        decision = str(call.data["decision"]).strip().lower()
        answer = call.data.get("answer")
        entries = hass.data.get(DOMAIN, {})
        rt = entries.get(entry_id) if entry_id else next(
            (v for k, v in entries.items() if not str(k).startswith("_") and hasattr(v, "client")),
            None,
        )
        if rt is None or not hasattr(rt, "client"):
            return {"ok": False, "error": "no_instance"}
        return await rt.client.async_respond_permission(
            request_id=request_id, decision=decision, answer=str(answer) if answer is not None else None
        )

    hass.services.async_register(
        DOMAIN, "answer_session", async_answer_session, schema=SCHEMA_ANSWER
    )
    hass.services.async_register(
        DOMAIN, "stop_session", async_stop_session, schema=SCHEMA_STOP
    )
    hass.services.async_register(
        DOMAIN, "archive_session", async_archive_session, schema=SCHEMA_ARCHIVE
    )
    hass.services.async_register(
        DOMAIN, "handoff_session", async_handoff_session, schema=SCHEMA_HANDOFF
    )
    hass.services.async_register(
        DOMAIN,
        "list_permissions",
        async_list_permissions,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string}),
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        "respond_permission",
        async_respond_permission,
        schema=vol.Schema(
            {
                vol.Optional("entry_id"): cv.string,
                vol.Required("request_id"): cv.string,
                vol.Required("decision"): vol.In(["allow", "deny", "reply"]),
                vol.Optional("answer"): cv.string,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )

    _LOGGER.info("Fleet services registered: answer_session, stop_session, archive_session, handoff_session, list_permissions, respond_permission")
