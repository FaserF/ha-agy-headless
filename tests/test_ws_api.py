"""Tests for ws_api snapshot merging, reset filtering, and active account quota."""

from __future__ import annotations

import importlib.util
import sys
import types
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_ws_api() -> Any:
    # Provide lightweight stubs for homeassistant/voluptuous if not installed in this venv.
    ha = sys.modules.setdefault("homeassistant", types.ModuleType("homeassistant"))
    ha_comp = sys.modules.setdefault(
        "homeassistant.components", types.ModuleType("homeassistant.components")
    )
    ws_mod = types.ModuleType("homeassistant.components.websocket_api")
    ws_mod.websocket_command = lambda _schema: lambda fn: fn  # type: ignore[attr-defined]
    ws_mod.require_admin = lambda fn: fn  # type: ignore[attr-defined]
    ws_mod.async_response = lambda fn: fn  # type: ignore[attr-defined]
    ws_mod.ActiveConnection = object  # type: ignore[attr-defined]
    sys.modules["homeassistant.components.websocket_api"] = ws_mod
    ha_comp.websocket_api = ws_mod  # type: ignore[attr-defined]
    ha.components = ha_comp  # type: ignore[attr-defined]

    core_mod = types.ModuleType("homeassistant.core")
    core_mod.Event = object  # type: ignore[attr-defined]
    core_mod.HomeAssistant = object  # type: ignore[attr-defined]
    core_mod.callback = lambda fn: fn  # type: ignore[attr-defined]
    sys.modules["homeassistant.core"] = core_mod

    if "voluptuous" not in sys.modules:
        vol_mod = types.ModuleType("voluptuous")
        vol_mod.Required = lambda k: k  # type: ignore[attr-defined]
        vol_mod.Optional = lambda k: k  # type: ignore[attr-defined]
        vol_mod.In = lambda vals: vals  # type: ignore[attr-defined]
        sys.modules["voluptuous"] = vol_mod

    pkg_name = "custom_components.agy_headless"
    if pkg_name not in sys.modules:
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

    spec = importlib.util.spec_from_file_location(
        f"{pkg_name}.ws_api", ROOT / "ws_api.py"
    )
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[f"{pkg_name}.ws_api"] = mod
    spec.loader.exec_module(mod)
    return mod


def test_ws_snapshot_freshest_merge_and_no_past_available_at() -> None:
    ws_api = _load_ws_api()
    assert ws_api._future_iso("2020-01-01T00:00:00Z", 1_700_000_000.0) is None
    assert (
        ws_api._future_iso("2099-01-01T00:00:00Z", 1_700_000_000.0)
        == "2099-01-01T00:00:00Z"
    )

    merged = ws_api._merge_account_sources(
        {"gemini_rem": 0.0, "quota_exhausted": True, "last_checked": 2000},
        {
            "gemini_rem": 93.5,
            "quota_exhausted": False,
            "last_checked": 1000,
            "subscription": "Pro",
        },
    )
    assert merged["gemini_rem"] == 0.0
    assert merged["quota_exhausted"] is True
    assert merged["subscription"] == "Pro"

    class _Pool:
        def export(self) -> dict[str, Any]:
            return {
                "juz@example.com": {
                    "email": "juz@example.com",
                    "gemini_rem": 0.0,
                    "gemini_weekly_rem": 0.0,
                    "quota_exhausted": True,
                    "tos_healthy": True,
                    "gemini_reset": "2020-01-01T00:00:00Z",
                    "gemini_weekly_reset": "2099-01-01T00:00:00Z",
                    "last_checked": 2000,
                },
                "ready@example.com": {
                    "email": "ready@example.com",
                    "gemini_rem": 0.85,
                    "gemini_weekly_rem": 0.9,
                    "quota_exhausted": False,
                    "tos_healthy": True,
                    "gemini_reset": "2020-01-01T00:00:00Z",
                    "gemini_weekly_reset": "2099-02-01T00:00:00Z",
                    "last_checked": 2000,
                },
            }

    class _Coord:
        def __init__(self, data: dict[str, Any]) -> None:
            self.data = data
            self.last_update_success = True

    class _Runtime:
        def __init__(self) -> None:
            self.instance_type = "remote"
            self.device_info = types.SimpleNamespace(name="Dell Worker")
            self.health_coordinator = _Coord(
                {"version": "1.5.32", "active_account": "juz@example.com"}
            )
            self.quota_coordinator = _Coord(
                {
                    "active_account": "juz@example.com",
                    "tos_status": "ok",
                    "account_quotas": {
                        "juz@example.com": {
                            "email": "juz@example.com",
                            "gemini_rem": 93.5,
                            "quota_exhausted": False,
                            "last_checked": 1000,
                        }
                    },
                }
            )

    class _Hass:
        data = {"agy_headless": {"_account_pool": _Pool(), "e1": _Runtime()}}

    captured: dict[str, Any] = {}

    class _Conn:
        def send_result(self, _msg_id: Any, payload: dict[str, Any]) -> None:
            captured.update(payload)

    ws_api.ws_snapshot(_Hass(), _Conn(), {"id": 1, "type": "agy_headless/snapshot"})
    inst = captured["instances"][0]
    assert inst["healthy_accounts"] == 1
    assert inst["total_accounts"] == 2
    assert inst["quota_exhausted"] is True
    assert inst["tos_status"] == "rate_limited"
    assert inst["active_account_quota"]["email"] == "juz@example.com"
    assert inst["active_account_quota"]["quota_pct"] == 0.0
    assert inst["active_account_quota"]["cooldown_until"] is None
    assert inst["active_account_quota"]["available_at"] == "2099-01-01T00:00:00Z"

    ready = next(a for a in inst["accounts"] if a["email"] == "ready@example.com")
    assert ready["status"] == "ok"
    assert ready["available_at"] is None
    assert ready["cooldown_until"] is None
