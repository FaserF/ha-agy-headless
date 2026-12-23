"""Tests for per-instance asyncio.Lock + TTL cache on Scrum polling endpoints."""

from __future__ import annotations

import asyncio
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless.scrum_cache import (
    SCRUM_POLL_CACHE_TTL_SECONDS,
    async_cached_scrum_get,
    clear_scrum_cache,
)


@pytest.mark.asyncio
async def test_scrum_cache_deduplicates_concurrent_requests() -> None:
    clear_scrum_cache()
    client = MagicMock()
    calls = 0

    async def slow_get(_method: str, path: str) -> dict[str, str]:
        nonlocal calls
        calls += 1
        await asyncio.sleep(0.02)
        return {"path": path}

    client.async_scrum_request = AsyncMock(side_effect=slow_get)

    r1, r2, r3 = await asyncio.gather(
        async_cached_scrum_get(client, "api/usage/summary"),
        async_cached_scrum_get(client, "api/usage/summary"),
        async_cached_scrum_get(client, "api/usage/summary"),
    )

    assert SCRUM_POLL_CACHE_TTL_SECONDS >= 120.0
    assert calls == 1
    assert r1 == r2 == r3 == {"path": "api/usage/summary"}

    # Second call within TTL hits cache without calling client again
    r4 = await async_cached_scrum_get(client, "api/usage/summary")
    assert calls == 1
    assert r4 == {"path": "api/usage/summary"}
