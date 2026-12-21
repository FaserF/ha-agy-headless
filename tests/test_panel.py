"""Tests for multi-entry reference-counted sidebar panel registration."""

from __future__ import annotations

import asyncio
import importlib.util
import sys
import types
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_panel_module(
    registered: dict[str, dict[str, Any]],
) -> tuple[Any, dict[str, Any]]:
    stub_keys = [
        "homeassistant",
        "homeassistant.components",
        "homeassistant.components.http",
        "homeassistant.components.frontend",
        "homeassistant.components.panel_custom",
        "homeassistant.core",
        "custom_components.agy_headless",
        "custom_components.agy_headless.const",
        "custom_components.agy_headless.frontend",
        "custom_components.agy_headless.frontend.panel",
    ]
    saved = {k: sys.modules.get(k) for k in stub_keys}

    ha = types.ModuleType("homeassistant")
    ha_comp = types.ModuleType("homeassistant.components")
    http_mod = types.ModuleType("homeassistant.components.http")
    http_mod.StaticPathConfig = lambda url, path, cache_headers=True: (  # type: ignore[attr-defined]
        url,
        path,
        cache_headers,
    )
    sys.modules["homeassistant"] = ha
    sys.modules["homeassistant.components"] = ha_comp
    sys.modules["homeassistant.components.http"] = http_mod
    ha_comp.http = http_mod  # type: ignore[attr-defined]

    frontend_mod = types.ModuleType("homeassistant.components.frontend")

    def _remove_panel(
        hass: Any, url_path: str, warn_if_unknown: bool = True
    ) -> None:
        del warn_if_unknown
        hass.data.get("frontend_panels", {}).pop(url_path, None)
        registered.pop(url_path, None)

    frontend_mod.async_remove_panel = _remove_panel  # type: ignore[attr-defined]
    sys.modules["homeassistant.components.frontend"] = frontend_mod
    ha_comp.frontend = frontend_mod  # type: ignore[attr-defined]

    panel_custom_mod = types.ModuleType("homeassistant.components.panel_custom")

    async def _register_panel(
        hass: Any,
        frontend_url_path: str,
        webcomponent_name: str,
        sidebar_title: str | None = None,
        sidebar_icon: str | None = None,
        module_url: str | None = None,
        embed_iframe: bool = False,
        require_admin: bool = False,
        config_panel_domain: str | None = None,
        handle_safe_area: bool = False,
        show_in_sidebar: bool = True,
    ) -> None:
        payload = {
            "url_path": frontend_url_path,
            "webcomponent_name": webcomponent_name,
            "sidebar_title": sidebar_title,
            "sidebar_icon": sidebar_icon,
            "module_url": module_url,
            "embed_iframe": embed_iframe,
            "require_admin": require_admin,
            "config_panel_domain": config_panel_domain,
            "handle_safe_area": handle_safe_area,
            "show_in_sidebar": show_in_sidebar,
        }
        hass.data.setdefault("frontend_panels", {})[frontend_url_path] = payload
        registered[frontend_url_path] = payload

    panel_custom_mod.async_register_panel = _register_panel  # type: ignore[attr-defined]
    sys.modules["homeassistant.components.panel_custom"] = panel_custom_mod
    ha_comp.panel_custom = panel_custom_mod  # type: ignore[attr-defined]
    ha.components = ha_comp  # type: ignore[attr-defined]

    core_mod = types.ModuleType("homeassistant.core")
    core_mod.HomeAssistant = object  # type: ignore[attr-defined]
    core_mod.CALLBACK_TYPE = Any  # type: ignore[attr-defined]
    core_mod.callback = lambda fn: fn  # type: ignore[attr-defined]
    sys.modules["homeassistant.core"] = core_mod

    pkg_name = "custom_components.agy_headless"
    pkg = types.ModuleType(pkg_name)
    pkg.__path__ = [str(ROOT)]  # type: ignore[attr-defined]
    sys.modules[pkg_name] = pkg

    const_spec = importlib.util.spec_from_file_location(
        f"{pkg_name}.const", ROOT / "const.py"
    )
    assert const_spec and const_spec.loader
    const_mod = importlib.util.module_from_spec(const_spec)
    sys.modules[f"{pkg_name}.const"] = const_mod
    const_spec.loader.exec_module(const_mod)

    fe_pkg_name = f"{pkg_name}.frontend"
    fe_pkg = types.ModuleType(fe_pkg_name)
    fe_pkg.__path__ = [str(ROOT / "frontend")]  # type: ignore[attr-defined]
    sys.modules[fe_pkg_name] = fe_pkg

    spec = importlib.util.spec_from_file_location(
        f"{fe_pkg_name}.panel", ROOT / "frontend" / "panel.py"
    )
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[f"{fe_pkg_name}.panel"] = mod
    spec.loader.exec_module(mod)
    return mod, saved


def _restore_modules(saved: dict[str, Any]) -> None:
    for key, mod in saved.items():
        if mod is None:
            sys.modules.pop(key, None)
        else:
            sys.modules[key] = mod


class _FakeHttp:
    def __init__(self) -> None:
        self.calls: int = 0

    async def async_register_static_paths(self, _paths: list[Any]) -> None:
        self.calls += 1


class _FakeHass:
    def __init__(self) -> None:
        self.data: dict[str, Any] = {}
        self.http = _FakeHttp()

    async def async_add_executor_job(self, fn: Any, *args: Any) -> Any:
        return fn(*args)


def test_panel_ref_counted_across_multiple_entries() -> None:
    registered: dict[str, dict[str, Any]] = {}
    panel_mod, saved = _load_panel_module(registered)
    try:
        hass = _FakeHass()

        async def _run() -> None:
            unsub1 = await panel_mod.async_setup_panel(hass, entry_id="entry-ha")
            unsub2 = await panel_mod.async_setup_panel(hass, entry_id="entry-oracle")
            unsub3 = await panel_mod.async_setup_panel(hass, entry_id="entry-dell")

            assert hass.http.calls == 1
            assert "agy-headless" in registered
            assert registered["agy-headless"]["show_in_sidebar"] is True
            assert registered["agy-headless"]["sidebar_title"] == "Antigravity"

            # Unloading 1 or 2 entries must keep the sidebar panel registered.
            unsub1()
            assert "agy-headless" in registered
            unsub2()
            assert "agy-headless" in registered

            # Unloading the last entry removes the panel.
            unsub3()
            assert "agy-headless" not in registered

            # Re-loading restores the panel cleanly.
            unsub4 = await panel_mod.async_setup_panel(hass, entry_id="entry-ha")
            assert "agy-headless" in registered
            unsub4()
            assert "agy-headless" not in registered

        asyncio.run(_run())
    finally:
        _restore_modules(saved)
