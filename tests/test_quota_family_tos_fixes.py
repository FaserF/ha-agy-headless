"""Regression tests for quota scaling, reset clearing, family cleanup, and payload trimming."""

from __future__ import annotations

import asyncio
from unittest.mock import AsyncMock, MagicMock

from custom_components.agy_headless.cache import AccountPoolCache
from custom_components.agy_headless.client_quota import _normalize_quota_payload
from custom_components.agy_headless.coordinator_switch import AutoSwitchMixin


class _DummySwitchCoord(AutoSwitchMixin):
    def __init__(self, pool: AccountPoolCache) -> None:
        self.hass = MagicMock()
        self.hass.data = {}
        self.hass.config_entries = None
        self.client = MagicMock()
        self.client.async_switch_account = AsyncMock(
            return_value={"ok": True, "active_account": "b@example.com"}
        )
        self._entry_id = "entry1"
        self._node_name = "Dell"
        self._allow_free_accounts = True
        self._last_active_account = "a@example.com"
        self._account_pool = pool
        self._save_pool_cb = None
        self._last_auto_switch_ts = 0.0
        self._last_switched_from = {}
        self._last_health_exhausted_key = None
        self.last_switch_diagnostics = {}
        self.switched: list[tuple[str, str, str]] = []

    @property
    def auto_switch_enabled(self) -> bool:
        return True

    @property
    def auto_resume_enabled(self) -> bool:
        return True

    def _record_switch_diag(self, state: str, **kwargs) -> None:
        self.last_switch_diagnostics = {"state": state, **kwargs}

    def emit_account_switched(
        self, from_email: str, to_email: str, reason: str, data=None
    ) -> None:
        self.switched.append((from_email, to_email, reason))


def test_double_scaling_low_percent_triggers_auto_switch() -> None:
    """0.5% remaining must NOT be multiplied by 100 into 50%."""
    pool = AccountPoolCache(
        {
            "a@example.com": {
                "email": "a@example.com",
                "quota_scale": "percent",
                "gemini_rem": 0.5,
                "quota_exhausted": False,
                "tos_healthy": True,
                "eligible": True,
                "last_checked": 1000.0,
            },
            "b@example.com": {
                "email": "b@example.com",
                "quota_scale": "percent",
                "gemini_rem": 80.0,
                "quota_exhausted": False,
                "tos_healthy": True,
                "eligible": True,
                "last_checked": 1000.0,
            },
        }
    )
    coord = _DummySwitchCoord(pool)
    data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "quota_scale": "percent",
        "gemini_rem": 0.5,
        "quota_exhausted": False,
        "tos_healthy": True,
    }
    asyncio.run(coord._maybe_auto_switch(data))
    assert coord.last_switch_diagnostics["state"] == "switched"
    assert coord.switched == [("a@example.com", "b@example.com", "quota_exhausted")]


def test_best_switch_candidate_respects_percent_scale() -> None:
    """1.0% on percent scale must be skipped as low quota (<= 5%)."""
    pool = AccountPoolCache(
        {
            "low@example.com": {
                "email": "low@example.com",
                "quota_scale": "percent",
                "gemini_rem": 1.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
            "good@example.com": {
                "email": "good@example.com",
                "quota_scale": "percent",
                "gemini_rem": 42.0,
                "tos_healthy": True,
                "eligible": True,
                "quota_exhausted": False,
            },
        }
    )
    assert pool.best_switch_candidate(paid_only=False) == "good@example.com"


def test_merge_clears_stale_reset_and_orphan_family() -> None:
    """Fresher non-stale probe with None reset clears obsolete timestamp & orphan family."""
    pool = AccountPoolCache(
        {
            "a@example.com": {
                "email": "a@example.com",
                "gemini_rem": 0.0,
                "gemini_reset": "2026-12-20T00:00:00+00:00",
                "gemini_weekly_reset": "2026-12-28T00:00:00+00:00",
                "family_group": "family_1",
                "quota_exhausted": True,
                "last_checked": 100.0,
            }
        }
    )
    pool.merge_accounts(
        {
            "a@example.com": {
                "email": "a@example.com",
                "quota_scale": "percent",
                "gemini_rem": 90.0,
                "gemini_reset": None,
                "gemini_weekly_reset": "2026-12-30T00:00:00+00:00",
                "family_group": None,
                "quota_exhausted": False,
                "tos_healthy": True,
                "last_checked": 200.0,
                "stale": False,
            }
        }
    )
    rec = pool.export()["a@example.com"]
    assert rec["gemini_reset"] is None
    assert rec["family_group"] is None
    assert rec["quota_exhausted"] is False


def test_reconcile_family_freshest_wins_exhaustion() -> None:
    """A fresher healthy sibling must not stay locked exhausted by an older sibling."""
    pool = AccountPoolCache(
        {
            "old@example.com": {
                "email": "old@example.com",
                "quota_scale": "percent",
                "gemini_rem": 0.0,
                "gemini_weekly_reset": "2026-12-30T12:00:00+00:00",
                "quota_exhausted": True,
                "tos_healthy": True,
                "tos_status": "family_quota_exhausted",
                "last_checked": 100.0,
            },
            "new@example.com": {
                "email": "new@example.com",
                "quota_scale": "percent",
                "gemini_rem": 88.0,
                "gemini_weekly_reset": "2026-12-30T12:00:00+00:00",
                "quota_exhausted": False,
                "tos_healthy": True,
                "tos_status": "ok",
                "last_checked": 500.0,
            },
        }
    )
    pool._reconcile_families()
    exp = pool.export()
    assert exp["old@example.com"]["quota_exhausted"] is False
    assert exp["new@example.com"]["quota_exhausted"] is False
    assert exp["old@example.com"]["gemini_rem"] == 88.0


def test_tos_ban_not_downgraded_by_quota_100_snapshot() -> None:
    """A confirmed tos_violation must never be cleared by a 100% quota-only snapshot."""
    pool = AccountPoolCache(
        {
            "ftuerkiye@example.com": {
                "email": "ftuerkiye@example.com",
                "quota_scale": "percent",
                "gemini_rem": 0.0,
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "eligible": False,
                "quota_exhausted": True,
                "last_checked": 200.0,
            }
        }
    )
    pool.merge_accounts(
        {
            "ftuerkiye@example.com": {
                "email": "ftuerkiye@example.com",
                "quota_scale": "percent",
                "gemini_rem": 100.0,
                "tos_healthy": True,
                "tos_status": "ok",
                "eligible": True,
                "quota_exhausted": False,
                "last_checked": 500.0,
                "stale": False,
            }
        }
    )
    rec = pool.export()["ftuerkiye@example.com"]
    assert rec["tos_healthy"] is False
    assert rec["tos_status"] == "tos_violation"
    assert rec["eligible"] is False
    assert rec["gemini_rem"] == 0.0


def test_normalize_quota_payload_trims_and_translates_labels() -> None:
    """English preset labels, cost_30d_usd backfill, and trimmed lists/dicts."""
    raw = {
        "active_account": "u@example.com",
        "quota_scale": "fraction",
        "gemini_rem": 0.5,
        "cost_30d_usd": 0.0,
        "usage": {
            "available": True,
            "usage_7d": {"label": "近 7 天", "total_tokens": 123, "cost_usd": 12.5, "extra": "drop"},
            "usage_30d": {"label": "近 30 天", "total_tokens": 456, "cost_usd": 99.25},
            "top_models": [{"name": f"m{i}", "calls": i, "huge": "x" * 200} for i in range(10)],
            "top_projects": [{"name": f"p{i}", "calls": i, "huge": "y" * 200} for i in range(10)],
            "subagent_stats": {f"s{i}": {"calls": i, "totalTokens": 100, "huge": "z"} for i in range(12)},
        },
    }
    norm = _normalize_quota_payload(raw, "none")
    assert norm["usage_7d"]["label"] == "Last 7 days"
    assert norm["usage_30d"]["label"] == "Last 30 days"
    assert "extra" not in norm["usage_7d"]
    assert norm["cost_30d_usd"] == 99.25
    assert len(norm["top_models"]) == 5
    assert len(norm["top_projects"]) == 5
    assert len(norm["subagent_stats"]) == 8
    assert "huge" not in norm["top_models"][0]
