"""Per-instance asyncio.Lock + TTL cache for expensive Scrum polling endpoints."""

from __future__ import annotations

import asyncio
import time
import weakref
from typing import Any

SCRUM_POLL_CACHE_TTL_SECONDS = 120.0

_LOCKS: weakref.WeakKeyDictionary[Any, dict[str, asyncio.Lock]] = (
    weakref.WeakKeyDictionary()
)
_CACHE: weakref.WeakKeyDictionary[Any, dict[str, tuple[float, dict[str, Any]]]] = (
    weakref.WeakKeyDictionary()
)


def clear_scrum_cache() -> None:
    """Clear all cached Scrum responses (used by tests or reloads)."""
    _CACHE.clear()
    _LOCKS.clear()


async def async_cached_scrum_get(
    client: Any,
    path: str,
    *,
    ttl_seconds: float = SCRUM_POLL_CACHE_TTL_SECONDS,
) -> dict[str, Any]:
    """Fetch a GET Scrum path with per-(client, path) lock and TTL cache."""
    now = time.monotonic()
    client_cache = _CACHE.setdefault(client, {})
    cached = client_cache.get(path)
    if cached is not None and (now - cached[0]) < ttl_seconds:
        return cached[1]

    client_locks = _LOCKS.setdefault(client, {})
    lock = client_locks.setdefault(path, asyncio.Lock())
    async with lock:
        now = time.monotonic()
        client_cache = _CACHE.setdefault(client, {})
        cached = client_cache.get(path)
        if cached is not None and (now - cached[0]) < ttl_seconds:
            return cached[1]
        data = await client.async_scrum_request("GET", path)
        if isinstance(data, dict):
            client_cache[path] = (time.monotonic(), data)
            return data
        return {}
