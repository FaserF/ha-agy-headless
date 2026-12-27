"""Sensor entity descriptions and helpers for Antigravity Headless."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import CURRENCY_DOLLAR, PERCENTAGE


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
    AgySensorDescription(
        key="vector_indexed_chats",
        translation_key="vector_indexed_chats",
        name="Vector Indexed Chats",
        native_unit_of_measurement="items",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:chat-processing-outline",
        source="health",
        value_fn=lambda d: int(
            (d.get("vector_memory") or {}).get("indexed_chats", 0)
            + (d.get("vector_memory") or {}).get("indexed_artifacts", 0)
        )
        if isinstance(d.get("vector_memory"), dict)
        else 0,
    ),
    AgySensorDescription(
        key="vector_learned_lessons",
        translation_key="vector_learned_lessons",
        name="Vector Learned Lessons",
        native_unit_of_measurement="lessons",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:brain",
        source="health",
        value_fn=lambda d: int((d.get("vector_memory") or {}).get("learned_lessons", 0))
        if isinstance(d.get("vector_memory"), dict)
        else 0,
    ),
    AgySensorDescription(
        key="needs_input_count",
        translation_key="needs_input_count",
        name="Needs Input Count",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:chat-alert-outline",
        source="health",
        value_fn=lambda d: int(d.get("needs_input_count") or (1 if d.get("waiting_for_user") else 0)),
    ),
    AgySensorDescription(
        key="active_agents_summary",
        translation_key="active_agents_summary",
        name="Active Agents Summary",
        icon="mdi:text-short",
        source="health",
        value_fn=lambda d: str(d.get("active_agents_summary") or d.get("last_task_summary") or "Idle")[:250],
    ),
)
