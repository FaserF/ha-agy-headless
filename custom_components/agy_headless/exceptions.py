"""Exceptions for the Antigravity Headless integration."""

from __future__ import annotations

from homeassistant.exceptions import HomeAssistantError


class AgyHeadlessError(HomeAssistantError):
    """Base error for Antigravity Headless."""


class CannotConnectError(AgyHeadlessError):
    """Raised when the target instance or Supervisor API cannot be reached."""


class InvalidAuthError(AgyHeadlessError):
    """Raised when authentication fails."""


class RateLimitedError(AgyHeadlessError):
    """Raised when an upstream endpoint returns HTTP 429 or ToS rate limits."""


class CooldownActiveError(AgyHeadlessError):
    """Raised when a manual refresh is attempted before cooldown expiry."""


_UNREACHABLE_KEYWORDS = (
    "connection",
    "timeout",
    "timed out",
    "unreachable",
    "refused",
    "name or service not known",
    "temporary failure in name resolution",
    "cannot connect",
)


def is_unreachable_error(err: BaseException) -> bool:
    """Return True when an error indicates the target node is offline or unreachable."""
    msg = str(err).lower()
    return any(keyword in msg for keyword in _UNREACHABLE_KEYWORDS)
