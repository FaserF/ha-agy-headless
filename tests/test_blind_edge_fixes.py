"""Regression tests for blind-edge-hunter audit fixes."""

from __future__ import annotations

import time
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest

from custom_components.agy_headless.cache import AccountPoolCache
from custom_components.agy_headless.cluster_summary import build_fleet_summary
from custom_components.agy_headless.const import DOMAIN
from custom_components.agy_headless.coordinator_switch import AutoSwitchMixin
from custom_components.agy_headless.quota_reset_watcher import apply_quota_reset_to_pool
from custom_components.agy_headless.services_ai import async_register_ai_services
from custom_components.agy_headless.ws_chat import ws_session_history
from custom_components.agy_headless.ws_fleet import ws_session_lifecycle


class _FakeSwitchHost(AutoSwitchMixin):
    def __init__(self, pool: AccountPoolCache, client: SimpleNamespace) -> None:
        self.hass = SimpleNamespace(data={DOMAIN: {}}, bus=SimpleNamespace(async_fire=lambda *_a, **_k: None))
        self.client = client  # type: ignore[assignment]
        self._entry_id = "e1"
        self._node_name = "node1"
        self._allow_free_accounts = True
        self._last_active_account = "a@example.com"
        self._active_model_family = "gemini"
        self._active_model_override = None
        self._account_pool = pool
        self._save_pool_cb = None
        self._last_auto_switch_ts = 0.0
        self._last_switched_from = {}
        self._last_health_exhausted_key = None
        self.last_switch_diagnostics = {}
        self._emitted: list[tuple[str, str, str]] = []

    @property
    def auto_switch_enabled(self) -> bool:
        return True

    @property
    def auto_resume_enabled(self) -> bool:
        return False

    @property
    def auto_switch_cooldown_seconds(self) -> int:
        return 0

    def emit_account_switched(self, from_email: str, to_email: str, reason: str, data=None) -> None:
        self._emitted.append((from_email, to_email, reason))

    def _record_switch_diag(self, state: str, **kwargs) -> None:
        self.last_switch_diagnostics = {"state": state, **kwargs}


@pytest.mark.asyncio
async def test_auto_switch_local_fallback_norm_accepts_scale_and_marks_succeeded() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "a@example.com": {"gemini_rem": 0.0, "quota_exhausted": True, "tos_healthy": True, "eligible": False},
        }
    )
    sw = AsyncMock(return_value={"active_account": "b@example.com"})
    host = _FakeSwitchHost(pool, SimpleNamespace(async_switch_account=sw))
    data = {
        "active_account": "a@example.com",
        "accounts": ["a@example.com", "b@example.com"],
        "gemini_rem": 0.0,
        "quota_scale": "percent",
        "quota_exhausted": True,
        "tos_healthy": True,
        "account_quotas": {
            "b@example.com": {"gemini_rem": 0.8, "quota_scale": "fraction", "tos_healthy": True, "eligible": True}
        },
    }
    with patch("homeassistant.helpers.issue_registry.async_delete_issue"):
        await host._maybe_auto_switch(data)
    sw.assert_awaited_once()
    assert host._last_auto_switch_succeeded is True
    assert host._emitted and host._emitted[0][1] == "b@example.com"


def test_recent_unbans_cleared_and_does_not_suppress_future_tos_ban() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "m1@example.com": {"family_group": "fam1", "tos_healthy": False, "tos_status": "tos_violation", "last_checked": 10.0},
            "m2@example.com": {"family_group": "fam1", "tos_healthy": True, "tos_status": "ok", "last_checked": 10.0},
        }
    )
    pool.merge_accounts(
        {
            "m1@example.com": {"family_group": "fam1", "tos_healthy": True, "tos_status": "unbanned", "last_checked": 20.0},
        }
    )
    assert not getattr(pool, "_recent_unbans", set())
    pool.merge_accounts(
        {
            "m1@example.com": {"family_group": "fam1", "tos_healthy": False, "tos_status": "tos_violation", "last_checked": 30.0},
        }
    )
    exp = pool.export()
    assert exp["m1@example.com"]["tos_healthy"] is False
    assert exp["m2@example.com"]["tos_healthy"] is False
    assert exp["m2@example.com"]["tos_status"] == "family_tos_ban"


def test_family_reconcile_propagates_quota_scale_and_mark_status_eligible() -> None:
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "f1@example.com": {"family_group": "fam2", "gemini_rem": 0.6, "quota_scale": "fraction", "last_checked": 200.0, "tos_healthy": True},
            "f2@example.com": {"family_group": "fam2", "gemini_rem": 10.0, "quota_scale": "percent", "last_checked": 100.0, "tos_healthy": True},
        }
    )
    exp = pool.export()
    assert exp["f2@example.com"]["gemini_rem"] == 0.6
    assert exp["f2@example.com"]["quota_scale"] == "fraction"

    pool.mark_account_status("solo@example.com", quota_exhausted=True, tos_healthy=True, propagate_family=False)
    assert pool.export()["solo@example.com"]["eligible"] is False


def test_apply_quota_reset_clears_exhausted_weekly_and_sets_eligible() -> None:
    snap = {
        "accounts": {
            "a@example.com": {
                "tos_healthy": True,
                "quota_exhausted": True,
                "gemini_exhausted": True,
                "gemini_rem": 0.0,
                "gemini_weekly_rem": 2.0,
                "eligible": False,
            }
        }
    }
    cleared, _ = apply_quota_reset_to_pool(snap)
    assert cleared == ["a@example.com"]
    acc = snap["accounts"]["a@example.com"]
    assert acc["gemini_exhausted"] is False
    assert acc["gemini_weekly_rem"] == 100.0
    assert acc["eligible"] is True


def test_build_fleet_summary_accepts_future_numeric_epoch_and_ignores_past() -> None:
    now = time.time()
    past_ts = now - 600
    future_ts = now + 1800
    summary = build_fleet_summary(
        [
            {
                "name": "n1",
                "healthy": True,
                "accounts": [
                    {"email": "past@example.com", "status": "quota_exhausted", "available_at": past_ts, "last_checked": now},
                    {"email": "future@example.com", "status": "quota_exhausted", "available_at": future_ts, "last_checked": now},
                ],
            }
        ]
    )
    assert summary["next_reset_email"] == "future@example.com"
    assert isinstance(summary["next_reset_at"], str) and summary["next_reset_at"].endswith("Z")


@pytest.mark.asyncio
async def test_ws_session_endpoints_encode_sid_and_reject_empty() -> None:
    calls: list[tuple[str, str]] = []

    async def _scrum_req(method: str, path: str, payload=None):
        calls.append((method, path))
        return {"ok": True, "messages": []}

    rt = SimpleNamespace(client=SimpleNamespace(async_scrum_request=_scrum_req))
    hass = SimpleNamespace(data={DOMAIN: {"e1": rt}})
    results: list[tuple[int, dict]] = []
    conn = SimpleNamespace(
        send_result=lambda mid, res: results.append((mid, res)),
        user=SimpleNamespace(is_admin=True),
    )

    def _unwrap(fn):
        while hasattr(fn, "__wrapped__"):
            fn = fn.__wrapped__
        return fn

    fn_life = _unwrap(ws_session_lifecycle)
    fn_hist = _unwrap(ws_session_history)

    await fn_life(hass, conn, {"id": 1, "session_id": "  ", "action": "delete", "entry_id": "e1"})
    assert results[-1][1]["ok"] is False and results[-1][1]["error"] == "session_id_required"

    await fn_life(hass, conn, {"id": 2, "session_id": "../settings", "action": "delete", "entry_id": "e1"})
    assert calls[-1] == ("DELETE", "api/sessions/..%2Fsettings")

    await fn_hist(hass, conn, {"id": 3, "session_id": "   ", "entry_id": "e1"})
    assert results[-1][1]["error"] == "session_id_required"

    await fn_hist(hass, conn, {"id": 4, "session_id": "a/b?x=1", "limit": 10, "entry_id": "e1"})
    assert calls[-1] == ("GET", "api/sessions/a%2Fb%3Fx%3D1?limit=10")


@pytest.mark.asyncio
async def test_rotate_account_releases_claim_when_switch_returns_ok_false() -> None:
    handlers: dict[str, object] = {}

    class _Services:
        def has_service(self, domain, name):
            return f"{domain}.{name}" in handlers

        def async_register(self, domain, name, handler, schema=None, supports_response=None):
            handlers[f"{domain}.{name}"] = handler

    hass = SimpleNamespace(services=_Services())
    pool = AccountPoolCache()
    pool.merge_accounts(
        {
            "a@example.com": {"tos_healthy": True, "eligible": True, "gemini_rem": 50.0},
            "b@example.com": {"tos_healthy": True, "eligible": True, "gemini_rem": 90.0},
        }
    )
    qc = SimpleNamespace(_account_pool=pool, data={"active_account": "a@example.com"}, _allow_free_accounts=True, async_force_refresh=AsyncMock())
    cli = SimpleNamespace(async_switch_account=AsyncMock(return_value={"ok": False, "error": "boom"}))
    rt = SimpleNamespace(quota_coordinator=qc, client=cli)

    await async_register_ai_services(hass, lambda _h, _e: [("e1", rt)])
    res = await handlers[f"{DOMAIN}.rotate_account"](SimpleNamespace(data={"entry_id": "e1", "account": "b@example.com"}))
    assert res["ok"] is False
    assert pool.claimed_by_others("e2") == set()

    # Fallback exception after TypeError must also release claim.
    calls = 0

    async def _type_err_then_boom(*args, **kwargs):
        nonlocal calls
        calls += 1
        if calls == 1:
            raise TypeError("unexpected kwarg")
        raise RuntimeError("fallback boom")

    cli.async_switch_account = _type_err_then_boom
    with pytest.raises(RuntimeError, match="fallback boom"):
        await handlers[f"{DOMAIN}.rotate_account"](SimpleNamespace(data={"entry_id": "e1", "account": "b@example.com"}))
    assert pool.claimed_by_others("e2") == set()
