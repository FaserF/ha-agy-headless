"""Tests for ToS-safe QuotaCache and interval clamping."""

from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_module(name: str):
    if name == "cache":
        from custom_components.agy_headless import cache as cache_mod

        return cache_mod
    spec = importlib.util.spec_from_file_location(name, ROOT / f"{name}.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_quota_cache_positive_ttl() -> None:
    cache_mod = _load_module("cache")
    cache = cache_mod.QuotaCache()
    cache.set_success("quota", {"gemini_rem": 88.0}, now=1000.0)

    assert cache.get_valid("quota", ttl_seconds=10800, now=5000.0) == {
        "gemini_rem": 88.0
    }
    assert cache.get_valid("quota", ttl_seconds=10800, now=12000.0) is None


def test_quota_cache_negative_backoff() -> None:
    cache_mod = _load_module("cache")
    cache = cache_mod.QuotaCache()
    cache.set_negative(
        "quota", {"tos_status": "rate_limited"}, backoff_seconds=1800, now=1000.0
    )

    assert cache.get_valid("quota", ttl_seconds=10800, now=2000.0) == {
        "tos_status": "rate_limited"
    }
    assert cache.get_valid("quota", ttl_seconds=10800, now=2900.0) is None


def test_account_pool_cache_dedup_and_tos_filter() -> None:
    cache_mod = _load_module("cache")
    pool = cache_mod.AccountPoolCache()
    pool.merge_accounts(
        {
            "banned@example.com": {
                "gemini_rem": 100.0,
                "tos_healthy": False,
                "eligible": False,
                "quota_exhausted": False,
            },
            "empty@example.com": {
                "gemini_rem": 0.0,
                "gemini_reset": "2026-12-13T20:00:00+00:00",
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": True,
                "subscription": "Google One AI Pro",
            },
            "free@example.com": {
                "gemini_rem": 100.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
                "subscription": "free-tier",
            },
            "healthy@example.com": {
                "gemini_rem": 80.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
                "subscription": "Google One AI Pro",
            },
        },
        now=1000.0,
    )
    assert (
        pool.get_fresh_account("healthy@example.com", ttl_seconds=10800, now=2000.0)
        is not None
    )
    assert (
        pool.get_fresh_account("healthy@example.com", ttl_seconds=10800, now=12000.0)
        is None
    )
    assert (
        pool.best_switch_candidate(exclude_emails={"empty@example.com"})
        == "healthy@example.com"
    )
    assert pool.next_ready_account(now=1000.0) == (
        "2026-12-13T20:00:00+00:00",
        "empty@example.com",
    )
    # Past reset timestamps must not be returned as next_ready_account
    assert pool.next_ready_account(now=2_000_000_000.0) == (None, None)
    summary = pool.summary()
    assert summary["healthy_accounts"] == 2
    assert summary["total_accounts"] == 4


def test_account_pool_fractional_quota_selection() -> None:
    cache_mod = _load_module("cache")
    pool = cache_mod.AccountPoolCache(
        {
            "low@example.com": {
                "gemini_rem": 0.04,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "ready@example.com": {
                "gemini_rem": 0.85,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    assert pool.best_switch_candidate() == "ready@example.com"


def test_account_pool_rejects_stale_overwrite_and_empty_probe() -> None:
    cache_mod = _load_module("cache")
    pool = cache_mod.AccountPoolCache()
    pool.merge_accounts(
        {
            "juz@example.com": {
                "gemini_rem": 0.0,
                "gemini_weekly_rem": 0.0,
                "quota_exhausted": True,
                "tos_healthy": True,
                "eligible": False,
                "last_checked": 2000.0,
            }
        }
    )
    # Older snapshot claiming 93.5% remaining must NOT overwrite fresher exhausted record.
    pool.merge_accounts(
        {
            "juz@example.com": {
                "gemini_rem": 93.5,
                "gemini_weekly_rem": 0.935,
                "quota_exhausted": False,
                "tos_healthy": True,
                "eligible": True,
                "subscription": "Antigravity",
                "last_checked": 1000.0,
            }
        }
    )
    entry = pool.export()["juz@example.com"]
    assert entry["gemini_rem"] == 0.0
    assert entry["quota_exhausted"] is True
    assert entry["eligible"] is False
    assert entry["last_checked"] == 2000.0
    # Missing metadata IS still backfilled.
    assert entry["subscription"] == "Antigravity"

    # Unknown/empty probe must NOT clear exhaustion or downgrade last_checked.
    pool.merge_accounts(
        {
            "juz@example.com": {
                "gemini_rem": None,
                "gemini_weekly_rem": None,
                "quota_exhausted": False,
                "tos_healthy": True,
                "last_checked": 3000.0,
            }
        }
    )
    entry2 = pool.export()["juz@example.com"]
    assert entry2["gemini_rem"] == 0.0
    assert entry2["quota_exhausted"] is True
    assert entry2["eligible"] is False
    assert entry2["last_checked"] == 2000.0
    summary = pool.summary()["accounts_summary"]["juz@example.com"]
    assert summary["last_checked"] == 2000.0
    assert summary["eligible"] is False
