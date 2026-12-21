"""Conversation platform for Antigravity Headless (native HA AI Chat)."""

from __future__ import annotations

import logging
from typing import Any, Literal

from homeassistant.components.conversation import (
    ConversationEntity,
    ConversationEntityFeature,
    ConversationInput,
    ConversationResult,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import MATCH_ALL
from homeassistant.core import HomeAssistant
from homeassistant.helpers import intent, template
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_CHAT_MODEL,
    CONF_HA_CHAT_AUTO_CLEANUP,
    CONF_HA_CHAT_MAX_KEEP,
    CONF_HA_CHAT_PROJECT_NAME,
    CONF_HA_CHAT_ROTATE_AFTER_MESSAGES,
    CONF_SYSTEM_PROMPT,
    DEFAULT_HA_CHAT_AUTO_CLEANUP,
    DEFAULT_HA_CHAT_MAX_KEEP,
    DEFAULT_HA_CHAT_PROJECT_NAME,
    DEFAULT_HA_CHAT_ROTATE_AFTER_MESSAGES,
    DEFAULT_SYSTEM_PROMPT,
    DOMAIN,
)
from .coordinator import AgyHealthCoordinator

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Antigravity native HA conversation entity."""
    rt = hass.data[DOMAIN][entry.entry_id]
    entity = AgyConversationEntity(hass, entry, rt)
    async_add_entities([entity])
    if entity.auto_cleanup:
        entry.async_create_background_task(
            hass,
            entity.async_rotate_ha_chat(reason="integration_reload"),
            f"{DOMAIN}_ha_chat_reload_{entry.entry_id}",
        )


class AgyConversationEntity(
    CoordinatorEntity[AgyHealthCoordinator], ConversationEntity
):
    """Native Home Assistant Conversation entity backed by Antigravity Headless."""

    _attr_has_entity_name = True
    _attr_name = "Assist"
    _attr_supported_features = ConversationEntityFeature.CONTROL

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, runtime: Any) -> None:
        super().__init__(runtime.health_coordinator)
        self.hass = hass
        self._entry = entry
        self._runtime = runtime
        self._attr_unique_id = f"{entry.entry_id}_conversation"
        self._attr_device_info = runtime.device_info
        self._active_session_id: str | None = None
        self._message_count: int = 0
        self._history: dict[str, list[dict[str, str]]] = {}

    @property
    def supported_languages(self) -> list[str] | Literal["*"]:
        return MATCH_ALL

    @property
    def _cfg(self) -> dict[str, Any]:
        return {**self._entry.data, **self._entry.options}

    @property
    def project_name(self) -> str:
        return str(
            self._cfg.get(CONF_HA_CHAT_PROJECT_NAME) or DEFAULT_HA_CHAT_PROJECT_NAME
        )

    @property
    def max_keep(self) -> int:
        return max(
            1, int(self._cfg.get(CONF_HA_CHAT_MAX_KEEP, DEFAULT_HA_CHAT_MAX_KEEP))
        )

    @property
    def rotate_after_messages(self) -> int:
        return max(
            2,
            int(
                self._cfg.get(
                    CONF_HA_CHAT_ROTATE_AFTER_MESSAGES,
                    DEFAULT_HA_CHAT_ROTATE_AFTER_MESSAGES,
                )
            ),
        )

    @property
    def auto_cleanup(self) -> bool:
        return bool(
            self._cfg.get(CONF_HA_CHAT_AUTO_CLEANUP, DEFAULT_HA_CHAT_AUTO_CLEANUP)
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "project_name": self.project_name,
            "workspace_dir": "/homeassistant",
            "active_session_id": self._active_session_id,
            "message_count": self._message_count,
            "max_keep": self.max_keep,
            "rotate_after_messages": self.rotate_after_messages,
            "auto_cleanup": self.auto_cleanup,
        }

    async def async_rotate_ha_chat(self, *, reason: str = "manual") -> dict[str, Any]:
        """Start a fresh chat in 'Home Assistant Chats' and prune older chats strictly in that project."""
        client = self._runtime.client
        try:
            url = (
                f"{client._base_url}/api/sessions/ha-chat/rotate"
                if hasattr(client, "_base_url")
                else ""
            )
            if url:
                async with client._session.post(
                    url,
                    json={
                        "project": self.project_name,
                        "keep": self.max_keep,
                        "reason": reason,
                    },
                    headers=client._headers() if hasattr(client, "_headers") else {},
                    timeout=15,
                ) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        self._active_session_id = data.get("session_id")
                        self._message_count = 0
                        self._history.clear()
                        self.async_write_ha_state()
                        return dict(data)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("HA chat rotation skipped (%s): %s", reason, err)
        self._message_count = 0
        self._history.clear()
        self.async_write_ha_state()
        return {"ok": False, "project": self.project_name, "reason": reason}

    async def async_process(self, user_input: ConversationInput) -> ConversationResult:
        """Process a Home Assistant Assist message using Antigravity Headless."""
        conv_id = user_input.conversation_id or f"ha_chat_{self._entry.entry_id}"
        if self.auto_cleanup and self._message_count >= self.rotate_after_messages:
            await self.async_rotate_ha_chat(reason="message_limit")

        prompt_raw = str(self._cfg.get(CONF_SYSTEM_PROMPT) or DEFAULT_SYSTEM_PROMPT)
        try:
            sys_prompt = template.Template(prompt_raw, self.hass).async_render(
                parse_result=False
            )
        except Exception:  # noqa: BLE001
            sys_prompt = DEFAULT_SYSTEM_PROMPT

        history = self._history.setdefault(conv_id, [])
        history.append({"role": "user", "content": user_input.text})
        history[:] = history[-20:]
        full_prompt = (
            f"{sys_prompt}\n\n"
            f"[Project: {self.project_name} | Workspace: /homeassistant]\n\n"
            + "\n".join(f"{m['role'].capitalize()}: {m['content']}" for m in history)
        )

        reply = ""
        client = self._runtime.client
        model = str(self._cfg.get(CONF_CHAT_MODEL) or "").strip() or None
        try:
            base = getattr(client, "_base_url", "")
            headers = client._headers() if hasattr(client, "_headers") else {}
            if base:
                payload: dict[str, Any] = {
                    "prompt": full_prompt,
                    "cwd": "/homeassistant",
                }
                if model:
                    payload["model"] = model
                async with client._session.post(
                    f"{base}/api/sdk/run",
                    json=payload,
                    headers=headers,
                    timeout=90,
                ) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        reply = str(
                            data.get("output")
                            or data.get("text")
                            or data.get("response")
                            or ""
                        ).strip()
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Antigravity conversation request failed: %s", err)

        if not reply:
            reply = "Antigravity is currently unavailable or still initializing. Please try again in a moment."

        history.append({"role": "assistant", "content": reply})
        self._message_count += 1
        self.async_write_ha_state()

        intent_response = intent.IntentResponse(language=user_input.language)
        intent_response.async_set_speech(reply)
        return ConversationResult(response=intent_response, conversation_id=conv_id)
