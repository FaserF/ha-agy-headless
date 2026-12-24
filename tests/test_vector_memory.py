"""Tests for Vector Memory sync switch and sensors in ha-agy-headless."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from custom_components.agy_headless.const import CONF_VECTOR_SYNC
from custom_components.agy_headless.sensor_descriptions import CONTEXT_SENSORS
from custom_components.agy_headless.switch import AgyVectorSyncSwitchEntity


def test_vector_sensors_extract_counts() -> None:
    desc_map = {s.key: s for s in CONTEXT_SENSORS}
    assert "vector_indexed_chats" in desc_map
    assert "vector_learned_lessons" in desc_map

    sample = {
        "vector_memory": {
            "sync_enabled": True,
            "indexed_chats": 74,
            "indexed_artifacts": 119,
            "learned_lessons": 42,
        }
    }
    assert desc_map["vector_indexed_chats"].value_fn(sample) == 193
    assert desc_map["vector_learned_lessons"].value_fn(sample) == 42
    assert desc_map["vector_indexed_chats"].value_fn({}) == 0
    assert desc_map["vector_learned_lessons"].value_fn({}) == 0


@pytest.mark.asyncio
async def test_vector_sync_switch_toggles_client_and_options() -> None:
    hass = MagicMock()
    entry = MagicMock()
    entry.entry_id = "test_entry"
    entry.options = {}

    coordinator = MagicMock()
    coordinator.data = {"vector_memory": {"sync_enabled": False}}
    coordinator.async_request_refresh = AsyncMock()

    client = MagicMock()
    client.async_set_vector_sync = AsyncMock(return_value={"ok": True})

    runtime = SimpleNamespace(
        health_coordinator=coordinator,
        client=client,
        device_info={"identifiers": {("agy_headless", "test_entry")}},
    )

    entity = AgyVectorSyncSwitchEntity(hass, entry, runtime)  # type: ignore[arg-type]
    entity.async_write_ha_state = MagicMock()  # type: ignore[method-assign]
    assert entity.is_on is False

    await entity.async_turn_on()
    client.async_set_vector_sync.assert_awaited_once_with(True)
    hass.config_entries.async_update_entry.assert_called_with(
        entry, options={CONF_VECTOR_SYNC: True}
    )
    coordinator.async_request_refresh.assert_awaited_once()

    await entity.async_turn_off()
    client.async_set_vector_sync.assert_awaited_with(False)
    hass.config_entries.async_update_entry.assert_called_with(
        entry, options={CONF_VECTOR_SYNC: False}
    )
