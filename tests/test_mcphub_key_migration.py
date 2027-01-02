"""Tests for CONF_MCPHUB_API_KEY migration from legacy redacted key."""

from __future__ import annotations

from unittest.mock import MagicMock

import pytest

from custom_components.agy_headless import async_migrate_entry
from custom_components.agy_headless.config_flow import AgyHeadlessConfigFlow
from custom_components.agy_headless.const import (
    CONF_MCPHUB_API_KEY,
    LEGACY_CONF_MCPHUB_API_KEY,
)
from custom_components.agy_headless.diagnostics import TO_REDACT


def test_mcphub_key_constants_and_flow_version() -> None:
    assert CONF_MCPHUB_API_KEY == "mcphub_api_key"
    assert LEGACY_CONF_MCPHUB_API_KEY == "REDACTED_SECRET_19787"
    assert AgyHeadlessConfigFlow.VERSION == 2
    assert CONF_MCPHUB_API_KEY in TO_REDACT
    assert LEGACY_CONF_MCPHUB_API_KEY in TO_REDACT


@pytest.mark.asyncio
async def test_migrate_entry_moves_legacy_key_in_data_and_options() -> None:
    hass = MagicMock()
    entry = MagicMock(
        entry_id="entry_1",
        version=1,
        data={LEGACY_CONF_MCPHUB_API_KEY: "data-secret", "other": 1},
        options={LEGACY_CONF_MCPHUB_API_KEY: "opt-secret"},
    )
    ok = await async_migrate_entry(hass, entry)
    assert ok is True
    hass.config_entries.async_update_entry.assert_called_once()
    kwargs = hass.config_entries.async_update_entry.call_args.kwargs
    assert kwargs["version"] == 2
    assert kwargs["data"] == {CONF_MCPHUB_API_KEY: "data-secret", "other": 1}
    assert kwargs["options"] == {CONF_MCPHUB_API_KEY: "opt-secret"}


@pytest.mark.asyncio
async def test_migrate_entry_preserves_existing_key_and_handles_empty() -> None:
    hass = MagicMock()
    entry = MagicMock(
        entry_id="entry_2",
        version=1,
        data={
            LEGACY_CONF_MCPHUB_API_KEY: "old",
            CONF_MCPHUB_API_KEY: "new-wins",
        },
        options={LEGACY_CONF_MCPHUB_API_KEY: ""},
    )
    assert await async_migrate_entry(hass, entry) is True
    kwargs = hass.config_entries.async_update_entry.call_args.kwargs
    assert kwargs["data"] == {CONF_MCPHUB_API_KEY: "new-wins"}
    assert kwargs["options"] == {}
    assert kwargs["version"] == 2


@pytest.mark.asyncio
async def test_migrate_entry_noop_on_version_2() -> None:
    hass = MagicMock()
    entry = MagicMock(entry_id="entry_3", version=2, data={}, options={})
    assert await async_migrate_entry(hass, entry) is True
    hass.config_entries.async_update_entry.assert_not_called()
