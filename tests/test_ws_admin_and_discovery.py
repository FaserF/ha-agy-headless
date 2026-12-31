"""Tests for Fleet Admin WS commands, zeroconf auto-discovery, and remote headless install."""

from __future__ import annotations

import inspect
import types
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless import config_flow, update, ws_admin
from custom_components.agy_headless.const import (
    CONF_CLUSTER_ENABLED,
    CONF_STATUS_URL,
    DOMAIN,
)


class _FakeConn:
    def __init__(self) -> None:
        self.results: list[tuple[int, dict]] = []
        self.errors: list[tuple[int, str, str]] = []

    def send_result(self, msg_id: int, payload: dict) -> None:
        self.results.append((msg_id, payload))

    def send_error(self, msg_id: int, code: str, message: str) -> None:
        self.errors.append((msg_id, code, message))


@pytest.mark.asyncio
async def test_zeroconf_discovery_defaults_cluster_disabled() -> None:
    """mDNS discovery must propose cluster_enabled=False by default."""
    flow = config_flow.AgyHeadlessConfigFlow()
    flow.context = {}
    flow.async_set_unique_id = AsyncMock()
    flow._abort_if_unique_id_configured = MagicMock()

    info = types.SimpleNamespace(
        host="192.0.2.50",
        port=7681,
        properties={
            "node": "pixel",
            "remote_name": "Pixel Android",
            "runtime": "android17_debian",
        },
    )
    form = await flow.async_step_zeroconf(info)
    assert form["type"] == "form"
    assert form["step_id"] == "zeroconf_confirm"
    assert flow._zeroconf_data[CONF_CLUSTER_ENABLED] is False
    assert flow._zeroconf_data[CONF_STATUS_URL] == "http://192.0.2.50:7681/status"

    created = await flow.async_step_zeroconf_confirm({"name": "Pixel Android"})
    assert created["type"] == "create_entry"
    assert created["title"] == "Pixel Android"
    assert created["data"][CONF_CLUSTER_ENABLED] is False


@pytest.mark.asyncio
async def test_ws_admin_settings_rename_and_force_quota() -> None:
    """Admin WS handlers should fetch/patch settings, rename nodes, and trigger quota probes."""
    entry = types.SimpleNamespace(entry_id="n1", title="Old Name", data={}, options={})
    updated_entries: list[dict] = []

    def _update_entry(_entry: object, **kwargs: object) -> None:
        updated_entries.append(dict(kwargs))
        if "title" in kwargs:
            entry.title = str(kwargs["title"])
        if "options" in kwargs:
            entry.options = dict(kwargs["options"])  # type: ignore[arg-type]

    client = MagicMock()
    client.async_get_settings = AsyncMock(
        return_value={"remote_name": "Old Name", "settings": {"agy": {}}}
    )
    client.async_update_settings = AsyncMock(return_value={"ok": True})
    client.async_rename_node = AsyncMock(
        return_value={"ok": True, "remote_name": "Dell Worker"}
    )
    client.async_force_quota_probe = AsyncMock(
        return_value={"ok": True, "accounts": []}
    )

    health_coord = MagicMock()
    health_coord.async_request_refresh = AsyncMock()
    health_coord.async_refresh = AsyncMock()
    quota_coord = MagicMock()
    quota_coord.async_request_refresh = AsyncMock()
    quota_coord.async_force_refresh = AsyncMock()

    rt = types.SimpleNamespace(
        client=client,
        health_coordinator=health_coord,
        quota_coordinator=quota_coord,
    )
    hass = types.SimpleNamespace(
        data={DOMAIN: {"n1": rt}},
        config_entries=types.SimpleNamespace(
            async_get_entry=lambda eid: entry if eid == "n1" else None,
            async_update_entry=_update_entry,
        ),
    )

    conn = _FakeConn()
    await ws_admin.ws_node_settings_get.__wrapped__(
        hass, conn, {"id": 1, "entry_id": "n1"}
    )
    assert conn.results[-1][1]["ok"] is True
    assert conn.results[-1][1]["cluster_enabled"] is True

    await inspect.unwrap(ws_admin.ws_node_settings_set)(
        hass, conn, {"id": 2, "entry_id": "n1", "patch": {"cluster_enabled": False}}
    )
    assert entry.options[CONF_CLUSTER_ENABLED] is False
    client.async_update_settings.assert_not_awaited()

    await inspect.unwrap(ws_admin.ws_node_rename)(
        hass, conn, {"id": 3, "entry_id": "n1", "remote_name": "  Dell   Worker  "}
    )
    assert entry.title == "Dell Worker"
    client.async_rename_node.assert_awaited_once_with("Dell Worker")
    health_coord.async_request_refresh.assert_awaited_once()

    await inspect.unwrap(ws_admin.ws_node_force_quota)(
        hass, conn, {"id": 4, "entry_id": "n1"}
    )
    client.async_force_quota_probe.assert_awaited_once()
    quota_coord.async_force_refresh.assert_awaited_once()
    health_coord.async_refresh.assert_awaited_once()


@pytest.mark.asyncio
async def test_headless_update_entity_install_calls_client() -> None:
    """AgyHeadlessUpdateEntity.async_install should invoke remote headless updater and refresh."""
    coord = MagicMock()
    coord.data = {"version": "1.4.0"}
    coord.async_request_refresh = AsyncMock()
    client = MagicMock()
    client.async_update_headless = AsyncMock(
        return_value={"ok": True, "installed_version": "1.5.0"}
    )
    rt = types.SimpleNamespace(
        client=client,
        health_coordinator=coord,
        device_info={"identifiers": {(DOMAIN, "pixel")}},
        instance_type="remote",
    )
    ent = update.AgyHeadlessUpdateEntity(rt, "pixel")
    await ent.async_install("1.5.0", backup=False)
    client.async_update_headless.assert_awaited_once()
    assert ent.installed_version == "1.5.0" or ent._last_installed_version == "1.5.0"
    coord.async_request_refresh.assert_awaited_once()
