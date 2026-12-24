"""Regression tests for CLI vs app_version separation and OptionsFlow automatic_reload."""

from __future__ import annotations

import asyncio
import importlib.util
import sys
import types
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock

import pytest

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from tests.test_update_entity import _load_pkg_module  # noqa: E402


@pytest.mark.asyncio
async def test_cli_update_entity_never_reports_app_version_as_cli_version() -> None:
    """When cli_version is missing and version equals app_version, report 0.0.0 instead of 1.5.0."""
    const_mod = _load_pkg_module("const", "const.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    update_mod = _load_pkg_module("update", "update.py")

    coord = MagicMock()
    coord.data = {"cli_version": None, "version": "1.5.0", "app_version": "1.5.0"}
    runtime = types.SimpleNamespace(
        client=MagicMock(),
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "ha")}},
        instance_type=const_mod.INSTANCE_TYPE_ADDON,
        github_cache=cache_mod.GitHubReleaseCache({"latest_version": "1.6.3"}),
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyCliUpdateEntity(runtime, "ha")
    assert ent.installed_version == "0.0.0"

    coord.data = {"cli_version": "1.6.3", "version": "1.6.3", "app_version": "1.5.0"}
    assert ent.installed_version == "1.6.3"


@pytest.mark.asyncio
async def test_client_async_get_health_exposes_separate_cli_and_app_version() -> None:
    """async_get_health must expose cli_version separately from app_version."""
    const_mod = _load_pkg_module("const", "const.py")
    _load_pkg_module("exceptions", "exceptions.py")
    client_mod = _load_pkg_module("client", "client.py")

    client = client_mod.AgyHeadlessClient(
        session=MagicMock(),
        instance_type=const_mod.INSTANCE_TYPE_ADDON,
        status_url="http://example:7681/status",
    )
    client._hassio_addon_info = AsyncMock(return_value={"state": "started"})
    client._get_json = AsyncMock(
        return_value={"running": True, "version": "1.5.0", "cli_version": "1.6.3"}
    )
    health = await client.async_get_health()
    assert health["cli_version"] == "1.6.3"
    assert health["version"] == "1.6.3"
    assert health["app_version"] == "1.5.0"

    client._get_json = AsyncMock(
        return_value={"running": True, "version": "1.5.0", "cli_version": None}
    )
    health_missing = await client.async_get_health()
    assert health_missing["cli_version"] is None
    assert health_missing["app_version"] == "1.5.0"


def test_options_flow_disables_automatic_reload() -> None:
    """AgyHeadlessOptionsFlow must disable automatic_reload because __init__.py registers an update listener."""
    opts_path = (
        ROOT_DIR / "custom_components" / "agy_headless" / "config_flow_options.py"
    )
    spec = importlib.util.spec_from_file_location("agy_opts_test_mod", opts_path)
    assert spec and spec.loader
    text = opts_path.read_text(encoding="utf-8")
    assert "automatic_reload = False" in text
