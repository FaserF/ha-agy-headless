"""Tests for GitHub 24h cache, constants, AGY-Context-Plugin normalization, and service guards."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"
sys.path.insert(0, str(ROOT.parent.parent))


def _load_mod(name: str, filename: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / filename)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_github_release_cache_24h_and_rate_limit() -> None:
    cache_mod = _load_mod("cache_test", "cache.py")
    cache = cache_mod.GitHubReleaseCache()
    assert cache.should_fetch(86400, now=100_000.0) is True

    cache.record_success(latest_version="1.6.0", release_notes="Notes", etag='"abc"', now=100_000.0)
    assert cache.should_fetch(86400, now=100_100.0) is False
    assert cache.should_fetch(86400, now=100_000.0 + 86400.0) is True
    assert cache.latest_version == "1.6.0"
    assert cache.release_notes == "Notes"
    assert cache.etag == '"abc"'

    cache.record_rate_limit(reset_ts=200_000.0, now=190_000.0)
    assert cache.should_fetch(86400, now=195_000.0) is False
    assert cache.should_fetch(86400, now=290_000.0) is True


def test_updated_constants() -> None:
    const = _load_mod("const_test", "const.py")
    assert const.AGY_CLI_RELEASE_URL == "https://antigravity.google/docs/changelog/?tab=cli"
    assert const.DEFAULT_ADDON_NAME == "Antigravity Home Assistant App"
    assert const.GITHUB_RELEASE_CACHE_SECONDS == 86400


def test_account_pool_auto_switch_unknown_vs_free_subscription() -> None:
    cache_mod = _load_mod("cache_switch_test", "cache.py")
    pool = cache_mod.AccountPoolCache(
        {
            "active@example.com": {"tos_healthy": True, "quota_exhausted": True},
            "free@example.com": {"tos_healthy": True, "quota_exhausted": False, "subscription": "free"},
            "backup@example.com": {"tos_healthy": True, "quota_exhausted": False},
        }
    )
    cand = pool.best_switch_candidate(exclude_emails={"active@example.com"}, paid_only=True)
    assert cand == "backup@example.com"
