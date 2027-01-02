"""Sensor platform for Antigravity Headless."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import AgyHealthCoordinator, AgyQuotaCoordinator
from .sensor_descriptions import (
    CONTEXT_SENSORS,
    SENSORS,
    AgySensorDescription,
    _active_quota_field,
    _to_dt,
)
from .sensor_fleet_ops import AgyActiveGitHubRunnersSensor, AgyFleetGitHubSyncSensor

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

__all__ = [
    "CONTEXT_SENSORS",
    "SENSORS",
    "AgyHeadlessSensor",
    "AgySensorDescription",
    "_active_quota_field",
    "_to_dt",
    "async_setup_entry",
]


def _compact_subagent_stats(raw_sub: Any) -> dict[str, Any]:
    """Compact subagent stats safely without failing on malformed numbers."""
    if not isinstance(raw_sub, dict):
        return {}
    out: dict[str, Any] = {}
    for k, v in list(raw_sub.items())[:8]:
        if isinstance(v, dict):
            if not any(
                fld in v
                for fld in ("calls", "total_tokens", "totalTokens", "cost_usd", "costUsd")
            ):
                continue
            try:
                calls = int(v.get("calls") or 0)
            except (TypeError, ValueError):
                calls = 0
            try:
                tokens = int(v.get("total_tokens") or v.get("totalTokens") or 0)
            except (TypeError, ValueError):
                tokens = 0
            try:
                cost = round(float(v.get("cost_usd") or v.get("costUsd") or 0.0), 4)
            except (TypeError, ValueError):
                cost = 0.0
            out[str(k)] = {"calls": calls, "total_tokens": tokens, "cost_usd": cost}
        elif isinstance(v, (int, float, str, bool)):
            out[str(k)] = v
    return out


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    """Set up sensors from config entry."""
    runtime: AgyHeadlessRuntimeData = hass.data[DOMAIN][entry.entry_id]
    descriptions = list(SENSORS) + list(CONTEXT_SENSORS)
    entities: list[SensorEntity] = [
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
    entities.extend(
        [
            AgyActiveGitHubRunnersSensor(
                runtime.health_coordinator, entry.entry_id, runtime.device_info
            ),
            AgyFleetGitHubSyncSensor(
                runtime.health_coordinator, entry.entry_id, runtime.device_info
            ),
        ]
    )
    async_add_entities(entities)


_COMPACT_USAGE_KEYS = (
    "total_tokens",
    "input_tokens",
    "output_tokens",
    "cached_tokens",
    "total_cost_usd",
    "cost_usd",
    "usd",
    "requests",
    "sessions",
    "days",
    "totalTokens",
    "inputTokens",
    "outputTokens",
    "costUsd",
    "calls",
    "conversationsCount",
)


def _compact_usage_bucket(obj: Any) -> dict[str, Any]:
    if not isinstance(obj, dict):
        return {}
    out: dict[str, Any] = {
        k: obj[k]
        for k in _COMPACT_USAGE_KEYS
        if k in obj and isinstance(obj[k], (int, float, str, bool))
    }
    for sub_key in ("account", "session"):
        sub = obj.get(sub_key)
        if isinstance(sub, dict):
            nested = {
                k: sub[k]
                for k in _COMPACT_USAGE_KEYS
                if k in sub and isinstance(sub[k], (int, float, str, bool))
            }
            if nested:
                out[sub_key] = nested
    return out


def _trim_top_items(items: Any, limit: int = 5) -> list[Any]:
    if not isinstance(items, list):
        return []
    out: list[Any] = []
    for item in items[:limit]:
        if isinstance(item, dict):
            out.append(
                {
                    str(k): v
                    for k, v in item.items()
                    if isinstance(v, (int, float, str, bool))
                }
            )
        elif isinstance(item, (int, float, str, bool)):
            out.append(item)
    return out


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
                    in (
                        "unknown",
                        "unavailable",
                        "none",
                        "null",
                        "n/a",
                        "antigravity",
                    )
                )
            }
        if self.entity_description.key == "agents_running":
            raw_hw = data.get("hardware")
            hw: dict[str, Any] = raw_hw if isinstance(raw_hw, dict) else {}
            attrs: dict[str, Any] = {
                "running": bool(data.get("running", False)),
                "reachable": bool(data.get("reachable", False)),
                "remote_control_active": bool(data.get("remote_control_active", False)),
            }
            for hw_key in (
                "cpu_load_pct",
                "ram_free_mb",
                "ram_used_pct",
                "disk_free_gb",
                "battery_pct",
                "thermal_c",
            ):
                if hw.get(hw_key) is not None:
                    attrs[hw_key] = hw[hw_key]
            return attrs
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
                    in (
                        "unknown",
                        "unavailable",
                        "none",
                        "null",
                        "n/a",
                        "antigravity",
                    )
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
                "subagent_stats": _compact_subagent_stats(data.get("subagent_stats")),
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
                    in (
                        "unknown",
                        "unavailable",
                        "none",
                        "null",
                        "n/a",
                        "antigravity",
                    )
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
                    in (
                        "unknown",
                        "unavailable",
                        "none",
                        "null",
                        "n/a",
                        "antigravity",
                    )
                )
            }
        if self.entity_description.key == "cost_today_usd":
            accounts_usage = data.get("accounts_usage")
            return {
                "cost_30d_usd": data.get("cost_30d_usd")
                if data.get("cost_30d_usd") is not None
                else 0.0,
                "cost_session_quota_pct": (
                    data.get("cost_session_quota_pct")
                    if data.get("cost_session_quota_pct") is not None
                    else 0.0
                ),
                "accounts_usage_count": (
                    len(accounts_usage) if isinstance(accounts_usage, dict) else 0
                ),
                "usage_7d": _compact_usage_bucket(data.get("usage_7d")),
                "usage_30d": _compact_usage_bucket(data.get("usage_30d")),
                "top_models": _trim_top_items(data.get("top_models"), 5),
                "top_projects": _trim_top_items(data.get("top_projects"), 5),
            }
        if self.entity_description.key == "today_tokens":
            return {
                "usage_7d": _compact_usage_bucket(data.get("usage_7d")),
                "usage_30d": _compact_usage_bucket(data.get("usage_30d")),
                "top_models": _trim_top_items(data.get("top_models"), 5),
                "top_projects": _trim_top_items(data.get("top_projects"), 5),
                "subagent_stats": _compact_subagent_stats(data.get("subagent_stats")),
            }
        return None
