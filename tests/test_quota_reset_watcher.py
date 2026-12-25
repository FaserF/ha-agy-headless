"""Unit tests for configurable Antigravity Gemini quota-reset watcher."""

from __future__ import annotations

from custom_components.agy_headless.quota_reset_watcher import (
    API_CREDITS,
    _should_skip_free_tier,
    apply_quota_reset_to_pool,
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
