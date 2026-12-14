"""Sensor platform for Antigravity Headless."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CURRENCY_DOLLAR, PERCENTAGE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData


@dataclass(frozen=True, kw_only=True)
class AgySensorDescription(SensorEntityDescription):
    """Describe an Antigravity Headless sensor."""

    source: str
    value_fn: Callable[[dict[str, Any]], Any]


def _to_dt(value: Any) -> datetime | None:
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=UTC)
    if isinstance(value, (int, float)) and value > 0:
        ts = float(value)
        return datetime.fromtimestamp(ts / 1000.0 if ts > 1e12 else ts, tz=UTC)
    if isinstance(value, str) and value.strip():
        try:
            dt = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=UTC)
        except ValueError:
            return None
    return None


SENSORS: tuple[AgySensorDescription, ...] = (
    AgySensorDescription(
        key="active_account",
        translation_key="active_account",
        name="Active Account",
        icon="mdi:account-check",
        source="quota",
        value_fn=lambda d: d.get("active_account"),
    ),
    AgySensorDescription(
        key="gemini_quota",
        translation_key="gemini_quota",
        name="Gemini Quota",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:gauge",
        source="quota",
        value_fn=lambda d: d.get("gemini_rem"),
    ),
    AgySensorDescription(
        key="claude_quota",
        translation_key="claude_quota",
        name="Claude Quota",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:gauge",
        source="quota",
        value_fn=lambda d: d.get("claude_rem") if d.get("claude_rem") is not None else 0.0,
    ),
    AgySensorDescription(
        key="gemini_reset",
        translation_key="gemini_reset",
        name="Gemini Reset (5h)",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("gemini_reset")),
    ),
    AgySensorDescription(
        key="claude_reset",
        translation_key="claude_reset",
        name="Claude Reset (5h)",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("claude_reset")),
    ),
    AgySensorDescription(
        key="agents_running",
        translation_key="agents_running",
        name="Active Agents",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:robot",
        source="health",
        value_fn=lambda d: d.get("agents_running", 0),
    ),
    AgySensorDescription(
        key="healthy_accounts",
        translation_key="healthy_accounts",
        name="Healthy Accounts",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:account-multiple-check",
        source="quota",
        value_fn=lambda d: d.get("healthy_accounts", 0),
    ),
    AgySensorDescription(
        key="next_account_ready",
        translation_key="next_account_ready",
        name="Next Account Ready",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:account-clock",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("next_account_ready")),
    ),
    AgySensorDescription(
        key="backoff_state",
        translation_key="backoff_state",
        name="Backoff State",
        icon="mdi:pause-circle-outline",
        source="quota",
        value_fn=lambda d: d.get("backoff_state"),
    ),
    AgySensorDescription(
        key="last_probe",
        translation_key="last_probe",
        name="Last Probe",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:history",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("last_probe")),
    ),
)

CONTEXT_SENSORS: tuple[AgySensorDescription, ...] = (
    AgySensorDescription(
        key="context_usage",
        translation_key="context_usage",
        name="Context Usage",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:memory",
        source="quota",
        value_fn=lambda d: d.get("context_usage_pct"),
    ),
    AgySensorDescription(
        key="prompt_cache_hit",
        translation_key="prompt_cache_hit",
        name="Prompt Cache Hit Rate",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:cached",
        source="quota",
        value_fn=lambda d: d.get("prompt_cache_hit_pct"),
    ),
    AgySensorDescription(
        key="efficiency_score",
        translation_key="efficiency_score",
        name="Efficiency Score",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:speedometer",
        source="quota",
        value_fn=lambda d: d.get("efficiency_score"),
    ),
    AgySensorDescription(
        key="burn_rate_eta",
        translation_key="burn_rate_eta",
        name="Quota Burn-Rate ETA",
        icon="mdi:timer-sand",
        source="quota",
        value_fn=lambda d: d.get("burn_rate_eta"),
    ),
    AgySensorDescription(
        key="cost_today_usd",
        translation_key="cost_today_usd",
        name="Estimated Cost (Today)",
        native_unit_of_measurement=CURRENCY_DOLLAR,
        state_class=SensorStateClass.TOTAL,
        icon="mdi:currency-usd",
        source="quota",
        value_fn=lambda d: d.get("cost_today_usd"),
    ),
)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    """Set up sensors from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    descriptions = list(SENSORS)
    if (runtime.quota_coordinator.data or {}).get("context_plugin_available"):
        descriptions.extend(CONTEXT_SENSORS)
    entities = [
        AgyHeadlessSensor(
            runtime.quota_coordinator if desc.source == "quota" else runtime.health_coordinator,
            entry.entry_id,
            runtime.device_info,
            desc,
        )
        for desc in descriptions
    ]
    async_add_entities(entities)


class AgyHeadlessSensor(CoordinatorEntity[AgyHealthCoordinator | AgyQuotaCoordinator], SensorEntity):
    """Representation of an Antigravity Headless sensor."""

    entity_description: AgySensorDescription
    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: AgyHealthCoordinator | AgyQuotaCoordinator,
        entry_id: str,
        device_info: Any,
        description: AgySensorDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry_id}_{description.key}"
        self._attr_device_info = device_info

    @property
    def native_value(self) -> Any:
        """Return sensor value from coordinator data."""
        return self.entity_description.value_fn(self.coordinator.data or {})

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Expose multi-account pool metadata on relevant sensors."""
        data = self.coordinator.data or {}
        if self.entity_description.key == "active_account":
            return {
                "subscription": data.get("subscription"),
                "accounts": data.get("accounts") or [],
                "accounts_count": data.get("accounts_count", 0),
                "shared_cache_hit": bool(data.get("shared_cache_hit", False)),
            }
        if self.entity_description.key == "agents_running":
            return {
                "running": bool(data.get("running", False)),
                "reachable": bool(data.get("reachable", False)),
                "remote_control_active": bool(data.get("remote_control_active", False)),
            }
        if self.entity_description.key == "claude_quota":
            return {"included": data.get("claude_rem") is not None and float(data.get("claude_rem") or 0) > 0}
        if self.entity_description.key == "healthy_accounts":
            return {
                "total_accounts": data.get("total_accounts", 0),
                "accounts_summary": data.get("accounts_summary") or {},
            }
        if self.entity_description.key == "next_account_ready":
            return {"next_available_account": data.get("next_available_account")}
        if self.entity_description.key == "context_usage":
            return {
                "tokens_used": data.get("context_tokens_used"),
                "context_limit": data.get("context_limit"),
                "active_conversations": data.get("active_conversations"),
            }
        if self.entity_description.key == "cost_today_usd":
            return {
                "cost_30d_usd": data.get("cost_30d_usd"),
                "cost_session_quota_pct": data.get("cost_session_quota_pct"),
                "accounts_usage": data.get("accounts_usage"),
            }
        return None
