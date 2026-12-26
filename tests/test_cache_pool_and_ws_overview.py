"""Focused unit tests for cache_pool, auth actions, and ws_quota_overview."""

from __future__ import annotations

from unittest.mock import AsyncMock

import pytest

from custom_components.agy_headless.cache import (
    AccountPoolCache,
    GitHubReleaseCache,
    QuotaCache,
    plan_tier_rank,
)
from custom_components.agy_headless.cache_pool import AccountPoolCache as DirectPool
from custom_components.agy_headless.client_actions_auth import (
    AgyHeadlessAuthActionsMixin,
)


def test_cache_reexports_and_tier_ranking() -> None:
    assert AccountPoolCache is DirectPool
    assert GitHubReleaseCache is not None
    assert QuotaCache is not None
    assert plan_tier_rank("free", None) == 0
    assert plan_tier_rank("plus", None) == 1
    assert plan_tier_rank("pro trial", None) == 2
    assert plan_tier_rank("pro", None) == 3
    assert plan_tier_rank("ultra", None) == 4


def test_account_pool_best_candidate_and_prune() -> None:
    pool = AccountPoolCache()
    now = 10_000_000.0
    pool.merge_accounts(
        {
            "free@example.com": {
                "gemini_rem": 90.0,
                "quota_scale": "percent",
                "plan_tier": "free",
                "tos_healthy": True,
                "eligible": True,
                "last_checked": now,
            },
            "pro@example.com": {
                "gemini_rem": 45.0,
                "quota_scale": "percent",
                "plan_tier": "pro",
                "tos_healthy": True,
                "eligible": True,
                "last_checked": now,
            },
            "ultra@example.com": {
                "gemini_rem": 30.0,
                "quota_scale": "percent",
                "plan_tier": "ultra",
                "tos_healthy": True,
                "eligible": True,
                "last_checked": now,
            },
            "stale@example.com": {
                "gemini_rem": 80.0,
                "quota_scale": "percent",
                "plan_tier": "pro",
                "tos_healthy": True,
                "eligible": True,
                "last_checked": 10.0,
            },
        },
        now=now,
    )
    assert pool.best_switch_candidate(paid_only=True) == "stale@example.com"
    assert (
        pool.best_switch_candidate(paid_only=True, prefer_highest_tier=True)
        == "ultra@example.com"
    )
    assert (
        pool.best_switch_candidate(paid_only=True, prefer_lower_tier=True)
        == "stale@example.com"
    )
    assert (
        pool.best_switch_candidate(
            exclude_emails={"pro@example.com", "ultra@example.com", "stale@example.com"},
            paid_only=False,
        )
        == "free@example.com"
    )
    pruned = pool.prune_stale(max_age_seconds=3600.0, now=now)
    assert pruned == 1
    assert "stale@example.com" not in pool.export()
    assert pool.best_switch_candidate(paid_only=True) == "pro@example.com"


def test_account_pool_family_groups_and_next_ready() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "a@example.com": {
                "gemini_weekly_reset": "2027-01-01T00:00:00Z",
                "gemini_reset": "2026-12-26T10:00:00Z",
                "quota_exhausted": True,
                "tos_healthy": True,
                "last_checked": 100.0,
            },
            "b@example.com": {
                "gemini_weekly_reset": "2027-01-01T00:00:01Z",
                "gemini_reset": "2026-12-26T08:00:00Z",
                "quota_exhausted": True,
                "tos_healthy": True,
                "last_checked": 100.0,
            },
        },
        now=100.0,
    )
    assert pool.family_siblings("a@example.com") == {"b@example.com"}
    rst, em = pool.next_ready_account(now=1798200000.0)
    assert em == "b@example.com"
    assert rst == "2026-12-26T08:00:00Z"
    summary = pool.summary(now=1798200000.0)
    assert "accounts_summary" in summary
    assert "a@example.com" in summary["accounts_summary"]
    assert summary["next_available_account"] == "b@example.com"


@pytest.mark.asyncio
async def test_auth_actions_mixin_dispatches_expected_paths() -> None:
    class _Dummy(AgyHeadlessAuthActionsMixin):
        def __init__(self) -> None:
            self._post_action = AsyncMock(return_value={"ok": True})  # type: ignore[method-assign]
            self.async_scrum_request = AsyncMock(return_value={"ok": True})  # type: ignore[method-assign]

    d = _Dummy()
    await d.async_rotate_account(force=True, auto_resume=False)
    d._post_action.assert_awaited_with(
        "api/accounts/rotate", payload={"force": True, "auto_resume": False}, timeout=45
    )
    await d.async_set_account_alias("a@e.com", "primary")
    d._post_action.assert_awaited_with(
        "api/accounts/alias", payload={"query": "a@e.com", "alias": "primary"}, timeout=20
    )
    await d.async_clean_auth_storage(dry_run=True)
    d._post_action.assert_awaited_with(
        "api/accounts/clean", payload={"dry_run": True}, timeout=30
    )
    await d.async_export_accounts(queries=["a@e.com"])
    d._post_action.assert_awaited_with(
        "api/accounts/export", payload={"queries": ["a@e.com"]}, timeout=45
    )
    await d.async_compact_session("sess/1")
    d.async_scrum_request.assert_awaited_with(
        "POST", "api/sessions/sess%2F1/compact", payload={}, timeout=60
    )
    await d.async_prune_project_sessions("my proj", 5)
    d.async_scrum_request.assert_awaited_with(
        "DELETE", "api/sessions/project/my%20proj/prune?keep=5", timeout=20
    )
