"""Tests for agy_headless services, event constants, and client normalization."""

from __future__ import annotations

import importlib.util
import sys
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_client():
    pkg = types.ModuleType("custom_components")
    sub = types.ModuleType("custom_components.agy_headless")
    sub.__path__ = [str(ROOT)]
    ha = types.ModuleType("homeassistant")
    ha_exc = types.ModuleType("homeassistant.exceptions")

    class HomeAssistantError(Exception):
        pass

    ha_exc.HomeAssistantError = HomeAssistantError
    sys.modules.setdefault("homeassistant", ha)
    sys.modules.setdefault("homeassistant.exceptions", ha_exc)
    sys.modules["custom_components"] = pkg
    sys.modules["custom_components.agy_headless"] = sub
    for mod_name in ("const", "exceptions", "client"):
        full_name = f"custom_components.agy_headless.{mod_name}"
        if full_name in sys.modules:
            continue
        spec = importlib.util.spec_from_file_location(
            full_name, ROOT / f"{mod_name}.py"
        )
        assert spec and spec.loader
        mod = importlib.util.module_from_spec(spec)
        sys.modules[full_name] = mod
        spec.loader.exec_module(mod)
    return sys.modules["custom_components.agy_headless.client"]


def test_services_yaml_matches_constants() -> None:
    import yaml

    svc_yaml = yaml.safe_load((ROOT / "services.yaml").read_text(encoding="utf-8"))
    assert set(svc_yaml.keys()) == {
        "add_scrum_comment",
        "add_scrum_subtask",
        "agy_auth_rotate",
        "analyze_camera",
        "answer_session",
        "archive_session",
        "check_quota_reset",
        "checkpoint_context",
        "clean_auth_storage",
        "cleanup_ha_chats",
        "cleanup_sessions",
        "compact_session",
        "create_scrum_task",
        "dispatch_thread",
        "execute_ai_task",
        "export_accounts",
        "generate_home_briefing",
        "generate_image",
        "handoff_session",
        "handoff_to_paseo",
        "intake_sentinel_scrum_task",
        "list_permissions",
        "list_servers",
        "new_ha_chat",
        "recheck_tos",
        "recovery_action",
        "refresh_quota",
        "respond_permission",
        "restart_instance",
        "resume_task",
        "rotate_account",
        "route_task",
        "run_supervisor_tick",
        "schedule_routine",
        "set_account_alias",
        "stop_node",
        "stop_session",
        "suggest_automations",
        "sync_cluster",
        "sync_integrations",
        "sync_providers",
        "sync_scrum_github_projects",
        "wake_node",
    }


def test_client_normalize_quota_payload() -> None:
    client_mod = _load_client()
    norm = client_mod._normalize_quota_payload(
        {
            "email": "user@example.com",
            "gemini_rem": 0.02,
            "claude_rem": 0.85,
            "reason_code": "tos_violation",
        },
        fallback_provider="omniroute",
    )
    assert norm["active_account"] == "user@example.com"
    assert norm["gemini_rem"] == 2.0
    assert norm["claude_rem"] == 85.0
    assert norm["tos_healthy"] is False
    assert norm["quota_exhausted"] is True
    assert norm["backoff_state"] == "paused"
    assert norm["fallback_provider"] == "omniroute"


def test_intake_sentinel_schema_accepts_priority_and_autonomy_mode() -> None:
    import yaml

    svc_yaml = yaml.safe_load((ROOT / "services.yaml").read_text(encoding="utf-8"))
    fields = svc_yaml["intake_sentinel_scrum_task"]["fields"]
    assert "priority" in fields
    assert "autonomy_mode" in fields
    src = (ROOT / "services_scrum.py").read_text(encoding="utf-8")
    assert 'vol.Optional("priority")' in src
    assert 'vol.Optional("autonomy_mode")' in src


def test_client_normalize_timestamps_and_accounts() -> None:
    client_mod = _load_client()
    norm = client_mod._normalize_quota_payload(
        {
            "active_account": "a@example.com",
            "accounts": ["a@example.com", "b@example.com"],
            "gemini_reset": 1797149310.0,
            "gemini_weekly_reset": 1797600000000,
            "tos_status": "ok",
        },
        fallback_provider="omniroute",
    )
    assert norm["gemini_reset"] == "2026-12-13T08:08:30+00:00"
    assert norm["gemini_weekly_reset"].startswith("2026-12-18")
    assert norm["accounts_count"] == 2
    assert norm["tos_healthy"] is True


def test_client_no_supervisor_token_and_context_plugin_fields(monkeypatch) -> None:
    monkeypatch.setenv("SUPERVISOR_TOKEN", "should-never-be-sent")
    client_mod = _load_client()
    client = client_mod.AgyHeadlessClient(session=None, instance_type="addon")
    assert "Authorization" not in client._headers()

    norm = client_mod._normalize_quota_payload(
        {
            "active_account": "ctx@example.com",
            "context_plugin_available": True,
            "context_usage_pct": 42.5,
            "prompt_cache_hit_pct": 88.2,
            "efficiency_score": 94,
            "burn_rate_eta": "~26m",
            "cost_today_usd": 1.23,
        },
        fallback_provider="omniroute",
    )
    assert norm["context_plugin_available"] is True
    assert norm["context_usage_pct"] == 42.5
    assert norm["prompt_cache_hit_pct"] == 88.2
    assert norm["efficiency_score"] == 94
    assert norm["burn_rate_eta"] == "~26m"
    assert norm["cost_today_usd"] == 1.23
