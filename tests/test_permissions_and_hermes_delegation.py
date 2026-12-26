"""Tests for dict-backed Paseo dispatch, permission APIs, and Hermes auto-reply delegation."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless.client import AgyHeadlessClient
from custom_components.agy_headless.const import (
    CONF_HERMES_MANAGED_AUTO_REPLY,
    DOMAIN,
)
from custom_components.agy_headless.supervisor import AgyFleetSupervisorCoordinator
from custom_components.agy_headless.supervisor_paseo import (
    async_dispatch_paseo_task,
    list_paseo_candidates,
)


def test_list_paseo_candidates_supports_dict_runtime() -> None:
    """ha-paseo stores hass.data['paseo'][entry_id] as a dict with coordinator/client."""
    entry = SimpleNamespace(
        entry_id="paseo_1",
        title="Oracle Paseo",
        data={"url": "http://paseo.local:6767", "api_key": "secret"},
        options={},
    )
    coord = SimpleNamespace(
        data={
            "online": True,
            "busy": True,
            "active_agents": 1,
            "waiting_for_user": True,
            "pending_question": "Allow write?",
            "active_session_id": "agent-42",
        },
        last_update_success=True,
    )
    client = MagicMock()
    hass = SimpleNamespace(
        config_entries=SimpleNamespace(async_entries=lambda domain: [entry] if domain == "paseo" else []),
        data={"paseo": {"paseo_1": {"client": client, "coordinator": coord}}},
    )
    items = list_paseo_candidates(hass)  # type: ignore[arg-type]
    assert len(items) == 1
    assert items[0]["online"] is True
    assert items[0]["busy"] is True
    assert items[0]["waiting_for_user"] is True
    assert items[0]["session_id"] == "agent-42"
    assert items[0]["pending_question"] == "Allow write?"


@pytest.mark.asyncio
async def test_dispatch_paseo_task_uses_dict_client_methods() -> None:
    """Dispatch calls async_send_agent_prompt when session_id exists and async_create_agent otherwise."""
    client = SimpleNamespace(
        async_send_agent_prompt=AsyncMock(return_value={"ok": True, "via": "send"}),
        async_create_agent=AsyncMock(return_value={"ok": True, "via": "create"}),
    )
    candidate = {"entry_id": "paseo_1", "runtime_obj": {"client": client}, "base_url": ""}
    hass = SimpleNamespace(services=None)

    res_send = await async_dispatch_paseo_task(hass, candidate, "continue", session_id="agent-7")  # type: ignore[arg-type]
    assert res_send["via"] == "send"
    client.async_send_agent_prompt.assert_awaited_once_with(agent_id="agent-7", prompt="continue")

    res_create = await async_dispatch_paseo_task(hass, candidate, "new job", title="Fix CI")  # type: ignore[arg-type]
    assert res_create["via"] == "create"
    client.async_create_agent.assert_awaited_once_with(title="Fix CI", initial_prompt="new job")


@pytest.mark.asyncio
async def test_hermes_managed_auto_reply_delegates_without_omniroute() -> None:
    """When hermes_managed_auto_reply=True, supervisor skips OmniRoute and fires approval_required."""
    bus = MagicMock()
    hass = MagicMock()
    hass.bus = bus
    hass.data = {DOMAIN: {}}
    hass.config_entries = SimpleNamespace(async_entries=lambda _d: [])
    sup = object.__new__(AgyFleetSupervisorCoordinator)
    sup.hass = hass
    sup._ask_omniroute = AsyncMock(return_value="should not run")  # type: ignore[method-assign]

    res = await sup._handle_waiting_user(
        "entry_1",
        "agy",
        "Should I run pytest?",
        "sess_1",
        {CONF_HERMES_MANAGED_AUTO_REPLY: True},
        False,
    )
    assert res["kind"] == "delegated_to_hermes"
    assert res["delegated_to"] == "hermes"
    sup._ask_omniroute.assert_not_awaited()
    bus.async_fire.assert_called_once()
    ev_name, payload = bus.async_fire.call_args.args
    assert ev_name == f"{DOMAIN}_approval_required"
    assert payload["delegated_to"] == "hermes"


@pytest.mark.asyncio
async def test_client_permission_methods() -> None:
    """AgyHeadlessClient lists and responds to permission requests."""
    client = AgyHeadlessClient(
        session=MagicMock(),
        instance_type="remote",
        status_url="http://node.local:7681/status",
    )
    client.async_scrum_request = AsyncMock(  # type: ignore[method-assign]
        side_effect=[
            {"permissions": [{"id": "req_1", "tool": "bash"}]},
            {"ok": True, "decision": "allow"},
        ]
    )
    perms = await client.async_list_permissions()
    assert perms == [{"id": "req_1", "tool": "bash"}]
    res = await client.async_respond_permission("req_1", "allow", answer="yes")
    assert res["ok"] is True
    assert client.async_scrum_request.await_args_list[0].args == ("GET", "api/permissions")
    assert client.async_scrum_request.await_args_list[1].args == ("POST", "api/permissions/req_1/respond")
    assert client.async_scrum_request.await_args_list[1].kwargs["payload"] == {
        "decision": "allow",
        "answer": "yes",
    }
