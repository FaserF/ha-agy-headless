"""Regression tests for Wave 6 security, privacy, redaction, A2A, repairs, and rotate fixes."""

from __future__ import annotations

import inspect
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless import a2a_view, diagnostics, repairs, ws_node
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.services_ai import async_register_ai_services
from custom_components.agy_headless.ws_quota import ws_update_settings


def test_diagnostics_redaction_keys() -> None:
    assert "error" in diagnostics.ISSUE_KEYS_TO_REDACT
    for key in ("email", "active_account", "mac", "url", "base_url", "host", "authorization"):
        assert key in diagnostics.TO_REDACT


def test_ws_node_authorize_uses_constant_time_match() -> None:
    rt = SimpleNamespace(client=SimpleNamespace(api_token="secret-token"))
    hass = SimpleNamespace(data={DOMAIN: {"n1": rt, "_cluster_tokens": {"cluster-tok"}}})
    req_ok = SimpleNamespace(headers={"Authorization": "Bearer secret-token"})
    req_cluster = SimpleNamespace(headers={"Authorization": "Bearer cluster-tok"})
    req_bad = SimpleNamespace(headers={"Authorization": "Bearer wrong"})
    assert ws_node._authorize_request(hass, req_ok) is True
    assert ws_node._authorize_request(hass, req_cluster) is True
    assert ws_node._authorize_request(hass, req_bad) is False


@pytest.mark.asyncio
async def test_ws_node_state_and_backup_reject_invalid_json() -> None:
    rt = SimpleNamespace(client=SimpleNamespace(api_token="tok"))
    hass = SimpleNamespace(data={DOMAIN: {"n1": rt}})
    bad_req = SimpleNamespace(
        headers={"Authorization": "Bearer tok"},
        json=AsyncMock(side_effect=ValueError("bad json")),
    )
    res_state = await ws_node.AgyNodeStateView(hass).post(bad_req)
    assert res_state.status == 400
    res_backup = await ws_node.AgyNodeBackupView(hass).post(bad_req)
    assert res_backup.status == 400


@pytest.mark.asyncio
async def test_ws_update_settings_rejects_unknown_action() -> None:
    rt = SimpleNamespace(client=MagicMock())
    hass = SimpleNamespace(data={DOMAIN: {"n1": rt}})
    conn = MagicMock()
    conn.user = SimpleNamespace(is_admin=True)
    await inspect.unwrap(ws_update_settings)(
        hass, conn, {"id": 7, "entry_id": "n1", "action": "bogus"}
    )
    conn.send_error.assert_called_once_with(7, "invalid_action", "Unknown action: bogus")
    conn.send_result.assert_not_called()


def test_a2a_version_reads_manifest_and_cap_constant() -> None:
    ver = a2a_view._get_integration_version()
    assert ver and ver != "0.0.0"
    assert a2a_view._MAX_A2A_TASKS == 200


@pytest.mark.asyncio
async def test_repairs_aborts_when_runtime_missing() -> None:
    flow = repairs.AgyReauthRepairFlow("missing")
    flow.hass = SimpleNamespace(data={DOMAIN: {}})
    res = await flow.async_step_init(user_input=None)
    assert res["type"] == "abort"
    assert res["reason"] == "node_unavailable"


@pytest.mark.asyncio
async def test_rotate_account_picks_next_healthy_account() -> None:
    registered: dict[str, object] = {}

    class _FakeServices:
        def has_service(self, _d, name) -> bool:
            return name in registered

        def async_register(self, _d, name, handler, **_kw) -> None:
            registered[name] = handler

    hass = SimpleNamespace(services=_FakeServices(), data={DOMAIN: {}})
    client = MagicMock()
    client.async_switch_account = AsyncMock(return_value={"ok": True})
    pool = SimpleNamespace(
        accounts={
            "cur@example.com": {"tos_healthy": True, "quota_exhausted": False},
            "next@example.com": {"tos_healthy": True, "quota_exhausted": False},
        },
        claim_account=MagicMock(),
    )
    qc = SimpleNamespace(
        _account_pool=pool,
        data={"active_account": "cur@example.com"},
        async_force_refresh=AsyncMock(),
    )
    rt = SimpleNamespace(client=client, quota_coordinator=qc)
    await async_register_ai_services(hass, lambda _h, _eid=None: [("n1", rt)])
    handler = registered["rotate_account"]
    res = await handler(SimpleNamespace(data={}))
    assert res["ok"] is True
    assert res["target"] == "next@example.com"
    client.async_switch_account.assert_awaited_once_with("next@example.com", reason="service_rotate")
