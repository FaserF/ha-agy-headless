"""AI Task platform for Antigravity Headless."""

from __future__ import annotations

import json
import logging
from typing import Any

from homeassistant.components.ai_task import (
    AITaskEntity,
    AITaskEntityFeature,
    GenDataTask,
    GenDataTaskResult,
)
from homeassistant.components.conversation import ChatLog
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyHealthCoordinator

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Antigravity AI Task entity."""
    rt = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([AgyAITaskEntity(entry, rt)])


class AgyAITaskEntity(CoordinatorEntity[AgyHealthCoordinator], AITaskEntity):
    """Home Assistant AI Task entity backed by Antigravity Headless."""

    _attr_has_entity_name = True
    _attr_name = "Task Engine"
    _attr_supported_features = (
        AITaskEntityFeature.GENERATE_DATA | AITaskEntityFeature.SUPPORT_ATTACHMENTS
    )

    def __init__(self, entry: ConfigEntry, runtime: Any) -> None:
        super().__init__(runtime.health_coordinator)
        self._entry = entry
        self._runtime = runtime
        self._attr_unique_id = f"{entry.entry_id}_ai_task"
        self._attr_device_info = runtime.device_info

    async def _async_generate_data(
        self, task: GenDataTask, chat_log: ChatLog
    ) -> GenDataTaskResult:
        """Execute a structured or unstructured AI task via Antigravity."""
        prompt = task.instructions or ""
        if task.structure:
            prompt = f"{prompt}\n\nRespond strictly as JSON matching this schema."
        client = self._runtime.client
        text = ""
        try:
            base = getattr(client, "_base_url", "")
            headers = client._headers() if hasattr(client, "_headers") else {}
            if base:
                async with client._session.post(
                    f"{base}/api/sdk/run",
                    json={"prompt": prompt, "cwd": "/homeassistant"},
                    headers=headers,
                    timeout=90,
                ) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        text = str(data.get("output") or data.get("text") or "").strip()
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Antigravity AI task failed: %s", err)
        parsed: Any = text
        if task.structure and text:
            try:
                parsed = json.loads(text)
            except ValueError:
                parsed = text
        return GenDataTaskResult(conversation_id=chat_log.conversation_id, data=parsed)
