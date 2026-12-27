"""Unified OS & system package UpdateEntity for Antigravity Headless nodes."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.update import UpdateEntity, UpdateEntityFeature
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import AgyHealthCoordinator
from .faserf_update.system_updates import (
    compute_system_fingerprint,
    compute_system_metadata,
    count_by_source,
    format_source_breakdown,
    format_system_version_labels,
    is_major_bump,
    render_system_changelog_markdown,
    split_actionable_and_advisory,
)

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

UP_TO_DATE_LABEL = "Up to date"


def _collect_updates(
    info: dict[str, Any],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Split node payload into (actionable, advisory) updates cleanly across versions."""
    raw_actionable = list(info.get("updates") or [])
    raw_advisory = list(info.get("advisory_updates") or [])
    combined: list[dict[str, Any]] = []
    seen: set[tuple[str, str]] = set()
    for item in (*raw_actionable, *raw_advisory):
        if not isinstance(item, dict):
            continue
        key = (str(item.get("source") or ""), str(item.get("name") or ""))
        if key not in seen:
            seen.add(key)
            combined.append(dict(item))
    return split_actionable_and_advisory(combined, include_advisory=False)


class AgyOsUpdateEntity(CoordinatorEntity[AgyHealthCoordinator], UpdateEntity):
    """Single UpdateEntity per node bundling APT, npm global, CLI tools (+ advisory pip)."""

    _attr_has_entity_name = True
    _attr_name = "System & Packages"
    _attr_title = "OS & System Packages"
    _attr_icon = "mdi:package-up"
    _attr_supported_features = (
        UpdateEntityFeature.INSTALL
        | UpdateEntityFeature.RELEASE_NOTES
        | UpdateEntityFeature.PROGRESS
    )

    def __init__(self, runtime: AgyHeadlessRuntimeData, entry_id: str) -> None:
        super().__init__(runtime.health_coordinator)
        self._runtime = runtime
        self._attr_unique_id = f"{entry_id}_os_system_update"
        self._attr_device_info = runtime.device_info

    def _os_data(self) -> dict[str, Any]:
        raw = (self.coordinator.data or {}).get("os_updates")
        return raw if isinstance(raw, dict) else {}

    def _labels(self) -> tuple[str, str]:
        info = self._os_data()
        actionable, advisory = _collect_updates(info)
        fp = str(info.get("fingerprint") or "") or compute_system_fingerprint(
            actionable
        )
        return format_system_version_labels(
            str(info.get("os_name") or ""),
            actionable,
            fingerprint=fp,
            advisory_count=len(advisory),
        )

    @property
    def available(self) -> bool:
        """Keep entity available whenever coordinator data exists."""
        return bool(super().available or self.coordinator.data)

    @property
    def installed_version(self) -> str:
        """Return '<OS> (current)' when 0 actionable pending, else '<N> outdated'."""
        return self._labels()[0]

    @property
    def latest_version(self) -> str:
        """Return '<OS> (current)' when 0 pending, else source breakdown + ' · #<fp>'."""
        return self._labels()[1]

    def version_is_newer(self, latest_version: str, installed_version: str) -> bool:
        """Return True only when actionable updates are pending."""
        if not latest_version or latest_version == installed_version:
            return False
        if latest_version.endswith("(current)"):
            return False
        return True

    @property
    def release_summary(self) -> str | None:
        """Return concise actionable + advisory summary, or None when clean."""
        info = self._os_data()
        actionable, advisory = _collect_updates(info)
        if not actionable and not advisory:
            return None
        parts: list[str] = []
        if actionable:
            breakdown = format_source_breakdown(actionable)
            parts.append(
                f"{len(actionable)} actionable ({breakdown})"
                if breakdown
                else f"{len(actionable)} actionable"
            )
        if advisory:
            parts.append(f"{len(advisory)} advisory (pip dev venv)")
        meta = compute_system_metadata(actionable, advisory)
        if meta["major_count"] > 0:
            parts.append(f"⚠ {meta['major_count']} major")
        if meta["reboot_required"]:
            parts.append("↻ reboot")
        return " · ".join(parts)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose structured actionable + advisory updates, flags, and history."""
        info = self._os_data()
        actionable, advisory = _collect_updates(info)
        fp = compute_system_fingerprint(actionable)
        meta = compute_system_metadata(actionable, advisory)
        return {
            "pending_count": len(actionable),
            "actionable_count": len(actionable),
            "advisory_count": len(advisory),
            "major_count": meta["major_count"],
            "reboot_required": meta["reboot_required"],
            "confirm_required": meta["confirm_required"],
            "fingerprint": fp,
            "sources": count_by_source(actionable),
            "advisory_sources": count_by_source(advisory),
            "checked_at": info.get("checked_at") or 0.0,
            "os_name": info.get("os_name") or "",
            "warnings": list(info.get("warnings") or []),
            "last_install": info.get("last_install") or {},
            "updates": actionable,
            "advisory_updates": advisory,
        }

    async def async_release_notes(self) -> str | None:
        """Return compact collapsible Markdown changelog via faserf-update-core."""
        info = self._os_data()
        actionable, advisory = _collect_updates(info)
        return render_system_changelog_markdown(
            (*actionable, *advisory),
            warnings=list(info.get("warnings") or []),
            os_name=str(info.get("os_name") or ""),
        )

    async def async_install(
        self, version: str | None, backup: bool, **kwargs: Any
    ) -> None:
        """Trigger silent in-place upgrades for actionable OS & package updates."""
        self._attr_in_progress = True
        if getattr(self, "hass", None) is not None:
            self.async_write_ha_state()
        try:
            resp = await self._runtime.client.async_install_os_updates()
            if isinstance(self.coordinator.data, dict) and isinstance(resp, dict):
                self.coordinator.data["os_updates"] = {
                    k: v for k, v in resp.items() if k != "ok"
                }
            if hasattr(self._runtime.health_coordinator, "async_refresh"):
                await self._runtime.health_coordinator.async_refresh()
            if isinstance(resp, dict) and resp.get("ok") is False:
                last_err = (resp.get("last_install") or {}).get("error") or resp.get(
                    "error"
                )
                raise HomeAssistantError(
                    f"OS & package upgrade finished with errors: {last_err or 'unknown error'}"
                )
        finally:
            self._attr_in_progress = False
            if getattr(self, "hass", None) is not None:
                self.async_write_ha_state()
