"""Regression tests for AgyHeadlessUpdateEntity setup, parsing, and version resolution."""

from __future__ import annotations

import asyncio
import tempfile
import types
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock

import pytest

from tests.test_update_entity import _load_pkg_module


def test_headless_update_prefers_app_version_over_cli_version() -> None:
    """AgyHeadlessUpdateEntity must read app_version, not CLI version."""
    const_mod = _load_pkg_module("const", "const.py")
    update_mod = _load_pkg_module("update", "update.py")

    coord = MagicMock()
    coord.data = {
        "app_version": "1.4.0",
        "cli_version": "1.6.4",
        "version": "1.6.4",
    }
    runtime = types.SimpleNamespace(
        client=MagicMock(),
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "dell")}},
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        github_cache=None,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyHeadlessUpdateEntity(runtime, "dell")
    assert ent.installed_version == "1.4.0"


@pytest.mark.asyncio
async def test_headless_update_entity_only_for_non_addon() -> None:
    """Only remote/Docker instances register AgyHeadlessUpdateEntity."""
    const_mod = _load_pkg_module("const", "const.py")
    update_mod = _load_pkg_module("update", "update.py")

    def _make_runtime(inst_type: str) -> types.SimpleNamespace:
        coord = MagicMock()
        coord.data = {"version": "1.3.1", "cli_version": "1.6.1"}
        client = MagicMock()
        client.async_get_latest_headless_version = AsyncMock(return_value="1.3.4")
        return types.SimpleNamespace(
            client=client,
            health_coordinator=coord,
            quota_coordinator=MagicMock(),
            device_info={"identifiers": {("agy_headless", inst_type)}},
            instance_type=inst_type,
            github_cache=None,
            save_github_cache_cb=None,
            github_lock=asyncio.Lock(),
        )

    addon_added: list[object] = []
    addon_hass = types.SimpleNamespace(
        config=types.SimpleNamespace(
            path=lambda *p: str(Path(tempfile.gettempdir()).joinpath(*p))
        ),
        data={
            const_mod.DOMAIN: {"e_addon": _make_runtime(const_mod.INSTANCE_TYPE_ADDON)}
        },
    )
    addon_entry = types.SimpleNamespace(entry_id="e_addon")
    await update_mod.async_setup_entry(addon_hass, addon_entry, addon_added.extend)
    assert [type(e).__name__ for e in addon_added] == [
        "AgyCliUpdateEntity",
        "AgyOsUpdateEntity",
        "FaserFIntegrationSelfUpdateEntity",
    ]

    remote_added: list[object] = []
    remote_rt = _make_runtime(const_mod.INSTANCE_TYPE_REMOTE)
    remote_hass = types.SimpleNamespace(
        config=types.SimpleNamespace(
            path=lambda *p: str(Path(tempfile.gettempdir()).joinpath(*p))
        ),
        data={const_mod.DOMAIN: {"e_remote": remote_rt}},
    )
    remote_entry = types.SimpleNamespace(entry_id="e_remote")
    await update_mod.async_setup_entry(remote_hass, remote_entry, remote_added.extend)
    assert [type(e).__name__ for e in remote_added] == [
        "AgyCliUpdateEntity",
        "AgyHeadlessUpdateEntity",
        "AgyOsUpdateEntity",
        "FaserFIntegrationSelfUpdateEntity",
    ]

    headless_ent = remote_added[1]
    assert headless_ent.installed_version == "1.3.1"
    assert headless_ent.extra_state_attributes["image"] == const_mod.AGY_HEADLESS_IMAGE
    assert headless_ent.extra_state_attributes["managed_by_addon"] is False

    notes = await headless_ent.async_release_notes()
    assert headless_ent.latest_version == "1.3.4"
    assert "docker compose pull && docker compose up -d" in notes
    assert "1.3.4" in notes
    assert "1.3.1" in (headless_ent.release_summary or "") or "1.3.4" in (
        headless_ent.release_summary or ""
    )


@pytest.mark.asyncio
async def test_client_parse_latest_headless_version() -> None:
    """Client extracts version string from upstream config.yaml."""
    _load_pkg_module("const", "const.py")
    _load_pkg_module("exceptions", "exceptions.py")
    client_mod = _load_pkg_module("client", "client.py")

    class _FakeResp:
        status = 200

        async def text(self) -> str:
            return '---\nname: "Antigravity Headless"\nversion: "1.3.4"\n'

        async def __aenter__(self) -> _FakeResp:
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

    fake_session = types.SimpleNamespace(get=lambda *_a, **_k: _FakeResp())
    client = client_mod.AgyHeadlessClient(
        session=fake_session, instance_type="remote", status_url="http://example:7681"
    )
    assert (
        await client.async_get_latest_headless_version("https://example/config.yaml")
        == "1.3.4"
    )
