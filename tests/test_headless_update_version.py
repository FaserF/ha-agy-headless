"""Regression tests for AgyHeadlessUpdateEntity version resolution."""

from __future__ import annotations

import asyncio
import types
from unittest.mock import MagicMock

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
