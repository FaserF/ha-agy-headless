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


def _active_quota_field(data: dict[str, Any], key: str) -> Any:
    """Resolve field from top-level data or active account entry in account_quotas."""
    val = data.get(key)
    if val is not None:
        return val
    active = data.get("active_account")
    quotas = data.get("account_quotas")
    if (
        isinstance(active, str)
        and isinstance(quotas, dict)
        and isinstance(quotas.get(active), dict)
    ):
        return quotas[active].get(key)
    return None


SENSORS: tuple[AgySensorDescription, ...] = (
    AgySensorDescription(
        key="active_account",
        translation_key="active_account",
        name="Active Account",
        icon="mdi:account-check",
        source="quota",
        value_fn=lambda d: d.get("active_account") or "Not signed in",
    ),
    AgySensorDescription(
        key="gemini_quota",
        translation_key="gemini_quota",
        name="Gemini Quota",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:gauge",
        source="quota",
        value_fn=lambda d: (
            val if (val := _active_quota_field(d, "gemini_rem")) is not None else 0.0
        ),
    ),
    AgySensorDescription(
        key="claude_quota",
        translation_key="claude_quota",
        name="Claude Quota",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:gauge",
        source="quota",
        value_fn=lambda d: (
            val if (val := _active_quota_field(d, "claude_rem")) is not None else 0.0
        ),
    ),
    AgySensorDescription(
        key="gemini_reset",
        translation_key="gemini_reset",
        name="Gemini Reset (5h)",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: (
            _to_dt(_active_quota_field(d, "gemini_reset"))
            or _to_dt(d.get("last_probe"))
            or datetime.now(UTC)
        ),
    ),
    AgySensorDescription(
        key="claude_reset",
        translation_key="claude_reset",
        name="Claude Reset (5h)",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:clock-outline",
        source="quota",
        value_fn=lambda d: (
            _to_dt(_active_quota_field(d, "claude_reset"))
            or _to_dt(_active_quota_field(d, "gemini_reset"))
            or _to_dt(d.get("last_probe"))
            or datetime.now(UTC)
        ),
    ),
    AgySensorDescription(
        key="agents_running",
        translation_key="agents_running",
        name="Active Agents",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:robot",
        source="health",
        value_fn=lambda d: int(d.get("agents_running") or 0),
    ),
    AgySensorDescription(
        key="healthy_accounts",
        translation_key="healthy_accounts",
        name="Healthy Accounts",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:account-multiple-check",
        source="quota",
        value_fn=lambda d: int(d.get("healthy_accounts") or 0),
    ),
    AgySensorDescription(
        key="next_account_ready",
        translation_key="next_account_ready",
        name="Next Account Ready",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:account-clock",
        source="quota",
        value_fn=lambda d: (
            _to_dt(d.get("next_account_ready"))
            or _to_dt(d.get("last_probe"))
            or datetime.now(UTC)
        ),
    ),
    AgySensorDescription(
        key="backoff_state",
        translation_key="backoff_state",
        name="Backoff State",
        icon="mdi:pause-circle-outline",
        source="quota",
        value_fn=lambda d: d.get("backoff_state") or "idle",
    ),
    AgySensorDescription(
        key="last_probe",
        translation_key="last_probe",
        name="Last Probe",
        device_class=SensorDeviceClass.TIMESTAMP,
        icon="mdi:history",
        source="quota",
        value_fn=lambda d: _to_dt(d.get("last_probe")) or datetime.now(UTC),
    ),
    AgySensorDescription(
        key="active_threads",
        translation_key="active_threads",
        name="Active Task Threads",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:source-branch",
        source="health",
        value_fn=lambda d: int(d.get("active_threads_count") or 0),
    ),
    AgySensorDescription(
        key="scheduled_routines",
        translation_key="scheduled_routines",
        name="Scheduled Routines",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:calendar-clock",
        source="health",
        value_fn=lambda d: int(d.get("scheduled_routines_count") or 0),
    ),
    AgySensorDescription(
        key="last_diagnosis",
        translation_key="last_diagnosis",
        name="Last Failure Diagnosis",
        icon="mdi:stethoscope",
        source="health",
        value_fn=lambda d: str(
            (d.get("last_diagnosis") or {}).get("category") or "none"
        ),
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
        value_fn=lambda d: (
            d.get("context_usage_pct")
            if d.get("context_usage_pct") is not None
            else 0.0
        ),
    ),
    AgySensorDescription(
        key="prompt_cache_hit",
        translation_key="prompt_cache_hit",
        name="Prompt Cache Hit Rate",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:cached",
        source="quota",
        value_fn=lambda d: (
            d.get("prompt_cache_hit_pct")
            if d.get("prompt_cache_hit_pct") is not None
            else 0.0
        ),
    ),
    AgySensorDescription(
        key="efficiency_score",
        translation_key="efficiency_score",
        name="Efficiency Score",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:speedometer",
        source="quota",
        value_fn=lambda d: (
            d.get("efficiency_score") if d.get("efficiency_score") is not None else 0.0
        ),
    ),
    AgySensorDescription(
        key="burn_rate_eta",
        translation_key="burn_rate_eta",
        name="Quota Burn-Rate ETA",
        icon="mdi:timer-sand",
        source="quota",
        value_fn=lambda d: d.get("burn_rate_eta") or "Idle",
    ),
    AgySensorDescription(
        key="cost_today_usd",
        translation_key="cost_today_usd",
        name="Estimated Cost (Today)",
        native_unit_of_measurement=CURRENCY_DOLLAR,
        state_class=SensorStateClass.TOTAL,
        icon="mdi:currency-usd",
        source="quota",
        value_fn=lambda d: (
            d.get("cost_today_usd") if d.get("cost_today_usd") is not None else 0.0
        ),
    ),
    AgySensorDescription(
        key="tokens_per_second",
        translation_key="tokens_per_second",
        name="Generation Speed (TPS)",
        native_unit_of_measurement="tok/s",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:flash",
        source="quota",
        value_fn=lambda d: (
            d.get("tokens_per_second")
            if d.get("tokens_per_second") is not None
            else 0.0
        ),
    ),
    AgySensorDescription(
        key="ttft_ms",
        translation_key="ttft_ms",
        name="Time to First Token",
        native_unit_of_measurement="ms",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:timer-outline",
        source="quota",
        value_fn=lambda d: d.get("ttft_ms") if d.get("ttft_ms") is not None else 0.0,
    ),
    AgySensorDescription(
        key="cache_hit_rate",
        translation_key="cache_hit_rate",
        name="Cache Hit Rate",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:cached",
        source="quota",
        value_fn=lambda d: (
            d.get("cache_hit_rate_pct")
            if d.get("cache_hit_rate_pct") is not None
            else 0.0
        ),
    ),
    AgySensorDescription(
        key="today_tokens",
        translation_key="today_tokens",
        name="Tokens Used (Today)",
        native_unit_of_measurement="tokens",
        state_class=SensorStateClass.TOTAL_INCREASING,
        icon="mdi:counter",
        source="quota",
        value_fn=lambda d: int(d.get("today_tokens") or 0),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up sensors from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    descriptions = list(SENSORS)
    if runtime.instance_type == "addon" or (runtime.quota_coordinator.data or {}).get(
        "context_plugin_available"
    ):
        descriptions.extend(CONTEXT_SENSORS)
    entities = [
        AgyHeadlessSensor(
            runtime.quota_coordinator
            if desc.source == "quota"
            else runtime.health_coordinator,
            entry.entry_id,
            runtime.device_info,
            desc,
        )
        for desc in descriptions
    ]
    async_add_entities(entities)


class AgyHeadlessSensor(
    CoordinatorEntity[AgyHealthCoordinator | AgyQuotaCoordinator], SensorEntity
):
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
    def available(self) -> bool:
        """Keep entity available whenever cached coordinator data exists."""
        return bool(super().available or self.coordinator.data)

    @property
    def native_value(self) -> Any:
        """Return sensor value from coordinator data."""
        return self.entity_description.value_fn(self.coordinator.data or {})

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Expose multi-account pool metadata on relevant sensors."""
        data = self.coordinator.data or {}
        if self.entity_description.key == "active_account":
            raw = {
                "subscription": _active_quota_field(data, "subscription"),
                "plan_tier": _active_quota_field(data, "plan_tier"),
                "weekly_budget_usd": (
                    val
                    if (val := _active_quota_field(data, "weekly_budget_usd"))
                    is not None
                    else 0.0
                ),
                "five_hour_budget_usd": (
                    val
                    if (val := _active_quota_field(data, "five_hour_budget_usd"))
                    is not None
                    else 0.0
                ),
                "accounts": data.get("accounts") or [],
                "accounts_count": int(data.get("accounts_count") or 0),
                "shared_cache_hit": bool(data.get("shared_cache_hit", False)),
            }
            return {
                k: v
                for k, v in raw.items()
                if v is not None
                and not (
                    isinstance(v, str)
                    and v.strip().lower()
                    in ("unknown", "unavailable", "none", "null", "n/a")
                )
            }
        if self.entity_description.key == "agents_running":
            return {
                "running": bool(data.get("running", False)),
                "reachable": bool(data.get("reachable", False)),
                "remote_control_active": bool(data.get("remote_control_active", False)),
            }
        if self.entity_description.key == "claude_quota":
            c_val = _active_quota_field(data, "claude_rem")
            return {"included": c_val is not None and float(c_val or 0) > 0}
        if self.entity_description.key == "healthy_accounts":
            return {
                "total_accounts": int(data.get("total_accounts") or 0),
                "family_groups": data.get("family_groups") or {},
                "accounts_summary": data.get("accounts_summary") or {},
            }
        if self.entity_description.key == "next_account_ready":
            return {
                "next_available_account": (
                    data.get("next_available_account")
                    or data.get("active_account")
                    or "None"
                )
            }
        if self.entity_description.key == "last_diagnosis":
            diag = data.get("last_diagnosis") or {}
            raw = {
                "summary": diag.get("summary"),
                "remedy": diag.get("remedy"),
                "thread_id": diag.get("thread_id"),
            }
            return {
                k: v
                for k, v in raw.items()
                if v is not None
                and not (
                    isinstance(v, str)
                    and v.strip().lower()
                    in ("unknown", "unavailable", "none", "null", "n/a")
                )
            }
        if self.entity_description.key == "context_usage":
            return {
                "tokens_used": int(data.get("context_tokens_used") or 0),
                "context_limit": int(data.get("context_limit") or 0),
                "active_conversations": int(data.get("active_conversations") or 0),
                "active_session_tokens": int(data.get("active_session_tokens") or 0),
                "compaction_count": int(data.get("compaction_count") or 0),
                "compaction_detected": bool(data.get("compaction_detected", False)),
                "last_step_delta": int(data.get("last_step_delta") or 0),
                "largest_tool_bytes": int(data.get("largest_tool_bytes") or 0),
                "total_sessions": int(data.get("total_sessions") or 0),
                "days_active": int(data.get("days_active") or 0),
                "longest_streak_days": int(data.get("longest_streak_days") or 0),
                "tool_calls_total": int(data.get("tool_calls_total") or 0),
                "errors_total": int(data.get("errors_total") or 0),
                "subagent_stats": data.get("subagent_stats") or {},
            }
        if self.entity_description.key in {"prompt_cache_hit", "cache_hit_rate"}:
            raw = {
                "cache_freshness": data.get("cache_freshness"),
                "cache_ttl_remaining_sec": data.get("cache_ttl_remaining_sec"),
                "session_cache_hit_pct": data.get("session_cache_hit_pct"),
                "warm_cache_avg_pct": data.get("warm_cache_avg_pct"),
                "cached_tokens": int(data.get("cached_tokens") or 0),
                "fresh_tokens": int(data.get("fresh_tokens") or 0),
            }
            return {
                k: v
                for k, v in raw.items()
                if v is not None
                and not (
                    isinstance(v, str)
                    and v.strip().lower()
                    in ("unknown", "unavailable", "none", "null", "n/a")
                )
            }
        if self.entity_description.key == "burn_rate_eta":
            raw = {
                "plan_tier": _active_quota_field(data, "plan_tier"),
                "weekly_budget_usd": (
                    val
                    if (val := _active_quota_field(data, "weekly_budget_usd"))
                    is not None
                    else 0.0
                ),
                "five_hour_budget_usd": (
                    val
                    if (val := _active_quota_field(data, "five_hour_budget_usd"))
                    is not None
                    else 0.0
                ),
            }
            return {
                k: v
                for k, v in raw.items()
                if v is not None
                and not (
                    isinstance(v, str)
                    and v.strip().lower()
                    in ("unknown", "unavailable", "none", "null", "n/a")
                )
            }
        if self.entity_description.key == "cost_today_usd":
            return {
                "cost_30d_usd": data.get("cost_30d_usd")
                if data.get("cost_30d_usd") is not None
                else 0.0,
                "cost_session_quota_pct": (
                    data.get("cost_session_quota_pct")
                    if data.get("cost_session_quota_pct") is not None
                    else 0.0
                ),
                "accounts_usage": data.get("accounts_usage") or {},
                "usage_7d": data.get("usage_7d") or {},
                "usage_30d": data.get("usage_30d") or {},
                "top_models": data.get("top_models") or [],
                "top_projects": data.get("top_projects") or [],
            }
        if self.entity_description.key == "today_tokens":
            return {
                "usage_7d": data.get("usage_7d") or {},
                "usage_30d": data.get("usage_30d") or {},
                "top_models": data.get("top_models") or [],
                "top_projects": data.get("top_projects") or [],
                "subagent_stats": data.get("subagent_stats") or {},
            }
        return None
