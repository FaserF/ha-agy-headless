"""Tests ensuring agy_headless entities and attributes avoid unknown/unavailable states."""

from __future__ import annotations

import importlib.machinery
import importlib.util
import logging
import sys
import types
from dataclasses import dataclass
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _install_ha_stubs() -> None:
    try:
        import homeassistant.components.sensor  # noqa: F401
        import homeassistant.core  # noqa: F401

        return
    except ImportError as exc:
        logging.getLogger(__name__).debug("Installing HA stubs: %s", exc)

    def _mod(name: str, is_pkg: bool = True) -> Any:
        m = sys.modules.get(name)
        if m is None:
            m = types.ModuleType(name)
            m.__spec__ = importlib.machinery.ModuleSpec(
                name, loader=None, is_package=is_pkg
            )
            if is_pkg:
                m.__path__ = []
            sys.modules[name] = m
        elif is_pkg and not hasattr(m, "__path__"):
            m.__path__ = []
        if getattr(m, "__spec__", None) is None:
            m.__spec__ = importlib.machinery.ModuleSpec(
                name, loader=None, is_package=is_pkg
            )
        if "." in name:
            parent_name, attr = name.rsplit(".", 1)
            parent = _mod(parent_name, is_pkg=True)
            setattr(parent, attr, m)
        return m

    ha = _mod("homeassistant")
    _mod("homeassistant.helpers")
    _mod("homeassistant.components")
    ha_exc = _mod("homeassistant.exceptions", is_pkg=False)

    class HomeAssistantError(Exception):
        pass

    ha_exc.HomeAssistantError = HomeAssistantError
    ha.exceptions = ha_exc

    ha_const = _mod("homeassistant.const", is_pkg=False)
    ha_const.CURRENCY_DOLLAR = "USD"
    ha_const.PERCENTAGE = "%"

    ha_core = _mod("homeassistant.core", is_pkg=False)
    ha_core.HomeAssistant = object

    ha_cfg = _mod("homeassistant.config_entries", is_pkg=False)
    ha_cfg.ConfigEntry = object

    @dataclass(frozen=True, kw_only=True)
    class _Desc:
        key: str
        translation_key: str | None = None
        name: str | None = None
        device_class: Any = None
        native_unit_of_measurement: str | None = None
        state_class: Any = None
        icon: str | None = None

    class _BaseEntity:
        def __init__(self, coordinator=None) -> None:
            self.coordinator = coordinator

        def async_write_ha_state(self) -> None:
            pass

    class _CoordinatorEntity(_BaseEntity):
        @classmethod
        def __class_getitem__(cls, _item: Any) -> type[_CoordinatorEntity]:
            return cls

        @property
        def available(self) -> bool:
            return bool(getattr(self.coordinator, "last_update_success", True))

    class _Subscriptable:
        @classmethod
        def __class_getitem__(cls, _item: Any) -> type[_Subscriptable]:
            return cls

    ha_uc = _mod("homeassistant.helpers.update_coordinator")
    ha_uc.CoordinatorEntity = _CoordinatorEntity
    ha_uc.DataUpdateCoordinator = _Subscriptable
    ha_uc.UpdateFailed = Exception

    ha_ep = _mod("homeassistant.helpers.entity_platform")
    ha_ep.AddEntitiesCallback = Any

    ha_ir = _mod("homeassistant.helpers.issue_registry")
    ha_ir.async_create_issue = lambda *a, **kw: None
    ha_ir.async_delete_issue = lambda *a, **kw: None
    ha_ir.IssueSeverity = types.SimpleNamespace(WARNING="warning")

    ha_store = _mod("homeassistant.helpers.storage")
    ha_store.Store = _Subscriptable

    ha_sensor = _mod("homeassistant.components.sensor")
    ha_sensor.SensorEntity = _BaseEntity
    ha_sensor.SensorEntityDescription = _Desc
    ha_sensor.SensorDeviceClass = types.SimpleNamespace(TIMESTAMP="timestamp")
    ha_sensor.SensorStateClass = types.SimpleNamespace(
        MEASUREMENT="measurement",
        TOTAL="total",
        TOTAL_INCREASING="total_increasing",
    )

    ha_bs = _mod("homeassistant.components.binary_sensor")
    ha_bs.BinarySensorEntity = _BaseEntity
    ha_bs.BinarySensorEntityDescription = _Desc
    ha_bs.BinarySensorDeviceClass = types.SimpleNamespace(PROBLEM="problem")

    ha_btn = _mod("homeassistant.components.button")
    ha_btn.ButtonEntity = _BaseEntity

    ha_sel = _mod("homeassistant.components.select")
    ha_sel.SelectEntity = _BaseEntity

    ha_upd = _mod("homeassistant.components.update")
    ha_upd.UpdateEntity = _BaseEntity
    ha_upd.UpdateEntityFeature = types.SimpleNamespace(
        INSTALL=1, RELEASE_NOTES=16, PROGRESS=4
    )


def _load_pkg_module(mod_name: str) -> Any:
    _install_ha_stubs()
    if "custom_components" not in sys.modules:
        pkg = types.ModuleType("custom_components")
        pkg.__path__ = [str(ROOT.parent)]
        sys.modules["custom_components"] = pkg
    if "custom_components.agy_headless" not in sys.modules:
        sub = types.ModuleType("custom_components.agy_headless")
        sub.__path__ = [str(ROOT)]
        sys.modules["custom_components.agy_headless"] = sub
    full = f"custom_components.agy_headless.{mod_name}"
    if full in sys.modules:
        return sys.modules[full]
    spec = importlib.util.spec_from_file_location(full, ROOT / f"{mod_name}.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[full] = mod
    spec.loader.exec_module(mod)
    return mod


def test_sensors_and_attributes_never_unknown_on_sparse_payload() -> None:
    """Verify SENSORS, CONTEXT_SENSORS, binary_sensor, button, select handle sparse data cleanly."""
    for name in (
        "const",
        "exceptions",
        "cache",
        "client",
        "coordinator",
        "sensor",
        "binary_sensor",
        "button",
        "select",
    ):
        mod = _load_pkg_module(name)
    sensor_mod = sys.modules["custom_components.agy_headless.sensor"]
    bs_mod = sys.modules["custom_components.agy_headless.binary_sensor"]
    btn_mod = sys.modules["custom_components.agy_headless.button"]
    sel_mod = sys.modules["custom_components.agy_headless.select"]
    _ = mod

    coord = types.SimpleNamespace(
        last_update_success=True,
        data={
            "active_account": None,
            "accounts": [],
            "accounts_count": 0,
            "healthy_accounts": 0,
            "agents_running": None,
            "backoff_state": None,
            "last_probe": None,
            "context_plugin_available": True,
            "context_usage_pct": None,
            "prompt_cache_hit_pct": None,
            "efficiency_score": None,
            "burn_rate_eta": None,
            "cost_today_usd": None,
        },
    )

    by_key = {
        desc.key: sensor_mod.AgyHeadlessSensor(coord, "e1", None, desc)
        for desc in (*sensor_mod.SENSORS, *sensor_mod.CONTEXT_SENSORS)
    }
    assert by_key["active_account"].native_value == "Not signed in"
    assert "subscription" not in by_key["active_account"].extra_state_attributes
    assert by_key["gemini_quota"].native_value == 0.0
    assert by_key["claude_quota"].native_value == 0.0
    assert by_key["agents_running"].native_value == 0
    assert by_key["healthy_accounts"].native_value == 0
    assert by_key["backoff_state"].native_value == "idle"
    assert by_key["last_probe"].native_value is not None
    assert by_key["context_usage"].native_value == 0.0
    assert by_key["prompt_cache_hit"].native_value == 0.0
    assert by_key["efficiency_score"].native_value == 0.0
    assert by_key["burn_rate_eta"].native_value == "Idle"
    assert by_key["cost_today_usd"].native_value == 0.0
    ctx_attrs = by_key["context_usage"].extra_state_attributes
    assert ctx_attrs["tokens_used"] == 0
    assert ctx_attrs["context_limit"] == 0
    assert ctx_attrs["active_conversations"] == 0
    assert by_key["cost_today_usd"].extra_state_attributes == {
        "cost_30d_usd": 0.0,
        "cost_session_quota_pct": 0.0,
        "accounts_usage_count": 0,
        "usage_7d": {},
        "usage_30d": {},
        "top_models": [],
        "top_projects": [],
    }

    # Unfinished tasks attributes contain no None values
    unfinished_desc = next(
        d for d in bs_mod.BINARY_SENSORS if d.key == "unfinished_tasks"
    )
    unfinished = bs_mod.AgyHeadlessBinarySensor(coord, "e1", None, unfinished_desc)
    assert unfinished.is_on is False
    assert all(
        v is not None for v in (unfinished.extra_state_attributes or {}).values()
    )

    # Single-account mode must NOT mark Switch Account button unavailable
    runtime = types.SimpleNamespace(
        quota_coordinator=coord,
        health_coordinator=coord,
        device_info=None,
        client=None,
    )
    sw_btn = btn_mod.AgySwitchAccountButton(runtime, "e1")
    assert sw_btn.available is True

    # Account select returns clean fallback when unauthenticated
    acct_sel = sel_mod.AgyAccountSelectEntity(runtime, "e1")
    assert acct_sel.options == ["Not signed in"]
    assert acct_sel.current_option == "Not signed in"


def test_quota_probe_parses_context_tui_and_agy_usage_groups() -> None:
    """Verify hassio-addon quota probe handles list-based groups from agy usage --json and context-tui."""
    probe_path = (
        Path(__file__).resolve().parent.parent.parent
        / "hassio-addons"
        / "antigravity-headless"
        / "rootfs"
        / "usr"
        / "local"
        / "bin"
        / "agy_quota_probe.py"
    )
    if not probe_path.is_file():
        return
    spec = importlib.util.spec_from_file_location("agy_quota_probe", probe_path)
    assert spec and spec.loader
    probe = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(probe)

    assert probe.parse_cli_version("agy 1.5.30 (abc)") == "1.5.30"
    buckets = probe.extract_quota_buckets(
        {
            "command": {
                "data": {
                    "groups": [
                        {
                            "name": "Gemini",
                            "buckets": [
                                {
                                    "window": "5h",
                                    "remaining_fraction": 0.88,
                                    "reset_time": "2026-12-14T18:00:00Z",
                                },
                                {
                                    "window": "7d",
                                    "remaining_fraction": 0.95,
                                    "reset_time": "2026-12-20T00:00:00Z",
                                },
                            ],
                        },
                        {
                            "name": "Claude / 3P",
                            "buckets": [
                                {
                                    "window": "5h",
                                    "remaining_fraction": 0.6,
                                    "reset_time": "2026-12-14T19:00:00Z",
                                }
                            ],
                        },
                    ]
                }
            }
        }
    )
    assert buckets["gemini_rem"] == 0.88
    assert buckets["claude_rem"] == 0.6
    assert buckets["gemini_reset"] is not None
    assert buckets["gemini_weekly_reset"] is not None
    assert buckets["claude_reset"] is not None

    ctx = probe.extract_context_metrics(
        {
            "conversationId": "c-1",
            "usedTokens": 12000,
            "contextLimit": 1000000,
            "usedPercent": 1.2,
            "efficiency": {"effHit": 0.75, "score": 91},
            "totalCost": {"today": {"usd": 0.42}, "last30Days": {"usd": 12.5}},
            "quotaCalibration": {"detectedPlan": "Pro", "weeklyBudgetUsd": 100.0},
        }
    )
    assert ctx["context_plugin_available"] is True
    assert ctx["context_usage_pct"] == 1.2
    assert ctx["prompt_cache_hit_pct"] == 75.0
    assert ctx["efficiency_score"] == 91.0
    assert ctx["cost_today_usd"] == 0.42
    assert ctx["cost_30d_usd"] == 12.5
    assert ctx["subscription"] == "Pro"


def test_empty_dict_and_update_entity_never_unknown_or_unavailable() -> None:
    """Verify TIMESTAMP sensors, UpdateEntity, and cached entities never report unknown/unavailable."""
    for name in (
        "const",
        "exceptions",
        "cache",
        "client",
        "coordinator",
        "sensor",
        "binary_sensor",
        "update",
    ):
        _load_pkg_module(name)
    sensor_mod = sys.modules["custom_components.agy_headless.sensor"]
    bs_mod = sys.modules["custom_components.agy_headless.binary_sensor"]
    upd_mod = sys.modules["custom_components.agy_headless.update"]

    empty_coord = types.SimpleNamespace(last_update_success=True, data={})
    for desc in (*sensor_mod.SENSORS, *sensor_mod.CONTEXT_SENSORS):
        ent = sensor_mod.AgyHeadlessSensor(empty_coord, "e1", None, desc)
        assert ent.native_value is not None, f"{desc.key} returned None on empty data"

    stale_coord = types.SimpleNamespace(
        last_update_success=False,
        data={
            "active_account": "a@example.com",
            "plan_tier": "pro_trial",
            "weekly_budget_usd": 35.0,
        },
    )
    active_desc = next(d for d in sensor_mod.SENSORS if d.key == "active_account")
    eta_desc = next(d for d in sensor_mod.CONTEXT_SENSORS if d.key == "burn_rate_eta")
    active_ent = sensor_mod.AgyHeadlessSensor(stale_coord, "e1", None, active_desc)
    eta_ent = sensor_mod.AgyHeadlessSensor(stale_coord, "e1", None, eta_desc)
    assert active_ent.available is True
    assert active_ent.extra_state_attributes["plan_tier"] == "pro_trial"
    assert active_ent.extra_state_attributes["weekly_budget_usd"] == 35.0
    assert eta_ent.extra_state_attributes["plan_tier"] == "pro_trial"

    unfinished_desc = next(
        d for d in bs_mod.BINARY_SENSORS if d.key == "unfinished_tasks"
    )
    assert (
        bs_mod.AgyHeadlessBinarySensor(
            stale_coord, "e1", None, unfinished_desc
        ).available
        is True
    )

    rt = types.SimpleNamespace(
        health_coordinator=empty_coord,
        device_info=None,
        instance_type="remote",
        github_cache=None,
        github_lock=None,
        client=None,
    )
    upd = upd_mod.AgyCliUpdateEntity(rt, "e1")
    assert upd.installed_version == "0.0.0"
    assert upd.latest_version == "0.0.0"
    assert upd.extra_state_attributes == {
        "managed_by_addon": False,
        "updatable_via_ha": True,
        "update_method": "remote_cli",
    }
