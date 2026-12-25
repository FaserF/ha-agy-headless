"""Unit tests for agy-auth field normalization, client actions, and diagnostics."""

from __future__ import annotations

from unittest.mock import AsyncMock

import pytest

from custom_components.agy_headless.client_actions import AgyHeadlessActionsMixin
from custom_components.agy_headless.client_quota import _normalize_quota_payload
from custom_components.agy_headless.diagnostics import TO_REDACT


def test_normalize_quota_payload_preserves_agy_auth_fields() -> None:
    raw = {
        "ok": True,
        "active_account": "work@example.com",
        "accounts": ["work@example.com"],
        "agy_auth": {
            "available": True,
            "version": "0.5.6",
            "slot": "unified",
            "session_flag": True,
            "key_backup": {"configured": True, "key_present": True, "synced": True},
        },
        "account_quotas": {
            "work@example.com": {
                "email": "work@example.com",
                "id": "acct_123",
                "alias": "work",
                "auth_method": "gcp",
                "gcp_project": "my-gcp",
                "plan": "Pro",
                "gemini_5h_pct": 80.0,
            }
        },
    }
    norm = _normalize_quota_payload(raw, fallback_provider="none")
    assert norm["agy_auth"]["version"] == "0.5.6"
    assert norm["agy_auth"]["slot"] == "unified"
    acct = norm["account_quotas"]["work@example.com"]
    assert acct["account_id"] == "acct_123"
    assert acct["alias"] == "work"
    assert acct["auth_method"] == "gcp"
    assert acct["gcp_project"] == "my-gcp"
    assert acct["plan"] == "Pro"


@pytest.mark.asyncio
async def test_client_actions_agy_auth_endpoints() -> None:
    class _Dummy(AgyHeadlessActionsMixin):
        def __init__(self) -> None:
            self.calls: list[tuple[str, dict | None]] = []

        async def _post_action(self, action: str, payload=None, timeout: int = 30):  # type: ignore[override]
            self.calls.append((action, payload))
            return {"ok": True}

    dummy = _Dummy()
    await dummy.async_rotate_account(force=True, auto_resume=False)
    await dummy.async_set_account_alias("work@example.com", "work")
    await dummy.async_clean_auth_storage(dry_run=True)
    await dummy.async_export_accounts(queries=["work"])
    assert dummy.calls == [
        ("api/accounts/rotate", {"force": True, "auto_resume": False}),
        ("api/accounts/alias", {"query": "work@example.com", "alias": "work"}),
        ("api/accounts/clean", {"dry_run": True}),
        ("api/accounts/export", {"queries": ["work"]}),
    ]
    assert "encryption_key" in TO_REDACT
    assert "infisical_token" in TO_REDACT
    assert callable(AsyncMock)
