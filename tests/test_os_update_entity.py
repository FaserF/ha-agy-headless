"""Tests for unified AgyOsUpdateEntity and OS update WebSocket commands."""

from __future__ import annotations

import importlib.machinery
import inspect
import logging
import sys
import types
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest


def _ensure_ha_stubs() -> None:
    """Install minimal Home Assistant stubs when HA is not installed locally."""
    try:
        import homeassistant.components.update  # noqa: F401
        import homeassistant.components.websocket_api  # noqa: F401
        import homeassistant.exceptions  # noqa: F401

        return
    except ImportError as exc:
        logging.getLogger(__name__).debug("Installing HA stubs: %s", exc)

    def _mod(name: str, is_pkg: bool = True) -> types.ModuleType:
        m = sys.modules.get(name)
        if m is None:
            m = types.ModuleType(name)
            m.__spec__ = importlib.machinery.ModuleSpec(
                name, loader=None, is_package=is_pkg
            )
            if is_pkg:
                m.__path__ = []
            sys.modules[name] = m
        return m

    _mod("homeassistant")
    _mod("homeassistant.components")
    _mod("homeassistant.helpers")
    exc = _mod("homeassistant.exceptions", is_pkg=False)
    if not hasattr(exc, "HomeAssistantError"):

        class HomeAssistantError(Exception):
            pass

        exc.HomeAssistantError = HomeAssistantError  # type: ignore[attr-defined]

    upd = _mod("homeassistant.components.update")
    if not hasattr(upd, "UpdateEntity"):

        class UpdateEntity:
            _attr_in_progress: bool = False

            def async_write_ha_state(self) -> None:
                return None

        class UpdateEntityFeature:
            INSTALL = 1
            RELEASE_NOTES = 2
            PROGRESS = 4

        upd.UpdateEntity = UpdateEntity  # type: ignore[attr-defined]
        upd.UpdateEntityFeature = UpdateEntityFeature  # type: ignore[attr-defined]

    uc = _mod("homeassistant.helpers.update_coordinator")
    if not hasattr(uc, "CoordinatorEntity"):

        class CoordinatorEntity:
            def __init__(self, coordinator: object) -> None:
                self.coordinator = coordinator

            @classmethod
            def __class_getitem__(cls, _item: object) -> type[CoordinatorEntity]:
                return cls

        uc.CoordinatorEntity = CoordinatorEntity  # type: ignore[attr-defined]

    core = _mod("homeassistant.core", is_pkg=False)
    if not hasattr(core, "HomeAssistant"):
        core.HomeAssistant = object  # type: ignore[attr-defined]

    ws = _mod("homeassistant.components.websocket_api")
    if not hasattr(ws, "websocket_command"):
        ws.ActiveConnection = object  # type: ignore[attr-defined]
        ws.websocket_command = lambda _schema: lambda fn: fn  # type: ignore[attr-defined]
        ws.async_response = lambda fn: fn  # type: ignore[attr-defined]
        ws.async_register_command = lambda _hass, _cmd: None  # type: ignore[attr-defined]


_ensure_ha_stubs()

from homeassistant.exceptions import HomeAssistantError  # noqa: E402

from custom_components.agy_headless.update_os import UP_TO_DATE_LABEL, AgyOsUpdateEntity  # noqa: E402
from custom_components.agy_headless.ws_admin import (  # noqa: E402
    ws_os_updates_check,
    ws_os_updates_install,
    ws_os_updates_skip,
)


def _make_runtime(os_updates: dict | None = None) -> SimpleNamespace:
    coord = SimpleNamespace(
        data={"os_updates": os_updates} if os_updates is not None else {},
        last_update_success=True,
        async_add_listener=MagicMock(return_value=lambda: None),
        async_refresh=AsyncMock(),
        async_request_refresh=AsyncMock(),
    )
    client = SimpleNamespace(
        async_check_os_updates=AsyncMock(return_value={"ok": True, "pending_count": 2}),
        async_install_os_updates=AsyncMock(
            return_value={
                "ok": True,
                "pending_count": 0,
                "latest_version": UP_TO_DATE_LABEL,
                "updates": [],
                "sources": {},
                "last_install": {"at": 123.0, "ok": True, "upgraded": ["linux.pkg.apt:curl"]},
            }
        ),
    )
    return SimpleNamespace(
        health_coordinator=coord,
        quota_coordinator=coord,
        client=client,
        device_info={"identifiers": {("agy_headless", "entry1")}},
    )


def test_os_update_entity_up_to_date_and_pending() -> None:
    rt = _make_runtime(
        {
            "pending_count": 0,
            "fingerprint": "",
            "latest_version": UP_TO_DATE_LABEL,
            "updates": [],
            "sources": {},
        }
    )
    ent = AgyOsUpdateEntity(rt, "entry1")
    assert ent.unique_id == "entry1_os_system_update"
    assert ent.installed_version == "System (current)"
    assert ent.latest_version == "System (current)"
    assert ent.version_is_newer(ent.latest_version, ent.installed_version) is False
    assert ent.release_summary is None

    rt.health_coordinator.data = {
        "os_updates": {
            "os_name": "Debian GNU/Linux 13 (trixie)",
            "pending_count": 2,
            "fingerprint": "a1b2c3",
            "latest_version": "2 updates (a1b2c3)",
            "updates": [
                {
                    "source": "linux.pkg.apt",
                    "name": "curl",
                    "current": "8.11.0",
                    "latest": "8.11.1",
                },
                {
                    "source": "linux.lang.pip",
                    "name": "ruff",
                    "current": "0.11.0",
                    "latest": "0.11.2",
                },
            ],
            "sources": {"linux.pkg.apt": 1, "linux.lang.pip": 1},
            "changelog_md": "#### APT (1)\n| `curl` | `8.11.0` | `8.11.1` |",
        }
    }
    assert ent.installed_version == "1 outdated"
    assert ent.latest_version == "APT 1 · #a1b2c3"
    assert ent.version_is_newer(ent.latest_version, ent.installed_version) is True
    assert ent.release_summary == "1 actionable (APT 1) · 1 advisory (pip dev venv)"
    assert ent.extra_state_attributes["actionable_count"] == 1
    assert ent.extra_state_attributes["advisory_count"] == 1
    assert ent.extra_state_attributes["reboot_required"] is False
    assert ent.extra_state_attributes["confirm_required"] is False
    assert len(ent.extra_state_attributes["fingerprint"]) == 6


def test_os_update_entity_skip_hash_semantics() -> None:
    rt = _make_runtime(
        {
            "pending_count": 2,
            "fingerprint": "aaa111",
            "updates": [
                {"source": "linux.pkg.apt", "name": "curl", "current": "1.0", "latest": "1.1"},
                {"source": "linux.lang.npm", "name": "tsx", "current": "4.0", "latest": "4.1"},
            ],
        }
    )
    ent = AgyOsUpdateEntity(rt, "entry1")
    first_latest = ent.latest_version
    assert first_latest == "APT 1 · npm 1 · #aaa111"
    # Adding a new package changes fingerprint so HA re-triggers update
    rt.health_coordinator.data["os_updates"] = {
        "pending_count": 3,
        "fingerprint": "bbb222",
        "updates": [
            {"source": "linux.pkg.apt", "name": "curl", "current": "1.0", "latest": "1.1"},
            {"source": "linux.lang.npm", "name": "tsx", "current": "4.0", "latest": "4.1"},
            {"source": "linux.tool.cli", "name": "yq", "current": "4.40", "latest": "4.45"},
        ],
    }
    assert ent.latest_version != first_latest
    assert ent.latest_version.endswith("#bbb222")
    assert ent.version_is_newer(ent.latest_version, ent.installed_version) is True


@pytest.mark.asyncio
async def test_os_update_entity_release_notes_and_install() -> None:
    rt = _make_runtime(
        {
            "pending_count": 1,
            "fingerprint": "f00bar",
            "latest_version": "1 update (f00bar)",
            "updates": [
                {"source": "linux.pkg.apt", "name": "curl", "current": "1.0", "latest": "1.1"}
            ],
        }
    )
    ent = AgyOsUpdateEntity(rt, "entry1")
    notes = await ent.async_release_notes()
    assert notes is not None
    assert "curl" in notes and "1.1" in notes

    await ent.async_install(None, False)
    rt.client.async_install_os_updates.assert_awaited_once()
    rt.health_coordinator.async_refresh.assert_awaited_once()
    assert ent.latest_version == "System (current)"

    rt.client.async_install_os_updates = AsyncMock(
        return_value={"ok": False, "last_install": {"error": "apt failed"}}
    )
    with pytest.raises(HomeAssistantError, match="apt failed"):
        await ent.async_install(None, False)


@pytest.mark.asyncio
async def test_ws_os_updates_commands() -> None:
    rt = _make_runtime()
    hass = SimpleNamespace(
        data={"agy_headless": {"entry1": rt}},
        services=SimpleNamespace(async_call=AsyncMock()),
    )
    conn = SimpleNamespace(send_result=MagicMock(), send_error=MagicMock())

    await inspect.unwrap(ws_os_updates_check)(
        hass,
        conn,
        {"id": 1, "type": "agy_headless/os_updates_check", "entry_id": "entry1"},
    )
    rt.client.async_check_os_updates.assert_awaited_once()
    conn.send_result.assert_called_with(
        1,
        {
            "ok": True,
            "entry_id": "entry1",
            "os_updates": {"ok": True, "pending_count": 2},
        },
    )

    with patch(
        "custom_components.agy_headless.ws_admin._resolve_os_update_entity_id",
        return_value="update.node_system_packages",
    ):
        await inspect.unwrap(ws_os_updates_install)(
            hass,
            conn,
            {"id": 2, "type": "agy_headless/os_updates_install", "entry_id": "entry1"},
        )
        hass.services.async_call.assert_awaited_with(
            "update",
            "install",
            {"entity_id": "update.node_system_packages"},
            blocking=True,
        )
        await inspect.unwrap(ws_os_updates_skip)(
            hass,
            conn,
            {
                "id": 3,
                "type": "agy_headless/os_updates_skip",
                "entry_id": "entry1",
                "clear": False,
            },
        )
        hass.services.async_call.assert_awaited_with(
            "update",
            "skip",
            {"entity_id": "update.node_system_packages"},
            blocking=True,
        )
        await inspect.unwrap(ws_os_updates_skip)(
            hass,
            conn,
            {
                "id": 4,
                "type": "agy_headless/os_updates_skip",
                "entry_id": "entry1",
                "clear": True,
            },
        )
        hass.services.async_call.assert_awaited_with(
            "update",
            "clear_skipped",
            {"entity_id": "update.node_system_packages"},
            blocking=True,
        )
