"""GitHub release ETag/rate-limit cache for Antigravity Headless."""

from __future__ import annotations

import time
from typing import Any


class GitHubReleaseCache:
    """Shared 24-hour persisted cache for GitHub Releases API with ETag and rate-limit backoff."""

    def __init__(self, initial: dict[str, Any] | None = None) -> None:
        self._data: dict[str, Any] = dict(initial or {})

    def export(self) -> dict[str, Any]:
        """Return JSON-serializable cache snapshot."""
        return dict(self._data)

    def should_fetch(self, ttl_seconds: int = 86400, now: float | None = None) -> bool:
        """Return True when TTL (or short retry window if notes are missing) and rate-limit backoff have elapsed."""
        cur = time.time() if now is None else now
        rate_limit_until = float(self._data.get("rate_limit_until") or 0)
        if cur < rate_limit_until:
            return False
        last_checked = float(self._data.get("last_checked") or 0)
        if not self.release_notes:
            return (cur - last_checked) >= min(900, max(60, ttl_seconds))
        return (cur - last_checked) >= max(3600, ttl_seconds)

    @property
    def etag(self) -> str | None:
        val = self._data.get("etag")
        return str(val) if isinstance(val, str) and val else None

    @property
    def release_notes(self) -> str | None:
        val = self._data.get("release_notes")
        return str(val) if isinstance(val, str) and val.strip() else None

    @property
    def latest_version(self) -> str | None:
        val = self._data.get("latest_version")
        return str(val) if isinstance(val, str) and val.strip() else None

    def should_fetch_manifest(
        self, ttl_seconds: int = 3600, now: float | None = None
    ) -> bool:
        """Return True when the official CLI manifest TTL has elapsed."""
        cur = time.time() if now is None else now
        if not self.latest_version:
            return True
        last_manifest = float(
            self._data.get("manifest_checked_at")
            or self._data.get("last_checked")
            or 0
        )
        return (cur - last_manifest) >= max(60, ttl_seconds)

    def record_manifest(
        self,
        *,
        latest_version: str | None = None,
        now: float | None = None,
    ) -> None:
        """Record a successful official CLI manifest check."""
        cur = time.time() if now is None else now
        self._data["manifest_checked_at"] = cur
        if latest_version:
            self._data["latest_version"] = latest_version

    def record_success(
        self,
        *,
        latest_version: str | None = None,
        release_notes: str | None = None,
        etag: str | None = None,
        now: float | None = None,
    ) -> None:
        """Record a successful GitHub/manifest fetch."""
        cur = time.time() if now is None else now
        self._data["last_checked"] = cur
        self._data["manifest_checked_at"] = cur
        self._data["rate_limit_until"] = 0
        if latest_version:
            self._data["latest_version"] = latest_version
        if release_notes:
            self._data["release_notes"] = release_notes
        if etag:
            self._data["etag"] = etag

    def record_not_modified(self, now: float | None = None) -> None:
        """Record HTTP 304 Not Modified to reset the 24h timer."""
        cur = time.time() if now is None else now
        self._data["last_checked"] = cur
        self._data["rate_limit_until"] = 0

    def record_rate_limit(
        self, reset_ts: float | None = None, now: float | None = None
    ) -> None:
        """Record GitHub rate-limit backoff (at least 1 hour, or until X-RateLimit-Reset)."""
        cur = time.time() if now is None else now
        until = max(cur + 3600, float(reset_ts or 0))
        self._data["rate_limit_until"] = until
