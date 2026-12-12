"""Tests for ToS-safe QuotaCache and interval clamping."""

from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _load_module(name: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / f"{name}.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_quota_cache_positive_ttl() -> None:
    cache_mod = _load_module("cache")
    cache = cache_mod.QuotaCache()
    cache.set_success("quota", {"gemini_rem": 88.0}, now=1000.0)

    assert cache.get_valid("quota", ttl_seconds=10800, now=5000.0) == {"gemini_rem": 88.0}
    assert cache.get_valid("quota", ttl_seconds=10800, now=12000.0) is None


def test_quota_cache_negative_backoff() -> None:
    cache_mod = _load_module("cache")
    cache = cache_mod.QuotaCache()
    cache.set_negative("quota", {"tos_status": "rate_limited"}, backoff_seconds=1800, now=1000.0)

    assert cache.get_valid("quota", ttl_seconds=10800, now=2000.0) == {"tos_status": "rate_limited"}
    assert cache.get_valid("quota", ttl_seconds=10800, now=2900.0) is None
