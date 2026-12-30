"""Shared pytest configuration and compatibility shims for Home Assistant tests."""

from __future__ import annotations

import importlib
import sys


def pytest_configure() -> None:
    """Provide HomeAssistantHTTP shim when running HA 2026.12+ with pytest-homeassistant-custom-component."""
    if "homeassistant.components.http" in sys.modules:
        http_mod = sys.modules["homeassistant.components.http"]
    else:
        try:
            http_mod = importlib.import_module("homeassistant.components.http")
        except ImportError:
            return
    if not hasattr(http_mod, "HomeAssistantHTTP"):

        class _HomeAssistantHTTPShim:
            async def async_bind(self) -> None:
                return None

        http_mod.HomeAssistantHTTP = _HomeAssistantHTTPShim  # type: ignore[attr-defined]

    try:
        bt_util = importlib.import_module("habluetooth.util")
    except ImportError:
        return
    if not hasattr(bt_util, "recover_adapter"):
        bt_util.recover_adapter = lambda *_a, **_kw: None  # type: ignore[attr-defined]
