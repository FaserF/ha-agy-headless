"""Zero-dependency pure-Python fleet supervisor safety and retry helpers.

Vendored fallback matching the ``faserf_ha_templates.agent_supervisor_base`` contract.
"""

from __future__ import annotations

import re
import time

_DESTRUCTIVE_RE = re.compile(
    r"\b("
    r"rm\s+-rf|delete\s+all|drop\s+table|drop\s+database|format\s+disk|"
    r"factory\s+reset|wipe|destroy|force[\s-]?push|reset\s+--hard|"
    r"revoke|shutdown|reboot|power\s*off|uninstall|purge|"
    r"purchase|payment|billing|transfer\s+funds|delete\s+account|"
    r"overwrite\s+production|prod\s+deploy"
    r")\b",
    re.IGNORECASE,
)

_CONTEXT_OVERFLOW_RE = re.compile(
    r"("
    r"context[\s_-]*(length|window|limit)|"
    r"token[\s_-]*limit|"
    r"maximum\s+context|"
    r"too\s+many\s+tokens|"
    r"prompt\s+is\s+too\s+long|"
    r"exceeds?\s+.*context"
    r")",
    re.IGNORECASE,
)

_TRANSIENT_ERROR_RE = re.compile(
    r"("
    r"timeout|timed\s+out|connection\s+reset|temporar(?:y|ily)|"
    r"http\s*50[234]|bad\s+gateway|service\s+unavailable|"
    r"rate[\s_-]?limit|too\s+many\s+requests|http\s*429|"
    r"stream\s+interrupted|broken\s+pipe|eof|network\s+error"
    r")",
    re.IGNORECASE,
)


def parse_csv_set(raw: str | None) -> set[str]:
    """Parse comma-separated config text into a lowercase stripped set."""
    if not raw:
        return set()
    return {part.strip().lower() for part in str(raw).split(",") if part.strip()}


def parse_csv_tuple(raw: str | None) -> tuple[str, ...]:
    """Parse comma-separated config text into a lowercase ordered tuple."""
    if not raw:
        return ()
    return tuple(part.strip().lower() for part in str(raw).split(",") if part.strip())


def is_destructive_text(text: str | None) -> bool:
    """Return True if a prompt/question appears destructive or requires human approval."""
    if not text:
        return False
    return bool(_DESTRUCTIVE_RE.search(str(text)))


def is_context_overflow(text: str | None) -> bool:
    """Return True if an error indicates context window exhaustion."""
    if not text:
        return False
    return bool(_CONTEXT_OVERFLOW_RE.search(str(text)))


def is_transient_error(text: str | None) -> bool:
    """Return True if an error appears transient and safe to retry."""
    if not text:
        return False
    return bool(_TRANSIENT_ERROR_RE.search(str(text)))


class RetryTracker:
    """Bounded per-key retry counter with automatic window expiry."""

    def __init__(self, max_retries: int = 3, window_seconds: int = 3600) -> None:
        self.max_retries = max(0, int(max_retries))
        self.window_seconds = max(60, int(window_seconds))
        self._attempts: dict[str, list[float]] = {}

    def _prune(self, key: str, now: float) -> list[float]:
        cutoff = now - self.window_seconds
        recent = [ts for ts in self._attempts.get(key, []) if ts >= cutoff]
        self._attempts[key] = recent
        return recent

    def count(self, key: str, now: float | None = None) -> int:
        """Return number of retries recorded within the rolling window."""
        ts = time.time() if now is None else now
        return len(self._prune(key, ts))

    def can_retry(self, key: str, now: float | None = None) -> bool:
        """Return True if another retry is permitted for ``key``."""
        return self.count(key, now=now) < self.max_retries

    def record(self, key: str, now: float | None = None) -> int:
        """Record a retry attempt and return updated count."""
        ts = time.time() if now is None else now
        recent = self._prune(key, ts)
        recent.append(ts)
        self._attempts[key] = recent
        return len(recent)

    def reset(self, key: str) -> None:
        """Clear recorded attempts for ``key`` after recovery."""
        self._attempts.pop(key, None)
