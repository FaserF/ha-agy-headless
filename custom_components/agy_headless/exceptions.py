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
