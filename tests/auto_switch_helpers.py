"""Shared test helpers for auto-switch and family-sharing test suites."""

from __future__ import annotations

import importlib.util
import sys
import types
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_coordinator_modules():
    pkg = types.ModuleType("custom_components")
    sub = types.ModuleType("custom_components.agy_headless")
    sub.__path__ = [str(ROOT)]
    sys.modules["custom_components"] = pkg
    sys.modules["custom_components.agy_headless"] = sub

    ha = types.ModuleType("homeassistant")
    ha_core = types.ModuleType("homeassistant.core")
    ha_exc = types.ModuleType("homeassistant.exceptions")
    ha_helpers = types.ModuleType("homeassistant.helpers")
    ha_ir = types.ModuleType("homeassistant.helpers.issue_registry")
    ha_storage = types.ModuleType("homeassistant.helpers.storage")
    ha_uc = types.ModuleType("homeassistant.helpers.update_coordinator")

    class HomeAssistant:
        pass

    class HomeAssistantError(Exception):
        pass

    class Store:
        def __init__(self, hass, version, key):
            self._data = None

        async def async_load(self):
            return self._data

        async def async_save(self, data):
            self._data = data

    class DataUpdateCoordinator:
        def __init__(self, hass, logger, *, name: str, update_interval=None):
            self.hass = hass
            self.data: dict[str, Any] = {}

        def async_set_updated_data(self, data):
            self.data = data

        async def async_refresh(self):
            return None

        def __class_getitem__(cls, item):
            return cls

    class UpdateFailed(Exception):
        pass

    ha_core.HomeAssistant = HomeAssistant
    ha_exc.HomeAssistantError = HomeAssistantError
    ha_ir.IssueSeverity = types.SimpleNamespace(WARNING="warning")
    ha_ir.async_create_issue = lambda *a, **kw: None
    ha_ir.async_delete_issue = lambda *a, **kw: None
    ha_storage.Store = Store
    ha_uc.DataUpdateCoordinator = DataUpdateCoordinator
    ha_uc.UpdateFailed = UpdateFailed

    ha_keys = (
        "homeassistant",
        "homeassistant.core",
        "homeassistant.exceptions",
        "homeassistant.helpers",
        "homeassistant.helpers.issue_registry",
        "homeassistant.helpers.storage",
        "homeassistant.helpers.update_coordinator",
    )
    saved_ha = {k: sys.modules.get(k) for k in ha_keys}
    try:
        sys.modules["homeassistant"] = ha
        sys.modules["homeassistant.core"] = ha_core
        sys.modules["homeassistant.exceptions"] = ha_exc
        sys.modules["homeassistant.helpers"] = ha_helpers
        sys.modules["homeassistant.helpers.issue_registry"] = ha_ir
        sys.modules["homeassistant.helpers.storage"] = ha_storage
        sys.modules["homeassistant.helpers.update_coordinator"] = ha_uc

        for mod_name in (
            "const",
            "exceptions",
            "cache_release",
            "cache",
            "client_quota",
            "client_actions",
            "client",
            "coordinator_health",
            "coordinator_switch",
            "coordinator",
        ):
            spec = importlib.util.spec_from_file_location(
                f"custom_components.agy_headless.{mod_name}", ROOT / f"{mod_name}.py"
            )
            assert spec and spec.loader
            mod = importlib.util.module_from_spec(spec)
            sys.modules[f"custom_components.agy_headless.{mod_name}"] = mod
            spec.loader.exec_module(mod)
        return (
            sys.modules["custom_components.agy_headless.cache"],
            sys.modules["custom_components.agy_headless.coordinator"],
        )
    finally:
        for k, orig in saved_ha.items():
            if orig is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = orig


class _DummyBus:
    def __init__(self) -> None:
        self.events: list[tuple[str, dict[str, Any]]] = []

    def async_fire(self, event_type: str, data: dict[str, Any]) -> None:
        self.events.append((event_type, data))


class _DummyClient:
    def __init__(self, switch_result: dict[str, Any] | None = None) -> None:
        self.switch_calls: list[str | None] = []
        self._switch_result = switch_result

    async def async_switch_account(
        self, account: str | None = None, auto_resume: bool | None = None
    ) -> dict[str, Any]:
        self.switch_calls.append(account)
        if self._switch_result is not None:
            return dict(self._switch_result)
        return {"active_account": account}
