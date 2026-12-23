"""Tests for bounded sensor attributes and non-blocking UpdateCacheStore."""

from __future__ import annotations

import json
from pathlib import Path
from unittest.mock import MagicMock

import pytest

from custom_components.agy_headless.faserf_update.cache import (
    RepoCacheEntry,
    UpdateCacheStore,
)
from custom_components.agy_headless.faserf_update.models import ReleaseInfo
from custom_components.agy_headless.sensor import AgyHeadlessSensor
from custom_components.agy_headless.sensor_descriptions import CONTEXT_SENSORS


def _desc(key: str):
    return next(d for d in CONTEXT_SENSORS if d.key == key)


def test_cost_and_token_attributes_stay_under_recorder_limit() -> None:
    huge_models = [
        {"model": f"model-{i}", "tokens": i * 1000, "nested": {"blob": "x" * 1000}}
        for i in range(40)
    ]
    huge_projects = [
        {"project": f"proj-{i}", "cost_usd": i * 0.5, "extra": ["y" * 400] * 3}
        for i in range(40)
    ]
    huge_accounts = {
        f"acct{i}@example.com": {"cost_usd": i, "history": ["z" * 400] * 3}
        for i in range(30)
    }
    huge_bucket = {
        "total_tokens": 123456,
        "input_tokens": 100000,
        "output_tokens": 23456,
        "total_cost_usd": 4.25,
        "daily": [{"d": i, "pad": "a" * 500} for i in range(30)],
    }
    coord = MagicMock()
    coord.data = {
        "cost_today_usd": 1.25,
        "cost_30d_usd": 20.5,
        "cost_session_quota_pct": 12.0,
        "today_tokens": 45678,
        "accounts_usage": huge_accounts,
        "usage_7d": huge_bucket,
        "usage_30d": huge_bucket,
        "top_models": huge_models,
        "top_projects": huge_projects,
        "subagent_stats": {"count": 5, "tokens": 900, "nested": {"pad": "b" * 5000}},
    }

    cost_attrs = AgyHeadlessSensor(
        coord, "entry1", {}, _desc("cost_today_usd")
    ).extra_state_attributes
    tok_attrs = AgyHeadlessSensor(
        coord, "entry1", {}, _desc("today_tokens")
    ).extra_state_attributes

    assert cost_attrs is not None
    assert tok_attrs is not None
    assert cost_attrs["accounts_usage_count"] == 30
    assert "accounts_usage" not in cost_attrs
    assert len(cost_attrs["top_models"]) == 5
    assert len(cost_attrs["top_projects"]) == 5
    assert "daily" not in cost_attrs["usage_30d"]
    assert "nested" not in tok_attrs["subagent_stats"]
    assert len(json.dumps(cost_attrs)) < 4096
    assert len(json.dumps(tok_attrs)) < 4096


@pytest.mark.asyncio
async def test_update_cache_store_defers_io_in_event_loop(tmp_path: Path) -> None:
    cache_file = tmp_path / "update-cache.json"
    cache_file.write_text(
        json.dumps(
            {
                "schema_version": 2,
                "repos": {
                    "FaserF/example": {
                        "etag": '"abc"',
                        "fetched_at": 100.0,
                        "releases": [{"tag_name": "v1.0.0", "name": "1.0.0"}],
                    }
                },
            }
        ),
        encoding="utf-8",
    )

    store = UpdateCacheStore(cache_file)
    assert store._loaded is False

    entry = await store.async_get("FaserF/example")
    assert entry.etag == '"abc"'
    assert len(entry.releases) == 1

    updated = RepoCacheEntry(
        etag='"def"',
        fetched_at=200.0,
        releases=[ReleaseInfo(tag_name="v1.1.0", name="1.1.0")],
    )
    await store.async_set("FaserF/example", updated)
    reloaded = UpdateCacheStore(cache_file)
    assert reloaded._loaded is False
    assert (await reloaded.async_get("FaserF/example")).etag == '"def"'

    await store.async_clear("FaserF/example")
    assert (await store.async_get("FaserF/example")).etag == ""
