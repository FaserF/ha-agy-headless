"""Tests for Android 17+ AVF Debian node support, Reverse-WS, and guards."""

from __future__ import annotations

import importlib.util
import sys
import types
from pathlib import Path
from types import SimpleNamespace
from typing import Any

HASSIO_ADDONS_ROOT = Path(r"c:\Users\fabian\GitHub\hassio-addons")
ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_ws_node() -> Any:
    saved = {
        k: sys.modules.get(k)
        for k in (
            "homeassistant",
            "homeassistant.components",
            "homeassistant.components.http",
            "homeassistant.core",
        )
    }
    try:
        sys.modules.setdefault("homeassistant", types.ModuleType("homeassistant"))
        comp_mod = sys.modules.setdefault(
            "homeassistant.components", types.ModuleType("homeassistant.components")
        )
        orig_comp_http = getattr(comp_mod, "http", None)
        http_mod = types.ModuleType("homeassistant.components.http")
        http_mod.HomeAssistantView = object  # type: ignore[attr-defined]
        sys.modules["homeassistant.components.http"] = http_mod
        comp_mod.http = http_mod  # type: ignore[attr-defined]

        core_mod = types.ModuleType("homeassistant.core")
        core_mod.HomeAssistant = object  # type: ignore[attr-defined]
        sys.modules["homeassistant.core"] = core_mod

        pkg_name = "custom_components.agy_headless"
        if pkg_name not in sys.modules:
            pkg = types.ModuleType(pkg_name)
            pkg.__path__ = [str(ROOT)]  # type: ignore[attr-defined]
            sys.modules[pkg_name] = pkg

        spec = importlib.util.spec_from_file_location(
            f"{pkg_name}.ws_node", ROOT / "ws_node.py"
        )
        assert spec and spec.loader
        mod = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = mod
        spec.loader.exec_module(mod)
        return mod
    finally:
        for k, orig in saved.items():
            if orig is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = orig
        comp_mod = sys.modules.get("homeassistant.components")
        if comp_mod is not None:
            if orig_comp_http is None:
                if hasattr(comp_mod, "http"):
                    delattr(comp_mod, "http")
            else:
                comp_mod.http = orig_comp_http  # type: ignore[attr-defined]


def _load_module(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


def test_sleeping_idle_is_healthy_standby() -> None:
    ws_node = _load_ws_node()
    hass = SimpleNamespace(data={})
    rec = ws_node.record_node_state(
        hass,
        "pixel-10-pro",
        {
            "state": "sleeping_idle",
            "battery_pct": 19,
            "charging": False,
            "dirty_repos": 1,
        },
    )
    assert rec["state"] == "sleeping_idle"
    assert rec["healthy"] is True
    assert rec["battery_pct"] == 19
    assert ws_node._get_node_registry(hass)["pixel-10-pro"]["dirty_repos"] == 1


def test_task_queue_while_sleeping_idle() -> None:
    ws_node = _load_ws_node()
    hass = SimpleNamespace(data={})
    count = ws_node.queue_task_for_node(hass, "pixel-10-pro", {"prompt": "run pytest"})
    assert count == 1
    assert ws_node._get_task_queue(hass)["pixel-10-pro"][0]["prompt"] == "run pytest"


def test_heartbeat_mutex_release_all_locks(tmp_path: Path) -> None:
    mod_path = HASSIO_ADDONS_ROOT / ".shared" / "ha_addon_base" / "heartbeat_mutex.py"
    if not mod_path.is_file():
        return
    mod = _load_module("hb_mutex_test", mod_path)
    lock_dir = tmp_path / "locks"
    m1 = mod.HeartbeatMutex(lock_dir / "a.lock", owner="pixel")
    m2 = mod.HeartbeatMutex(lock_dir / "b.lock", owner="other")
    ok1, _ = m1.acquire(source="test")
    ok2, _ = m2.acquire(source="test")
    assert ok1 and ok2
    assert mod.release_all_locks(lock_dir, reason="sleeping_idle", owner="pixel") == 1
    assert not (lock_dir / "a.lock").exists()
    assert (lock_dir / "b.lock").exists()
    assert mod.release_all_locks(lock_dir, reason="sleeping_idle") == 1


def test_zero_docker_guard_detects_violations_and_passes_artifact() -> None:
    guard_path = (
        HASSIO_ADDONS_ROOT
        / "antigravity-headless"
        / "scripts"
        / "check_zero_docker_android.py"
    )
    if not guard_path.is_file():
        return
    guard = _load_module("zero_docker_guard_test", guard_path)
    assert guard.scan_text("apt-get install -y docker.io\n", "bad.sh")
    assert guard.scan_text("podman run alpine\n", "bad2.sh")
    assert not guard.scan_text(
        "# never use docker\necho ok\n__AGY_PAYLOAD_BELOW__\ndocker run", "ok.sh"
    )
    artifact = (
        HASSIO_ADDONS_ROOT / "antigravity-headless" / "dist" / "agy-headless-android.sh"
    )
    if artifact.is_file():
        assert guard.scan_path(artifact) == []


def test_watchdog_power_save_and_thermal_profile() -> None:
    from importlib.machinery import SourceFileLoader

    wd_path = (
        HASSIO_ADDONS_ROOT
        / "antigravity-headless"
        / "android"
        / "bin"
        / "agy-idle-watchdog"
    )
    if not wd_path.is_file():
        return
    loader = SourceFileLoader("agy_watchdog_test", str(wd_path))
    spec = importlib.util.spec_from_loader("agy_watchdog_test", loader)
    assert spec and spec.loader
    wd = importlib.util.module_from_spec(spec)
    sys.modules["agy_watchdog_test"] = wd
    spec.loader.exec_module(wd)
    assert wd._apply_power_profile(True, 32.0) == "normal"
    assert wd._apply_power_profile(False, 32.0) == "power_save"
    assert wd._apply_power_profile(True, 45.0) == "throttled"
