"""Unit tests for configurable Antigravity Gemini quota-reset watcher."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from custom_components.agy_headless.cache import AccountPoolCache
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.quota_reset_sync import SyncResetDetector
from custom_components.agy_headless.quota_reset_watcher import (
    API_CREDITS,
    EVENT_QUOTA_RESET_DETECTED,
    _is_recent_announcement,
    _should_skip_free_tier,
    apply_quota_reset_to_pool,
    async_check_and_apply_quota_reset,
    parse_agyresets_payload,
    parse_geminireset_payload,
)


def test_parse_agyresets_and_geminireset_payloads() -> None:
    agy = parse_agyresets_payload(
        {
            "data": [
                {
                    "id": "2136233307503525904",
                    "announced_at": "2026-12-24T22:51:24Z",
                    "trigger": "celebration",
                    "models": ["gemini"],
                    "plans": ["unspecified"],
                    "text": "Santa is resetting Gemini quota",
                    "source": {
                        "author": "_mohansolo",
                        "url": "https://x.com/_mohansolo/status/1",
                    },
                    "sources": [
                        {
                            "author": "antigravity",
                            "url": "https://x.com/antigravity/status/2",
                        }
                    ],
                }
            ]
        }
    )
    assert agy is not None
    assert agy["reset_id"] == "2136233307503525904"
    assert agy["provider"] == "agyresets.com"
    assert agy["source_author"] == "_mohansolo"
    assert agy["source_post_id"] == "2136233307503525904"
    assert agy["trigger"] == "celebration"
    assert agy["echo_sources"] == [
        {"author": "antigravity", "url": "https://x.com/antigravity/status/2"}
    ]
    assert agy["credits"] == API_CREDITS
    assert _should_skip_free_tier(agy["plans"]) is False
    assert _should_skip_free_tier(agy["plans"], include_free_opt=False) is True

    gem = parse_geminireset_payload(
        {
            "last_reset": {
                "id": "2026-12-05",
                "title": "5M weekly active users",
                "summary": "Reset for everyone",
                "posted_at": "2026-12-05T22:05:13Z",
                "trigger": "milestone",
                "models": ["Gemini"],
                "plans": "Everyone",
                "source": {
                    "id": "2129336314948681895",
                    "author": "_mohansolo",
                    "url": "https://x.com/_mohansolo/status/2",
                },
            }
        }
    )
    assert gem is not None
    assert gem["reset_id"] == "2026-12-05"
    assert gem["source_author"] == "_mohansolo"
    assert gem["source_post_id"] == "2129336314948681895"
    assert gem["credits"] == API_CREDITS
    assert _should_skip_free_tier(gem["plans"]) is False
    assert _should_skip_free_tier("Pro and Ultra only") is True


def test_apply_quota_reset_to_pool_respects_free_and_tos() -> None:
    pool = {
        "accounts": {
            "ultra@example.com": {
                "plan_tier": "ultra",
                "quota_exhausted": True,
                "tos_healthy": True,
            },
            "free@example.com": {
                "plan_tier": "free",
                "quota_exhausted": True,
                "tos_healthy": True,
            },
            "banned@example.com": {
                "plan_tier": "pro",
                "quota_exhausted": True,
                "tos_healthy": False,
            },
        }
    }
    cleared_all, skipped_none = apply_quota_reset_to_pool(pool, skip_free=False)
    assert sorted(cleared_all) == ["free@example.com", "ultra@example.com"]
    assert skipped_none == []
    assert pool["accounts"]["banned@example.com"]["quota_exhausted"] is True

    pool["accounts"]["free@example.com"]["quota_exhausted"] = True
    cleared_paid, skipped_free = apply_quota_reset_to_pool(pool, skip_free=True)
    assert cleared_paid == ["ultra@example.com"]
    assert skipped_free == ["free@example.com"]


def test_account_pool_cache_accounts_property_allows_reset_clearing() -> None:
    cache = AccountPoolCache(
        {
            "a@example.com": {"plan_tier": "pro", "quota_exhausted": True, "tos_healthy": True, "gemini_rem": 0.0},
            "ban@example.com": {"plan_tier": "pro", "quota_exhausted": True, "tos_healthy": False, "gemini_rem": 0.0},
        }
    )
    cleared, skipped = apply_quota_reset_to_pool({"accounts": cache.accounts}, skip_free=False)
    assert cleared == ["a@example.com"]
    assert skipped == []
    assert cache.export()["a@example.com"]["quota_exhausted"] is False
    assert cache.export()["a@example.com"]["gemini_rem"] == 100.0
    assert cache.export()["ban@example.com"]["quota_exhausted"] is True


def test_sync_reset_detector_fires_on_cluster_100_jump_and_respects_cooldown() -> None:
    det = SyncResetDetector(
        window_minutes=45,
        min_accounts=3,
        min_fraction=0.5,
        min_jump_pct=15.0,
        cooldown_seconds=4 * 3600,
    )
    prev_pool = {
        f"u{i}@example.com": {"gemini_rem": 40.0, "tos_healthy": True, "quota_exhausted": False}
        for i in range(6)
    }
    prev_pool["banned@example.com"] = {"gemini_rem": 0.0, "tos_healthy": False}

    # Only 2 jumped -> below threshold (max(3, ceil(6 * 0.5)) == 3)
    res_low = det.observe(
        {
            "u0@example.com": {"gemini_rem": 100.0, "tos_healthy": True},
            "u1@example.com": {"gemini_rem": 1.0, "quota_scale": "fraction", "tos_healthy": True},
        },
        prev_pool,
        now=10_000.0,
    )
    assert res_low is None

    # 3rd jumps within 45m -> triggers cluster_sync_100 reset!
    res_hit = det.observe(
        {"u2@example.com": {"gemini_rem": 100.0, "tos_healthy": True}},
        prev_pool,
        now=10_600.0,
    )
    assert res_hit is not None
    assert res_hit["detection_source"] == "cluster_sync_100"
    assert res_hit["accounts_jumped"] == ["u0@example.com", "u1@example.com", "u2@example.com"]

    # Repeated jumps inside 4h cooldown are suppressed
    res_cd = det.observe(
        {
            "u3@example.com": {"gemini_rem": 100.0, "tos_healthy": True},
            "u4@example.com": {"gemini_rem": 100.0, "tos_healthy": True},
            "u5@example.com": {"gemini_rem": 100.0, "tos_healthy": True},
        },
        prev_pool,
        now=11_000.0,
    )
    assert res_cd is None

    # External API alert timestamp also suppresses duplicate sync jump
    det2 = SyncResetDetector(window_minutes=45, min_accounts=3, min_fraction=0.5, cooldown_seconds=4 * 3600)
    det2.mark_alert(ts=20_000.0)
    assert (
        det2.observe(
            {f"u{i}@example.com": {"gemini_rem": 100.0, "tos_healthy": True} for i in range(4)},
            prev_pool,
            now=20_100.0,
        )
        is None
    )


def test_is_recent_announcement_helper() -> None:
    fresh = (datetime.now(UTC) - timedelta(hours=2)).strftime("%Y-%m-%dT%H:%M:%SZ")
    stale = (datetime.now(UTC) - timedelta(hours=72)).strftime("%Y-%m-%dT%H:%M:%SZ")
    assert _is_recent_announcement(fresh) is True
    assert _is_recent_announcement(stale) is False
    assert _is_recent_announcement("") is True


@pytest.mark.asyncio
async def test_async_check_and_apply_fires_recent_first_run_and_probes() -> None:
    fresh_iso = (datetime.now(UTC) - timedelta(minutes=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
    latest = {
        "reset_id": "2137657618319728735",
        "provider": "agyresets.com",
        "provider_url": "https://agyresets.com",
        "title": "Gemini quota reset announced",
        "summary": "Resetting Gemini quota again",
        "announced_at": fresh_iso,
        "trigger": "celebration",
        "models": ["gemini"],
        "plans": "all",
        "source_url": "https://x.com/_mohansolo/status/2137657618319728735",
        "source_author": "_mohansolo",
        "source_post_id": "2137657618319728735",
        "echo_sources": [],
        "credits": API_CREDITS,
    }
    pool = AccountPoolCache(
        {"a@example.com": {"plan_tier": "pro", "quota_exhausted": True, "tos_healthy": True, "gemini_rem": 0.0}}
    )
    save_cb = AsyncMock()
    qc = SimpleNamespace(
        _account_pool=pool,
        _save_pool_cb=save_cb,
        async_force_refresh=AsyncMock(),
    )
    client = SimpleNamespace(async_force_quota_probe=AsyncMock())
    rt = SimpleNamespace(quota_coordinator=qc, client=client)

    hass = MagicMock()
    hass.data = {DOMAIN: {}}
    hass.config_entries = None
    fired: list[tuple[str, dict]] = []
    hass.bus.async_fire.side_effect = lambda et, d: fired.append((et, dict(d)))

    fake_store = MagicMock()
    fake_store.async_load = AsyncMock(return_value={})
    fake_store.async_save = AsyncMock()

    with (
        patch("custom_components.agy_headless.quota_reset_watcher.async_get_clientsession", return_value=MagicMock()),
        patch("custom_components.agy_headless.quota_reset_watcher.async_fetch_latest_reset", AsyncMock(return_value=latest)),
        patch("custom_components.agy_headless.quota_reset_watcher.Store", return_value=fake_store),
    ):
        res = await async_check_and_apply_quota_reset(hass, lambda _h, _e: [("e1", rt)])

    assert res["reset_detected"] is True
    assert res["accounts_cleared"] == ["a@example.com"]
    assert res["detection_source"] == "external_api"
    assert pool.export()["a@example.com"]["quota_exhausted"] is False
    client.async_force_quota_probe.assert_awaited_once()
    qc.async_force_refresh.assert_awaited_once()
    save_cb.assert_awaited_once()
    assert len(fired) == 1
    assert fired[0][0] == EVENT_QUOTA_RESET_DETECTED


@pytest.mark.asyncio
async def test_async_fetch_latest_reset_auto_picks_newest_across_feeds() -> None:
    from custom_components.agy_headless.quota_reset_watcher import (
        AGYRESETS_URL,
        GEMINIRESET_URL,
        async_fetch_latest_reset,
    )

    class _FakeResp:
        def __init__(self, status: int, body: dict) -> None:
            self.status = status
            self._body = body

        async def json(self) -> dict:
            return self._body

        async def __aenter__(self) -> _FakeResp:
            return self

        async def __aexit__(self, *_a: object) -> bool:
            return False

    class _FakeSession:
        def __init__(self, mapping: dict[str, tuple[int, dict]]) -> None:
            self._mapping = mapping

        def get(self, url: str, **_kw: object) -> _FakeResp:
            st, body = self._mapping[url]
            return _FakeResp(st, body)

    older_agy = {"data": [{"id": "a1", "announced_at": "2026-12-28T21:11:06Z", "text": "older"}]}
    newer_gem = {"last_reset": {"id": "g1", "posted_at": "2027-01-01T22:48:43Z", "title": "newer"}}
    picked = await async_fetch_latest_reset(
        _FakeSession({AGYRESETS_URL: (200, older_agy), GEMINIRESET_URL: (200, newer_gem)}),
        provider="auto",
    )
    assert picked is not None
    assert picked["provider"] == "geminireset.com"
    assert picked["reset_id"] == "g1"

    newer_agy = {"data": [{"id": "a2", "announced_at": "2027-01-02T01:00:00Z", "text": "newest"}]}
    picked2 = await async_fetch_latest_reset(
        _FakeSession({AGYRESETS_URL: (200, newer_agy), GEMINIRESET_URL: (503, {})}),
        provider="auto",
    )
    assert picked2 is not None
    assert picked2["provider"] == "agyresets.com"
    assert picked2["reset_id"] == "a2"


def test_read_watcher_options_prefers_secondary_entry_overrides() -> None:
    from custom_components.agy_headless.const import (
        CONF_QUOTA_RESET_INCLUDE_FREE,
        CONF_QUOTA_RESET_INTERVAL_HOURS,
        CONF_QUOTA_RESET_PROVIDER,
    )
    from custom_components.agy_headless.quota_reset_watcher import _read_watcher_options

    e_primary = SimpleNamespace(data={}, options={"node_priority": "low"})
    e_secondary = SimpleNamespace(
        data={},
        options={
            CONF_QUOTA_RESET_INTERVAL_HOURS: 2,
            CONF_QUOTA_RESET_INCLUDE_FREE: False,
            CONF_QUOTA_RESET_PROVIDER: "geminireset",
        },
    )
    hass = SimpleNamespace(
        config_entries=SimpleNamespace(async_entries=lambda _d: [e_primary, e_secondary])
    )
    cfg = _read_watcher_options(hass)
    assert cfg["interval_hours"] == 2
    assert cfg["include_free"] is False
    assert cfg["provider"] == "geminireset"
