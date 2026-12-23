"""Tests for scoped task threads, proactive routines, zero-token pre-checks, and diagnostics."""

from __future__ import annotations

import asyncio
import importlib.util
import sys
import types
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"
ADDON_MOBILE = (
    Path(__file__).resolve().parent.parent.parent
    / "hassio-addons"
    / "antigravity-headless"
    / "rootfs"
    / "opt"
    / "antigravity-mobile"
)


def _load_addon_modules():
    if not ADDON_MOBILE.is_dir():
        return None, None
    if str(ADDON_MOBILE) not in sys.path:
        sys.path.insert(0, str(ADDON_MOBILE))
    import proactive_engine
    import runtime_store

    return runtime_store, proactive_engine


def test_addon_runtime_store_and_proactive_engine(tmp_path: Path) -> None:
    runtime_store, proactive_engine = _load_addon_modules()
    if runtime_store is None or proactive_engine is None:
        return

    store = runtime_store.RuntimeStore(tmp_path / "runtime.db")
    target_file = tmp_path / "watched.txt"
    target_file.write_text("v1", encoding="utf-8")

    dispatched: list[str] = []

    async def _runner(_tid: str, prompt: str, _parent: str | None) -> str:
        dispatched.append(prompt)
        return "Checked watched file"

    engine = proactive_engine.ProactiveEngine(store, runner=_runner)
    rtn = store.create_routine(
        name="Watch File",
        schedule_expr="60",
        prompt="Inspect change",
        precheck_type="file_changed",
        precheck_target=str(target_file),
        next_run_ts=100.0,
    )

    # First baseline tick records signature without waking agent (zero-token precheck)
    triggered_1 = asyncio.run(engine.run_due_routines(now=200.0))
    assert triggered_1 == 0
    assert dispatched == []

    # File unchanged -> still skipped
    triggered_2 = asyncio.run(engine.run_due_routines(now=300.0))
    assert triggered_2 == 0

    # File changed -> wakes agent
    target_file.write_text("v2-updated", encoding="utf-8")

    async def _run_and_drain() -> int:
        cnt = await engine.run_due_routines(now=400.0)
        await asyncio.sleep(0.05)
        return cnt

    triggered_3 = asyncio.run(_run_and_drain())
    assert triggered_3 == 1
    assert dispatched == ["Inspect change"]
    assert store.list_threads()[0]["status"] == "completed"

    chk = store.save_checkpoint("sess-1", "All checks green", ["deploy"])
    assert chk["open_items"] == ["deploy"]
    assert store.list_checkpoints("sess-1")[0]["summary"] == "All checks green"

    cat, summ, _rem = proactive_engine.classify_failure("HTTP 429 resource_exhausted")
    assert cat == "quota_exhausted"
    store.record_diagnosis(cat, summ, "Switch account")
    assert store.latest_diagnosis()["category"] == "quota_exhausted"
    assert store.scheduled_routines_count() == 1
    assert rtn["routine_id"]

    # Unified kv_store TTL & automatic retention cleanup
    import time as _time

    base_now = _time.time()
    store.kv_set("temp_key", {"ok": True}, ttl_seconds=10.0, now=base_now)
    assert store.kv_get("temp_key", now=base_now + 5.0) == {"ok": True}
    assert store.kv_get("temp_key", now=base_now + 20.0) is None
    store.kv_set("expired_key", {"x": 1}, ttl_seconds=5.0, now=base_now)
    pruned = store.cleanup(now=base_now + 40 * 86400.0)
    assert pruned["kv_expired"] >= 1
    assert pruned["checkpoints_pruned"] >= 1


def test_event_collapser_and_proactive_bus_events() -> None:
    _, proactive_engine = _load_addon_modules()
    if proactive_engine is not None:
        collapser = proactive_engine.EventCollapser(debounce_seconds=5.0)
        assert collapser.push("t1", "step 1", now=10.0) == "step 1"
        assert collapser.push("t1", "step 2", now=11.0) is None
        assert (
            collapser.push("t1", "step 3", force=True, now=12.0)
            == "step 1 | step 2 | step 3"
        )

    # Verify AgyHealthCoordinator emits deduplicated proactive events
    pkg = types.ModuleType("custom_components")
    sub = types.ModuleType("custom_components.agy_headless")
    sub.__path__ = [str(ROOT)]
    ha = types.ModuleType("homeassistant")
    ha_core = types.ModuleType("homeassistant.core")
    ha_exc = types.ModuleType("homeassistant.exceptions")
    ha_helpers = types.ModuleType("homeassistant.helpers")
    ha_ir = types.ModuleType("homeassistant.helpers.issue_registry")
    ha_storage = types.ModuleType("homeassistant.helpers.storage")
    ha_uc = types.ModuleType("homeassistant.helpers.update_coordinator")

    class _Base:
        def __init__(self, hass, logger, *, name: str, update_interval=None):
            self.hass = hass

        def __class_getitem__(cls, item):
            return cls

    ha_core.HomeAssistant = object
    ha_exc.HomeAssistantError = Exception
    ha_ir.IssueSeverity = types.SimpleNamespace(WARNING="warning")
    ha_ir.async_create_issue = lambda *a, **kw: None
    ha_ir.async_delete_issue = lambda *a, **kw: None
    ha_storage.Store = object
    ha_uc.DataUpdateCoordinator = _Base
    ha_uc.UpdateFailed = Exception

    keys = (
        "homeassistant",
        "homeassistant.core",
        "homeassistant.exceptions",
        "homeassistant.helpers",
        "homeassistant.helpers.issue_registry",
        "homeassistant.helpers.storage",
        "homeassistant.helpers.update_coordinator",
    )
    saved = {k: sys.modules.get(k) for k in keys}
    try:
        sys.modules["custom_components"] = pkg
        sys.modules["custom_components.agy_headless"] = sub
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
            "cache",
            "client",
            "coordinator_health",
            "coordinator",
        ):
            mod_path = ROOT / f"{mod_name}.py"
            if not mod_path.exists():
                continue
            spec = importlib.util.spec_from_file_location(
                f"custom_components.agy_headless.{mod_name}", mod_path
            )
            assert spec and spec.loader
            mod = importlib.util.module_from_spec(spec)
            sys.modules[f"custom_components.agy_headless.{mod_name}"] = mod
            spec.loader.exec_module(mod)
        coord_mod = sys.modules["custom_components.agy_headless.coordinator"]
    finally:
        for k, orig in saved.items():
            if orig is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = orig

    events: list[tuple[str, dict[str, Any]]] = []
    hass = types.SimpleNamespace(
        bus=types.SimpleNamespace(async_fire=lambda et, d: events.append((et, d)))
    )
    hc = coord_mod.AgyHealthCoordinator(hass, client=object())
    hc._emit_proactive_events(
        {"last_diagnosis": {"diag_id": "d1", "category": "timeout"}}
    )
    assert events == []  # baseline snapshot does not fire
    hc._emit_proactive_events(
        {"last_diagnosis": {"diag_id": "d2", "category": "quota_exhausted"}}
    )
    assert events == [
        (
            "agy_headless_failure_diagnosed",
            {"diag_id": "d2", "category": "quota_exhausted"},
        )
    ]
