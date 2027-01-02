"""On-demand Supervisor add-on start, activity tracking, and idle auto-stop."""

from __future__ import annotations

import asyncio
import logging
import time
from typing import TYPE_CHECKING, Any

import voluptuous as vol
from homeassistant.core import HomeAssistant

from .const import (
    CONF_AUTO_WAKE_ON_DISPATCH,
    CONF_IDLE_STOP_ENABLED,
    CONF_IDLE_STOP_MINUTES,
    CONF_KEEP_AWAKE,
    CONF_ON_DEMAND_ENABLED,
    CONF_START_TIMEOUT_SECONDS,
    CONF_STARTUP_GRACE_MINUTES,
    DEFAULT_AUTO_WAKE_ON_DISPATCH,
    DEFAULT_IDLE_STOP_ENABLED,
    DEFAULT_IDLE_STOP_MINUTES,
    DEFAULT_KEEP_AWAKE,
    DEFAULT_ON_DEMAND_ENABLED,
    DEFAULT_START_TIMEOUT_SECONDS,
    DEFAULT_STARTUP_GRACE_MINUTES,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
)
from .exceptions import CannotConnectError

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)


def get_on_demand_config(
    hass: HomeAssistant, entry_id: str | None = None
) -> dict[str, Any]:
    """Read merged on-demand & idle auto-stop settings for a config entry."""
    defaults: dict[str, Any] = {
        CONF_ON_DEMAND_ENABLED: DEFAULT_ON_DEMAND_ENABLED,
        CONF_IDLE_STOP_ENABLED: DEFAULT_IDLE_STOP_ENABLED,
        CONF_IDLE_STOP_MINUTES: DEFAULT_IDLE_STOP_MINUTES,
        CONF_STARTUP_GRACE_MINUTES: DEFAULT_STARTUP_GRACE_MINUTES,
        CONF_START_TIMEOUT_SECONDS: DEFAULT_START_TIMEOUT_SECONDS,
        CONF_KEEP_AWAKE: DEFAULT_KEEP_AWAKE,
        CONF_AUTO_WAKE_ON_DISPATCH: DEFAULT_AUTO_WAKE_ON_DISPATCH,
    }
    ce = getattr(hass, "config_entries", None)
    if ce is None or not entry_id:
        return defaults
    entry = ce.async_get_entry(entry_id)
    if entry is None:
        return defaults
    merged = {**(getattr(entry, "data", {}) or {}), **(getattr(entry, "options", {}) or {})}
    return {
        CONF_ON_DEMAND_ENABLED: bool(
            merged.get(CONF_ON_DEMAND_ENABLED, DEFAULT_ON_DEMAND_ENABLED)
        ),
        CONF_IDLE_STOP_ENABLED: bool(
            merged.get(CONF_IDLE_STOP_ENABLED, DEFAULT_IDLE_STOP_ENABLED)
        ),
        CONF_IDLE_STOP_MINUTES: max(
            1, int(merged.get(CONF_IDLE_STOP_MINUTES, DEFAULT_IDLE_STOP_MINUTES))
        ),
        CONF_STARTUP_GRACE_MINUTES: max(
            0,
            int(merged.get(CONF_STARTUP_GRACE_MINUTES, DEFAULT_STARTUP_GRACE_MINUTES)),
        ),
        CONF_START_TIMEOUT_SECONDS: max(
            15,
            int(merged.get(CONF_START_TIMEOUT_SECONDS, DEFAULT_START_TIMEOUT_SECONDS)),
        ),
        CONF_KEEP_AWAKE: bool(merged.get(CONF_KEEP_AWAKE, DEFAULT_KEEP_AWAKE)),
        CONF_AUTO_WAKE_ON_DISPATCH: bool(
            merged.get(CONF_AUTO_WAKE_ON_DISPATCH, DEFAULT_AUTO_WAKE_ON_DISPATCH)
        ),
    }


def is_addon_runtime(rt: Any) -> bool:
    """Return True if runtime manages a local HA Supervisor add-on."""
    return getattr(rt, "instance_type", None) == INSTANCE_TYPE_ADDON


def is_addon_sleeping(rt: Any) -> bool:
    """Return True when an on-demand add-on is currently stopped/sleeping."""
    h = (getattr(rt.health_coordinator, "data", None) or {}) if hasattr(rt, "health_coordinator") else {}
    state = str(h.get("state") or "").lower()
    return bool(h.get("on_demand_sleeping")) or state in {"sleeping", "sleeping_idle"}


def find_addon_runtime(
    hass: HomeAssistant, node_id: str
) -> tuple[str, AgyHeadlessRuntimeData] | None:
    """Locate an add-on runtime matching entry_id, device name, node name, or slug."""
    needle = node_id.strip().lower()
    if not needle:
        return None
    for eid, rt in list(hass.data.get(DOMAIN, {}).items()):
        if str(eid).startswith("_") or not is_addon_runtime(rt):
            continue
        dev = getattr(rt, "device_info", None)
        dev_name = str(
            (dev.get("name") if isinstance(dev, dict) else getattr(dev, "name", "")) or ""
        ).lower()
        h = (getattr(rt.health_coordinator, "data", None) or {}) if hasattr(rt, "health_coordinator") else {}
        node = str(h.get("node") or "").lower()
        slug = str(getattr(rt.client, "_addon_slug", "") or "").lower()
        if needle in {str(eid).lower(), dev_name, node, slug, "antigravity-headless", "ha"}:
            return str(eid), rt
    if len(needle) >= 3:
        matches: list[tuple[str, AgyHeadlessRuntimeData]] = []
        for eid, rt in list(hass.data.get(DOMAIN, {}).items()):
            if str(eid).startswith("_") or not is_addon_runtime(rt):
                continue
            dev_info = getattr(rt, "device_info", None)
            dev_name = str(
                (dev_info.get("name") if isinstance(dev_info, dict) else getattr(dev_info, "name", ""))
                or ""
            ).lower()
            slug = str(getattr(rt.client, "_addon_slug", "") or "").lower()
            if (dev_name and needle in dev_name) or (slug and needle in slug):
                matches.append((str(eid), rt))
        if len(matches) == 1:
            return matches[0]
    return None


def _get_entry_lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    """Return per-entry asyncio.Lock serializing add-on start and stop calls."""
    locks: dict[str, asyncio.Lock] = hass.data.setdefault(DOMAIN, {}).setdefault(
        "_on_demand_locks", {}
    )
    lock = locks.get(entry_id)
    if lock is None:
        lock = asyncio.Lock()
        locks[entry_id] = lock
    return lock


async def async_ensure_addon_running(
    hass: HomeAssistant,
    entry_id: str,
    rt: AgyHeadlessRuntimeData,
    *,
    wait_ready: bool = True,
    timeout_seconds: int | None = None,
    reason: str = "on_demand",
) -> dict[str, Any]:
    """Start the Supervisor add-on on demand if stopped and mark activity."""
    async with _get_entry_lock(hass, entry_id):
        cfg = get_on_demand_config(hass, entry_id)
        timeout = int(
            timeout_seconds if timeout_seconds is not None else cfg[CONF_START_TIMEOUT_SECONDS]
        )
        res = await rt.client.async_start_addon(wait_ready=wait_ready, timeout_seconds=timeout)
        ok = not (isinstance(res, dict) and res.get("ok") is False)
        if ok:
            hc = rt.health_coordinator
            if hasattr(hc, "mark_started"):
                hc.mark_started()
            if hasattr(hc, "mark_activity"):
                hc.mark_activity()
            await hc.async_refresh()
            hass.bus.async_fire(
                f"{DOMAIN}_addon_started",
                {"entry_id": entry_id, "reason": reason, **res},
            )
        return {**res, "ok": ok, "entry_id": entry_id, "reason": reason}


async def async_stop_addon_node(
    hass: HomeAssistant,
    entry_id: str,
    rt: AgyHeadlessRuntimeData,
    *,
    force: bool = False,
    reason: str = "manual",
) -> dict[str, Any]:
    """Stop the Supervisor add-on cleanly (respecting busy/keep_awake unless force=True)."""
    async with _get_entry_lock(hass, entry_id):
        cfg = get_on_demand_config(hass, entry_id)
        h = rt.health_coordinator.data or {}
        if not force:
            if cfg[CONF_KEEP_AWAKE]:
                return {"ok": False, "entry_id": entry_id, "skipped": "keep_awake"}
            if bool(h.get("running")) or int(h.get("agents_running") or 0) > 0:
                return {"ok": False, "entry_id": entry_id, "skipped": "busy"}
            if int(h.get("unfinished_tasks_count") or 0) > 0 or bool(h.get("waiting_for_user")):
                return {"ok": False, "entry_id": entry_id, "skipped": "pending_work"}
        res = await rt.client.async_stop_addon()
        ok = not (isinstance(res, dict) and res.get("ok") is False)
        if ok:
            await rt.health_coordinator.async_refresh()
            hass.bus.async_fire(
                f"{DOMAIN}_addon_auto_stopped" if reason == "idle_auto_stop" else f"{DOMAIN}_addon_stopped",
                {"entry_id": entry_id, "reason": reason, **res},
            )
        return {**res, "ok": ok, "entry_id": entry_id, "reason": reason}


async def async_maybe_auto_stop_idle_addon(
    hass: HomeAssistant,
    entry_id: str,
    rt: AgyHeadlessRuntimeData,
    *,
    dry_run: bool = False,
) -> dict[str, Any] | None:
    """Stop an idle HA add-on once idle_stop_minutes and startup_grace_minutes elapsed."""
    if not is_addon_runtime(rt):
        return None
    cfg = get_on_demand_config(hass, entry_id)
    if not cfg[CONF_ON_DEMAND_ENABLED] or not cfg[CONF_IDLE_STOP_ENABLED]:
        return None
    if cfg[CONF_KEEP_AWAKE]:
        return None
    if is_addon_sleeping(rt):
        return None
    hc = rt.health_coordinator
    h = hc.data or {}
    if not h or getattr(hc, "last_update_success", True) is False:
        return None
    if str(h.get("addon_state") or "").lower() == "stopped":
        return None
    if bool(h.get("running")) or int(h.get("agents_running") or 0) > 0:
        if hasattr(hc, "mark_activity"):
            hc.mark_activity()
        return None
    if int(h.get("unfinished_tasks_count") or 0) > 0 or bool(h.get("waiting_for_user")):
        return None
    now = time.time()
    last_started = float(getattr(hc, "last_started_ts", None) or now)
    last_active = float(getattr(hc, "last_activity_ts", None) or last_started)
    grace_sec = cfg[CONF_STARTUP_GRACE_MINUTES] * 60.0
    idle_sec = cfg[CONF_IDLE_STOP_MINUTES] * 60.0
    if (now - last_started) < grace_sec:
        return None
    if (now - last_active) < idle_sec:
        return None
    act: dict[str, Any] = {
        "entry_id": entry_id,
        "runtime": "agy",
        "kind": "idle_auto_stop",
        "idle_minutes": round((now - last_active) / 60.0, 1),
        "dry_run": dry_run,
    }
    if not dry_run:
        try:
            res = await async_stop_addon_node(
                hass, entry_id, rt, force=False, reason="idle_auto_stop"
            )
            act.update(res)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Idle auto-stop failed for %s: %s", entry_id, err)
            act["ok"] = False
            act["error"] = str(err)
    return act


def on_demand_options_schema_fields(defaults: dict[str, Any]) -> dict[Any, Any]:
    """Return voluptuous schema fields for on-demand & idle auto-stop options."""
    return {
        vol.Optional(
            CONF_ON_DEMAND_ENABLED,
            default=bool(defaults.get(CONF_ON_DEMAND_ENABLED, DEFAULT_ON_DEMAND_ENABLED)),
        ): bool,
        vol.Optional(
            CONF_IDLE_STOP_ENABLED,
            default=bool(defaults.get(CONF_IDLE_STOP_ENABLED, DEFAULT_IDLE_STOP_ENABLED)),
        ): bool,
        vol.Optional(
            CONF_IDLE_STOP_MINUTES,
            default=int(defaults.get(CONF_IDLE_STOP_MINUTES, DEFAULT_IDLE_STOP_MINUTES)),
        ): vol.All(vol.Coerce(int), vol.Range(min=1, max=1440)),
        vol.Optional(
            CONF_STARTUP_GRACE_MINUTES,
            default=int(
                defaults.get(CONF_STARTUP_GRACE_MINUTES, DEFAULT_STARTUP_GRACE_MINUTES)
            ),
        ): vol.All(vol.Coerce(int), vol.Range(min=0, max=60)),
        vol.Optional(
            CONF_START_TIMEOUT_SECONDS,
            default=int(
                defaults.get(CONF_START_TIMEOUT_SECONDS, DEFAULT_START_TIMEOUT_SECONDS)
            ),
        ): vol.All(vol.Coerce(int), vol.Range(min=15, max=300)),
        vol.Optional(
            CONF_AUTO_WAKE_ON_DISPATCH,
            default=bool(
                defaults.get(CONF_AUTO_WAKE_ON_DISPATCH, DEFAULT_AUTO_WAKE_ON_DISPATCH)
            ),
        ): bool,
        vol.Optional(
            CONF_KEEP_AWAKE,
            default=bool(defaults.get(CONF_KEEP_AWAKE, DEFAULT_KEEP_AWAKE)),
        ): bool,
    }


async def start_addon_via_supervisor(
    client: Any, *, wait_ready: bool = True, timeout_seconds: int = 90
) -> dict[str, Any]:
    """Start the local HA Supervisor add-on and optionally wait until /status responds."""
    if client._instance_type != INSTANCE_TYPE_ADDON or client._hass is None:
        return {"ok": False, "error": "not_supervisor_addon"}
    info = await client._hassio_addon_info()
    if str(info.get("state") or "").lower() == "started":
        return {"ok": True, "already_running": True, "slug": client._addon_slug}
    from homeassistant.components import hassio

    get_client = getattr(hassio, "get_supervisor_client", None)
    if not callable(get_client):
        return {"ok": False, "error": "supervisor_client_unavailable"}
    sup = get_client(client._hass)
    try:
        await sup.addons.start_addon(client._addon_slug)
    except Exception as err:
        low = str(err).lower()
        if "already running" not in low and "started" not in low:
            raise CannotConnectError(
                f"start_addon({client._addon_slug}) failed: {err}"
            ) from err
    ready = not wait_ready
    if wait_ready:
        deadline = asyncio.get_running_loop().time() + max(10, int(timeout_seconds))
        while asyncio.get_running_loop().time() < deadline:
            try:
                if hasattr(client, "async_get_health"):
                    await client.async_get_health()
                    ready = True
                    break
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Waiting for add-on health %s: %s", client._addon_slug, err)
            await asyncio.sleep(2)
    return {
        "ok": ready,
        "started": True,
        "ready": ready,
        "slug": client._addon_slug,
    }


async def stop_addon_via_supervisor(client: Any) -> dict[str, Any]:
    """Stop the local HA Supervisor add-on cleanly via SupervisorClient."""
    if client._instance_type != INSTANCE_TYPE_ADDON or client._hass is None:
        return {"ok": False, "error": "not_supervisor_addon"}
    info = await client._hassio_addon_info()
    if str(info.get("state") or "").lower() == "stopped":
        return {"ok": True, "already_stopped": True, "slug": client._addon_slug}
    from homeassistant.components import hassio

    get_client = getattr(hassio, "get_supervisor_client", None)
    if not callable(get_client):
        return {"ok": False, "error": "supervisor_client_unavailable"}
    sup = get_client(client._hass)
    try:
        await sup.addons.stop_addon(client._addon_slug)
    except Exception as err:
        low = str(err).lower()
        if "not running" not in low and "stopped" not in low:
            raise CannotConnectError(
                f"stop_addon({client._addon_slug}) failed: {err}"
            ) from err
    return {"ok": True, "stopped": True, "slug": client._addon_slug}
