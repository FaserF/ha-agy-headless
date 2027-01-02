"""Regression tests for autopilot Wave 4/5 backend audit fixes."""

from __future__ import annotations

from custom_components.agy_headless.cache import AccountPoolCache
from custom_components.agy_headless.cache_pool_scoring import (
    select_best_candidate_with_family,
)
from custom_components.agy_headless.client_quota import _normalize_quota_payload


def test_normalize_quota_payload_preserves_family_exhaustion_and_alias() -> None:
    raw = {
        "active_account": "a@example.com",
        "gemini_rem": 0.0,
        "gemini_exhausted": True,
        "claude_exhausted": False,
        "active_model_family": "claude",
        "active_model_override": "claude-sonnet-4-5",
        "account_quotas": {
            "a@example.com": {
                "alias": "Main",
                "gemini_rem": 0.0,
                "claude_rem": 80.0,
                "gemini_exhausted": True,
                "claude_exhausted": False,
                "active_model_family": "claude",
                "tier_source": "manual",
                "tier_updated_at": 1700000000,
                "tos_healthy": True,
            }
        },
    }
    norm = _normalize_quota_payload(raw, None)
    assert norm["gemini_exhausted"] is True
    assert norm["claude_exhausted"] is False
    assert norm["active_model_family"] == "claude"
    assert norm["active_model_override"] == "claude-sonnet-4-5"
    acct = norm["account_quotas"]["a@example.com"]
    assert acct["alias"] == "Main"
    assert acct["gemini_exhausted"] is True
    assert acct["tier_source"] == "manual"


def test_exhausted_gemini_with_claude_headroom_picks_claude_pass() -> None:
    accounts = {
        "a@example.com": {
            "tos_healthy": True,
            "quota_exhausted": True,
            "eligible": True,
            "gemini_rem": 40.0,
            "claude_rem": 90.0,
            "plan_tier": "pro",
        }
    }
    email, _reason, family = select_best_candidate_with_family(accounts)
    assert email == "a@example.com"
    assert family == "claude"


def test_family_reconcile_includes_weekly_and_keeps_active_ban() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "m1@example.com": {
                "family_group": "fam1",
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "gemini_rem": 0.0,
                "last_checked": 100.0,
            },
            "m2@example.com": {
                "family_group": "fam1",
                "tos_healthy": True,
                "tos_status": "ok",
                "gemini_weekly_rem": 50.0,
                "quota_exhausted": False,
                "last_checked": 200.0,
            },
        }
    )
    exported = pool.export()
    assert exported["m1@example.com"]["gemini_weekly_rem"] == 50.0
    assert exported["m1@example.com"]["tos_healthy"] is False
    assert exported["m2@example.com"]["tos_healthy"] is False
