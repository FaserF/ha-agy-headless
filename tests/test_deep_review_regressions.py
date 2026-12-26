"""Regression tests for unreachable error handling, diagnostics redaction, and reconfigure."""

from __future__ import annotations

from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.helpers import frame

from custom_components.agy_headless import client as client_mod
from custom_components.agy_headless import config_flow, diagnostics
from custom_components.agy_headless import coordinator as cm
from custom_components.agy_headless.const import (
    CONF_API_TOKEN,
    CONF_INSTANCE_TYPE,
    CONF_MCP_API_TOKEN,
    CONF_PASEO_API_KEY,
    CONF_STATUS_URL,
    DOMAIN,
    INSTANCE_TYPE_REMOTE,
)
from custom_components.agy_headless.exceptions import (
    AgyHeadlessError,
    CannotConnectError,
    InvalidAuthError,
    is_unreachable_error,
)


def test_is_unreachable_error_helper() -> None:
    assert is_unreachable_error(CannotConnectError("Connection failed for http://x"))
    assert is_unreachable_error(CannotConnectError("Request timed out"))
    assert is_unreachable_error(CannotConnectError("Host unreachable"))
    assert is_unreachable_error(CannotConnectError("Connection refused"))
    assert not is_unreachable_error(AgyHeadlessError("Malformed JSON payload"))


async def test_client_get_json_preserves_error_detail() -> None:
    session = MagicMock()
    session.get.side_effect = TimeoutError("peer did not respond")
    cli = client_mod.AgyHeadlessClient(
        session=session,
        instance_type=INSTANCE_TYPE_REMOTE,
        status_url="http://node.example:7681/status",
    )
    with pytest.raises(CannotConnectError) as exc_info:
        await cli._get_json("http://node.example:7681/status")
    msg = str(exc_info.value)
    assert "TimeoutError" in msg
    assert "peer did not respond" in msg
    assert "verify the node is online" in msg


async def test_quota_coordinator_raises_unreachable_for_connection_error(
    tmp_path: object, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(frame, "report_usage", lambda *_a, **_k: None)
    hass = NS(
        data={DOMAIN: {}},
        config=NS(config_dir=str(tmp_path)),
        bus=NS(async_fire=MagicMock()),
        config_entries=NS(async_get_entry=lambda _eid: None),
        async_add_executor_job=AsyncMock(),
        is_running=True,
        loop=NS(create_task=MagicMock()),
    )
    cli = NS(
        async_get_quota=AsyncMock(
            side_effect=CannotConnectError(
                "Connection failed for http://node.example:7681/status"
            )
        )
    )
    co = cm.AgyQuotaCoordinator(hass, "e1", cli, jitter_seconds=0)  # type: ignore[arg-type]
    co._store = NS(async_load=AsyncMock(return_value=None), async_save=AsyncMock())  # type: ignore[assignment]
    with pytest.raises(cm.UpdateFailedUnreachable) as exc_info:
        await co._async_update_data()
    assert "offline or sleeping" in str(exc_info.value)


async def test_diagnostics_redacts_health_and_new_secret_keys() -> None:
    rt = NS(
        health_coordinator=NS(data={"ok": True, "api_key": "secret-h", "token": "tok-h"}),
        quota_coordinator=NS(data={"oauth_json": "{}", "active_account": "a@example.com"}),
    )
    entry = NS(
        entry_id="e1",
        data={CONF_API_TOKEN: "a", CONF_MCP_API_TOKEN: "m"},
        options={CONF_PASEO_API_KEY: "p", "github_token": "g"},
    )
    hass = NS(data={DOMAIN: {"e1": rt}})
    result = await diagnostics.async_get_config_entry_diagnostics(hass, entry)  # type: ignore[arg-type]
    assert result["entry"]["data"][CONF_API_TOKEN] == "**REDACTED**"
    assert result["entry"]["data"][CONF_MCP_API_TOKEN] == "**REDACTED**"
    assert result["entry"]["options"][CONF_PASEO_API_KEY] == "**REDACTED**"
    assert result["entry"]["options"]["github_token"] == "**REDACTED**"
    assert result["health"]["api_key"] == "**REDACTED**"
    assert result["health"]["token"] == "**REDACTED**"
    assert result["health"]["ok"] is True
    assert result["quota"]["oauth_json"] == "**REDACTED**"


async def test_config_flow_reconfigure_validates_and_updates() -> None:
    flow = config_flow.AgyHeadlessConfigFlow()
    flow.hass = NS()  # type: ignore[assignment]
    entry = NS(
        entry_id="e1",
        data={
            CONF_INSTANCE_TYPE: INSTANCE_TYPE_REMOTE,
            CONF_STATUS_URL: "http://old.example:7681/status",
            CONF_API_TOKEN: "old",
        },
        options={},
    )
    flow._get_reconfigure_entry = lambda: entry  # type: ignore[method-assign]
    flow.async_show_form = lambda **kw: {"type": "form", **kw}  # type: ignore[method-assign]
    flow.async_update_reload_and_abort = lambda e, **kw: {  # type: ignore[method-assign]
        "type": "abort",
        "entry": e,
        **kw,
    }

    form = await flow.async_step_reconfigure(None)
    assert form["type"] == "form"
    assert form["step_id"] == "reconfigure"

    fake_cli = NS(async_get_health=AsyncMock(side_effect=InvalidAuthError("bad")))
    with (
        patch.object(config_flow, "async_get_clientsession", return_value=MagicMock()),
        patch.object(config_flow, "AgyHeadlessClient", return_value=fake_cli),
    ):
        err_form = await flow.async_step_reconfigure(
            {CONF_STATUS_URL: "http://new.example:7681/status", CONF_API_TOKEN: "bad"}
        )
        assert err_form["errors"]["base"] == "invalid_auth"

        fake_cli.async_get_health = AsyncMock(return_value={"running": True})
        ok = await flow.async_step_reconfigure(
            {
                CONF_INSTANCE_TYPE: INSTANCE_TYPE_REMOTE,
                CONF_STATUS_URL: "http://new.example:7681/status",
                CONF_API_TOKEN: "new",
            }
        )
        assert ok["type"] == "abort"
        assert ok["data_updates"][CONF_STATUS_URL] == "http://new.example:7681/status"
        assert ok["data_updates"][CONF_API_TOKEN] == "new"
