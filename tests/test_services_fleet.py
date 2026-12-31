"""Regression tests for services_fleet.py and permission service deduplication."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless import services_ai, services_fleet
from custom_components.agy_headless.const import DOMAIN


def _fake_hass(data: dict) -> SimpleNamespace:
    handlers: dict[tuple[str, str], object] = {}
    svcs = SimpleNamespace(
        _handlers=handlers,
        has_service=lambda dom, srv: (dom, srv) in handlers,
        async_register=lambda dom, srv, fn, **_kw: handlers.__setitem__((dom, srv), fn),
    )
    bus = SimpleNamespace(events=[], async_fire=lambda ev, d=None: bus.events.append((ev, d)))
    return SimpleNamespace(data={DOMAIN: data}, services=svcs, bus=bus)


@pytest.mark.asyncio
async def test_fleet_services_routes_payload_and_fallback() -> None:
    client = SimpleNamespace(
        async_scrum_request=AsyncMock(return_value={"ok": True}),
        async_run_prompt=AsyncMock(return_value={"ok": True}),
        async_compact_session=AsyncMock(return_value={"ok": True}),
    )
    tracker = SimpleNamespace(mark_archived=MagicMock(), unmark_archived=MagicMock())
    hass = _fake_hass({"e1": SimpleNamespace(client=client), "_fleet_tracker": tracker})

    await services_fleet.async_register_fleet_services(hass)  # type: ignore[arg-type]
    assert (DOMAIN, "list_permissions") not in hass.services._handlers
    assert (DOMAIN, "respond_permission") not in hass.services._handlers

    # answer_session without entry_id falls back to first runtime and uses payload=
    await hass.services._handlers[(DOMAIN, "answer_session")](
        SimpleNamespace(data={"session_id": "s1", "text": "go", "approve": True})
    )
    client.async_scrum_request.assert_awaited_with(
        "POST", "api/sessions/s1/answer", payload={"text": "go", "approve": True}
    )

    # fallback to rt.client.async_run_prompt when answer endpoint fails
    client.async_scrum_request.side_effect = RuntimeError("404")
    await hass.services._handlers[(DOMAIN, "answer_session")](
        SimpleNamespace(data={"session_id": "s1", "text": "retry", "model": "m1"})
    )
    client.async_run_prompt.assert_awaited_once_with(
        prompt="retry", session_id="s1", model="m1"
    )
    client.async_scrum_request.side_effect = None

    # stop_session -> POST api/sessions/{id}/cancel
    await hass.services._handlers[(DOMAIN, "stop_session")](
        SimpleNamespace(data={"session_id": "s1", "entry_id": "e1"})
    )
    client.async_scrum_request.assert_awaited_with("POST", "api/sessions/s1/cancel")

    # archive_session -> PATCH api/sessions/{id} + tracker.mark_archived
    await hass.services._handlers[(DOMAIN, "archive_session")](
        SimpleNamespace(data={"session_id": "s1", "action": "archive"})
    )
    client.async_scrum_request.assert_awaited_with(
        "PATCH", "api/sessions/s1", payload={"archived": True}
    )
    tracker.mark_archived.assert_called_once_with("s1")

    # handoff_session lifecycle actions mirror routers/sessions.py
    await hass.services._handlers[(DOMAIN, "handoff_session")](
        SimpleNamespace(data={"session_id": "s1", "action": "pin"})
    )
    client.async_scrum_request.assert_awaited_with(
        "PATCH", "api/sessions/s1", payload={"pinned": True}
    )
    await hass.services._handlers[(DOMAIN, "handoff_session")](
        SimpleNamespace(data={"session_id": "s1", "action": "delete"})
    )
    client.async_scrum_request.assert_awaited_with("DELETE", "api/sessions/s1")
    await hass.services._handlers[(DOMAIN, "handoff_session")](
        SimpleNamespace(data={"session_id": "s1", "action": "handoff", "target": "paseo"})
    )
    client.async_scrum_request.assert_awaited_with(
        "POST", "api/sessions/s1/handoff", payload={"target": "paseo"}
    )
    await hass.services._handlers[(DOMAIN, "handoff_session")](
        SimpleNamespace(data={"session_id": "s1", "action": "compact"})
    )
    client.async_compact_session.assert_awaited_once_with("s1")

    # Permissions registered once via services_permissions.py
    await services_ai.async_register_ai_services(hass, lambda _h, _e=None: [])  # type: ignore[arg-type]
    assert (DOMAIN, "list_permissions") in hass.services._handlers
    assert (DOMAIN, "respond_permission") in hass.services._handlers
