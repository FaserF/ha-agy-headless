"""Unified OS & system package UpdateEntity for Antigravity Headless nodes."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.update import UpdateEntity, UpdateEntityFeature
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import AgyHealthCoordinator

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

UP_TO_DATE_LABEL = "Up to date"
_SOURCE_LABELS: tuple[tuple[str, str], ...] = (
    ("apt", "APT"),
    ("pip", "pip"),
    ("npm", "npm"),
    ("tool", "CLI"),
)


def _format_source_breakdown(sources: dict[str, Any]) -> str:
    parts = [
        f"{label}: {int(sources.get(key) or 0)}"
        for key, label in _SOURCE_LABELS
        if int(sources.get(key) or 0) > 0
    ]
    return ", ".join(parts)


def _render_fallback_changelog(os_updates: dict[str, Any]) -> str:
    updates = list(os_updates.get("updates") or [])
    if not updates:
        return "All system packages are up to date."
    lines = ["| Source | Package | Current | Latest |", "| --- | --- | --- | --- |"]
    for item in updates[:100]:
        if isinstance(item, dict):
            lines.append(
                f"| `{item.get('source', '?')}` | `{item.get('name', '?')}` "
                f"| `{item.get('current', '?')}` | `{item.get('latest', '?')}` |"
            )
    if len(updates) > 100:
        lines.append(f"| _… and {len(updates) - 100} more_ | — | — | — |")
    return "\n".join(lines)


class AgyOsUpdateEntity(CoordinatorEntity[AgyHealthCoordinator], UpdateEntity):
    """Single UpdateEntity per node bundling APT, pip venv, npm global, and CLI tool updates."""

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

    @property
    def available(self) -> bool:
        """Keep entity available whenever coordinator data exists."""
        return bool(super().available or self.coordinator.data)

    @property
    def installed_version(self) -> str:
        """Return stable baseline label so zero-update states stay cleanly off."""
        return UP_TO_DATE_LABEL

    @property
    def latest_version(self) -> str:
        """Return 'Up to date' when 0 pending, else '<N> updates (<hash6>)' for HA Skip."""
        info = self._os_data()
        pending = int(info.get("pending_count") or len(info.get("updates") or []))
        if pending <= 0:
            return UP_TO_DATE_LABEL
        label = str(info.get("latest_version") or "").strip()
        if label and label != UP_TO_DATE_LABEL:
            return label
        fp = str(info.get("fingerprint") or "").strip()
        noun = "update" if pending == 1 else "updates"
        return f"{pending} {noun} ({fp})" if fp else f"{pending} {noun}"

    def version_is_newer(self, latest_version: str, installed_version: str) -> bool:
        """Treat any non-'Up to date' fingerprint label as a newer update set."""
        return bool(
            latest_version
            and latest_version != UP_TO_DATE_LABEL
            and latest_version != installed_version
        )

    @property
    def release_summary(self) -> str | None:
        """Return short breakdown when updates are pending, None when up to date."""
        info = self._os_data()
        pending = int(info.get("pending_count") or len(info.get("updates") or []))
        if pending <= 0:
            return None
        breakdown = _format_source_breakdown(info.get("sources") or {})
        noun = "update" if pending == 1 else "updates"
        return (
            f"{pending} {noun} ({breakdown})"
            if breakdown
            else f"{pending} {noun} pending"
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose structured pending update details, sources, warnings, and install history."""
        info = self._os_data()
        updates = list(info.get("updates") or [])
        return {
            "pending_count": int(info.get("pending_count") or len(updates)),
            "fingerprint": info.get("fingerprint") or "",
            "sources": info.get("sources") or {},
            "checked_at": info.get("checked_at") or 0.0,
            "os_name": info.get("os_name") or "",
            "warnings": list(info.get("warnings") or []),
            "last_install": info.get("last_install") or {},
            "updates": updates,
        }

    async def async_release_notes(self) -> str | None:
        """Return Markdown changelog grouped by package source."""
        info = self._os_data()
        md = str(info.get("changelog_md") or "").strip()
        if md:
            return md
        return _render_fallback_changelog(info)

    async def async_install(
        self, version: str | None, backup: bool, **kwargs: Any
    ) -> None:
        """Trigger silent in-place OS & system package upgrades on the target node."""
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
