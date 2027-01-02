"""Configurable Gemini quota-reset watcher (public keyless JSON APIs, zero scraping)."""

from __future__ import annotations

import logging
import time
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import HassJob, HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.helpers.storage import Store

from .const import (
    CONF_QUOTA_RESET_INCLUDE_FREE,
    CONF_QUOTA_RESET_INTERVAL_HOURS,
    CONF_QUOTA_RESET_PROVIDER,
    CONF_QUOTA_RESET_WATCHER_ENABLED,
    DEFAULT_QUOTA_RESET_INCLUDE_FREE,
    DEFAULT_QUOTA_RESET_INTERVAL_HOURS,
    DEFAULT_QUOTA_RESET_PROVIDER,
    DEFAULT_QUOTA_RESET_STARTUP_DELAY_SECONDS,
    DEFAULT_QUOTA_RESET_WATCHER_ENABLED,
    DOMAIN,
)
from .quota_reset_sync import SyncResetDetector

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)

AGYRESETS_URL = "https://agyresets.com/api/v1/resets"
GEMINIRESET_URL = "https://geminireset.com/api/v1/status.json"
API_CREDITS = (
    "Data provided by AGY Resets (https://agyresets.com) "
    "and GeminiReset (https://geminireset.com)"
)
EVENT_QUOTA_RESET_DETECTED = f"{DOMAIN}_quota_reset_detected"
STORAGE_KEY = f"{DOMAIN}.quota_reset_watcher"
STORAGE_VERSION = 1


def _read_watcher_options(hass: HomeAssistant) -> dict[str, Any]:
    entries = getattr(hass, "config_entries", None)
    opts: dict[str, Any] = {}
    reset_keys = (
        CONF_QUOTA_RESET_WATCHER_ENABLED,
        CONF_QUOTA_RESET_INTERVAL_HOURS,
        CONF_QUOTA_RESET_INCLUDE_FREE,
        CONF_QUOTA_RESET_PROVIDER,
    )
    if entries is not None:
        for entry in entries.async_entries(DOMAIN):
            entry_opts = entry.options or {}
            if not opts:
                opts = {**(entry.data or {}), **entry_opts}
            # Prefer explicit per-entry options so secondary nodes can override defaults.
            if any(k in entry_opts for k in reset_keys):
                for key in reset_keys:
                    if key in entry_opts:
                        opts[key] = entry_opts[key]
                break
    hours = max(1, min(48, int(opts.get(CONF_QUOTA_RESET_INTERVAL_HOURS, DEFAULT_QUOTA_RESET_INTERVAL_HOURS))))
    provider = str(opts.get(CONF_QUOTA_RESET_PROVIDER) or DEFAULT_QUOTA_RESET_PROVIDER).lower()
    if provider not in ("auto", "agyresets", "geminireset"):
        provider = "auto"
    return {
        "enabled": bool(opts.get(CONF_QUOTA_RESET_WATCHER_ENABLED, DEFAULT_QUOTA_RESET_WATCHER_ENABLED)),
        "interval_hours": hours,
        "include_free": bool(opts.get(CONF_QUOTA_RESET_INCLUDE_FREE, DEFAULT_QUOTA_RESET_INCLUDE_FREE)),
        "provider": provider,
    }


def parse_agyresets_payload(payload: dict[str, Any]) -> dict[str, Any] | None:
    """Extract reset + X/Twitter post metadata from agyresets.com/api/v1/resets."""
    items = payload.get("data")
    if not isinstance(items, list) or not items:
        return None
    top = items[0]
    if not isinstance(top, dict) or not top.get("id"):
        return None
    models = top.get("models")
    models_list = [str(m).lower() for m in models] if isinstance(models, list) else []
    plans = top.get("plans")
    plans_list = [str(p).lower() for p in plans] if isinstance(plans, list) else []
    raw_src = top.get("source")
    src: dict[str, Any] = raw_src if isinstance(raw_src, dict) else {}
    echoes = [
        {"author": str(s.get("author") or ""), "url": str(s.get("url") or "")}
        for s in (top.get("sources") or [])
        if isinstance(s, dict) and s.get("url")
    ]
    return {
        "reset_id": str(top["id"]),
        "provider": "agyresets.com",
        "provider_url": "https://agyresets.com",
        "title": "Gemini quota reset announced",
        "summary": str(top.get("text") or "").strip()[:500],
        "announced_at": str(top.get("announced_at") or ""),
        "trigger": str(top.get("trigger") or ""),
        "models": models_list or ["gemini"],
        "plans": ", ".join(plans_list) if plans_list else "unspecified",
        "source_url": str(src.get("url") or "https://agyresets.com/"),
        "source_author": str(src.get("author") or ""),
        "source_post_id": str(top["id"]),
        "echo_sources": echoes,
        "credits": API_CREDITS,
    }


def parse_geminireset_payload(payload: dict[str, Any]) -> dict[str, Any] | None:
    """Extract reset + X/Twitter post metadata from geminireset.com/api/v1/status.json."""
    top = payload.get("last_reset")
    if not isinstance(top, dict) or not top.get("id"):
        return None
    models = top.get("models")
    models_list = [str(m).lower() for m in models] if isinstance(models, list) else []
    raw_src = top.get("source")
    src: dict[str, Any] = raw_src if isinstance(raw_src, dict) else {}
    return {
        "reset_id": str(top["id"]),
        "provider": "geminireset.com",
        "provider_url": "https://geminireset.com",
        "title": str(top.get("title") or "Gemini quota reset announced"),
        "summary": str(top.get("summary") or "").strip()[:500],
        "announced_at": str(top.get("posted_at") or ""),
        "trigger": str(top.get("trigger") or ""),
        "models": models_list or ["gemini"],
        "plans": str(top.get("plans") or "Everyone"),
        "source_url": str(
            src.get("url") or top.get("page") or "https://geminireset.com/"
        ),
        "source_author": str(src.get("author") or ""),
        "source_post_id": str(src.get("id") or top["id"]),
        "echo_sources": [],
        "credits": API_CREDITS,
    }


def _should_skip_free_tier(plans_text: str, *, include_free_opt: bool = True) -> bool:
    """Return True if Free tier should be skipped by user option or paid-only notice."""
    if not include_free_opt:
        return True
    low = (plans_text or "").strip().lower()
    if not low or any(tok in low for tok in ("everyone", "all", "unspecified", "free")):
        return False
    return any(tok in low for tok in ("pro", "ultra", "paid", "plus"))


def _is_free_account(info: dict[str, Any]) -> bool:
    raw = f"{info.get('plan_tier') or ''} {info.get('subscription') or ''} {info.get('plan') or ''}".lower()
    return "free" in raw and not any(
        tok in raw for tok in ("ultra", "pro", "plus", "trial")
    )


def apply_quota_reset_to_pool(
    pool_data: dict[str, Any], *, skip_free: bool = False
) -> tuple[list[str], list[str]]:
    """Clear Gemini quota exhaustion flags in an AccountPoolCache snapshot."""
    cleared: list[str] = []
    skipped_free: list[str] = []
    accounts = pool_data.get("accounts")
    if not isinstance(accounts, dict):
        return cleared, skipped_free
    for email, info in accounts.items():
        if not isinstance(info, dict):
            continue
        if skip_free and _is_free_account(info):
            skipped_free.append(str(email))
            continue
        if info.get("tos_healthy", True) is False:
            continue
        info["quota_exhausted"] = False
        info["gemini_exhausted"] = False
        info["gemini_rem"] = 100.0
        info["gemini_5h_pct"] = 100.0
        gw_rem = info.get("gemini_weekly_rem")
        if gw_rem is None or (isinstance(gw_rem, (int, float)) and not isinstance(gw_rem, bool) and gw_rem <= 5.0):
            info["gemini_weekly_rem"] = 100.0
        info["gemini_reset"] = None
        info["eligible"] = True
        cleared.append(str(email))
    return cleared, skipped_free


def _parse_iso_ts(value: Any) -> float:
    raw = str(value or "").strip()
    if not raw:
        return 0.0
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        dt = dt if dt.tzinfo else dt.replace(tzinfo=UTC)
        return dt.timestamp()
    except ValueError:
        return 0.0


async def async_fetch_latest_reset(
    session: aiohttp.ClientSession,
    *,
    provider: str = "auto",
) -> dict[str, Any] | None:
    """Fetch latest Gemini quota reset from configured public JSON API(s)."""
    timeout = aiohttp.ClientTimeout(total=15)
    if provider == "agyresets":
        feeds = [(AGYRESETS_URL, parse_agyresets_payload)]
    elif provider == "geminireset":
        feeds = [(GEMINIRESET_URL, parse_geminireset_payload)]
    else:
        feeds = [
            (AGYRESETS_URL, parse_agyresets_payload),
            (GEMINIRESET_URL, parse_geminireset_payload),
        ]
    candidates: list[dict[str, Any]] = []
    for url, parser in feeds:
        try:
            async with session.get(url, timeout=timeout) as resp:
                if resp.status != 200:
                    continue
                payload = await resp.json()
                if isinstance(payload, dict):
                    parsed = parser(payload)
                    if parsed is not None:
                        candidates.append(parsed)
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            _LOGGER.debug("Quota reset feed %s unavailable: %s", url, exc)
    if not candidates:
        return None
    # Pick newest announcement across queried feeds (agyresets wins ties by feed order).
    return max(candidates, key=lambda item: _parse_iso_ts(item.get("announced_at")))


def _is_recent_announcement(announced_at: str, max_age_hours: float = 24.0) -> bool:
    """Return True if an ISO announcement timestamp is within max_age_hours (or unparseable)."""
    ts = _parse_iso_ts(announced_at)
    return True if ts <= 0.0 else (time.time() - ts) <= max_age_hours * 3600.0


def _get_sync_detector(hass: HomeAssistant) -> SyncResetDetector:
    domain_data = hass.data.setdefault(DOMAIN, {})
    det = domain_data.get("_sync_reset_detector")
    if not isinstance(det, SyncResetDetector):
        det = SyncResetDetector()
        domain_data["_sync_reset_detector"] = det
    return det


async def _apply_and_refresh_runtimes(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
    *,
    skip_free: bool,
    probe_backend: bool,
    exclude_entry_id: str | None = None,
) -> tuple[list[str], list[str]]:
    cleared_all: list[str] = []
    skipped_all: list[str] = []
    seen_pools: set[int] = set()
    for eid, rt in iter_runtimes(hass, None):
        qc = getattr(rt, "quota_coordinator", None)
        pool = getattr(qc, "_account_pool", None) if qc is not None else None
        if pool is not None and id(pool) not in seen_pools:
            seen_pools.add(id(pool))
            backing = getattr(pool, "accounts", None)
            if not isinstance(backing, dict):
                backing = getattr(pool, "_accounts", None)
            if isinstance(backing, dict):
                c, s = apply_quota_reset_to_pool({"accounts": backing}, skip_free=skip_free)
                cleared_all.extend(c)
                skipped_all.extend(s)
                save_cb = getattr(qc, "_save_pool_cb", None)
                if callable(save_cb):
                    await save_cb()
        if exclude_entry_id and str(eid) == str(exclude_entry_id):
            continue
        if probe_backend:
            client = getattr(rt, "client", None)
            if client is not None and hasattr(client, "async_force_quota_probe"):
                try:
                    await client.async_force_quota_probe()
                except Exception as exc:
                    _LOGGER.debug("Quota probe after reset skipped: %s", exc)
        if qc is not None and hasattr(qc, "async_force_refresh"):
            await qc.async_force_refresh()
    return sorted(set(cleared_all)), sorted(set(skipped_all))


async def async_check_and_apply_quota_reset(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
    *,
    force_apply: bool = False,
) -> dict[str, Any]:
    """Check public reset feed once; if new reset detected, clear Gemini quotas & fire event."""
    cfg = _read_watcher_options(hass)
    if not cfg["enabled"] and not force_apply:
        return {"ok": True, "reset_detected": False, "skipped": "disabled"}

    session = async_get_clientsession(hass)
    latest = await async_fetch_latest_reset(session, provider=cfg["provider"])
    if latest is None:
        return {"ok": False, "error": "feeds_unavailable", "reset_detected": False}

    store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    state = await store.async_load() or {}
    last_seen = str(state.get("last_reset_id") or "")
    reset_id = latest["reset_id"]
    if not force_apply and last_seen == reset_id:
        return {
            "ok": True,
            "reset_detected": False,
            "reset_id": reset_id,
            "provider": latest["provider"],
        }
    if (
        not force_apply
        and not last_seen
        and not _is_recent_announcement(str(latest.get("announced_at") or ""))
    ):
        await store.async_save(
            {**state, "last_reset_id": reset_id, "last_announced_at": latest["announced_at"]}
        )
        return {"ok": True, "reset_detected": False, "reason": "initial_baseline_stale"}

    models = latest.get("models") or []
    is_gemini = not models or any("gemini" in str(m).lower() for m in models)
    if not is_gemini and not force_apply:
        await store.async_save({**state, "last_reset_id": reset_id})
        return {"ok": True, "reset_detected": False, "reason": "non_gemini_reset"}

    skip_free = _should_skip_free_tier(
        str(latest.get("plans") or ""), include_free_opt=cfg["include_free"]
    )
    cleared, skipped = await _apply_and_refresh_runtimes(
        hass, iter_runtimes, skip_free=skip_free, probe_backend=True
    )
    now_ts = time.time()
    det = _get_sync_detector(hass)
    det.mark_alert(now_ts)
    await store.async_save(
        {
            **state,
            "last_reset_id": reset_id,
            "last_announced_at": latest["announced_at"],
            "last_api_alert_ts": now_ts,
            **det.export_state(),
        }
    )
    event_payload = {
        **latest,
        "detection_source": "external_api",
        "accounts_cleared": cleared,
        "skipped_free": skipped,
        "free_included": not skip_free,
    }
    hass.bus.async_fire(EVENT_QUOTA_RESET_DETECTED, event_payload)
    _LOGGER.info(
        "Gemini quota reset detected (%s via %s by %s); cleared %d account(s), skipped %d free",
        reset_id,
        latest["provider"],
        latest["source_author"] or "unknown",
        len(cleared),
        len(skipped),
    )
    return {"ok": True, "reset_detected": True, **event_payload}


async def async_observe_cluster_quota_reset(
    hass: HomeAssistant,
    incoming_quotas: dict[str, dict[str, Any]],
    prev_pool_snapshot: dict[str, dict[str, Any]],
    *,
    now: float | None = None,
    exclude_entry_id: str | None = None,
) -> dict[str, Any] | None:
    """Detect synchronized cluster-wide jumps to ~100% Gemini quota and fire reset event."""
    cfg = _read_watcher_options(hass)
    if not cfg["enabled"]:
        return None
    det = _get_sync_detector(hass)
    store: Store[dict[str, Any]] | None = (
        Store(hass, STORAGE_VERSION, STORAGE_KEY)
        if getattr(hass, "loop", None) is not None
        else None
    )
    state: dict[str, Any] = {}
    if store is not None:
        loaded = await store.async_load()
        if isinstance(loaded, dict):
            state = loaded
            if not det.last_alert_ts:
                det.load_state(state)
    detected = det.observe(incoming_quotas, prev_pool_snapshot, now=now)
    if detected is None:
        return None
    from .services import _iter_runtimes

    cleared, skipped = await _apply_and_refresh_runtimes(
        hass,
        _iter_runtimes,
        skip_free=False,
        probe_backend=False,
        exclude_entry_id=exclude_entry_id,
    )
    if store is not None:
        await store.async_save({**state, **det.export_state()})
    event_payload = {
        **detected,
        "accounts_cleared": cleared or detected["accounts_jumped"],
        "skipped_free": skipped,
        "free_included": True,
    }
    hass.bus.async_fire(EVENT_QUOTA_RESET_DETECTED, event_payload)
    _LOGGER.info(
        "Synchronized cluster Gemini reset detected (%d/%d jumped in %dm)",
        len(detected["accounts_jumped"]),
        detected["eligible_accounts"],
        detected["window_minutes"],
    )
    return event_payload


def async_unload_quota_reset_watcher(hass: HomeAssistant) -> None:
    """Cancel scheduled quota-reset interval and startup timers."""
    domain_data = hass.data.get(DOMAIN)
    if not isinstance(domain_data, dict):
        return
    for key in (
        "_quota_reset_watcher_unsub",
        "_quota_reset_startup_unsub",
        "_quota_reset_stop_unsub",
    ):
        unsub = domain_data.pop(key, None)
        if callable(unsub):
            unsub()


def async_setup_quota_reset_watcher(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
    *,
    reschedule: bool = False,
) -> None:
    """Schedule startup check + recurring Gemini quota-reset checks once per HA instance."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if reschedule:
        async_unload_quota_reset_watcher(hass)
    elif domain_data.get("_quota_reset_watcher_unsub"):
        return
    cfg = _read_watcher_options(hass)
    if not cfg["enabled"]:
        return

    async def _tick(_now: Any) -> None:
        await async_check_and_apply_quota_reset(hass, iter_runtimes)

    async def _startup_tick(_now: Any) -> None:
        domain_data.pop("_quota_reset_startup_unsub", None)
        await async_check_and_apply_quota_reset(hass, iter_runtimes)

    domain_data["_quota_reset_watcher_unsub"] = async_track_time_interval(
        hass, _tick, timedelta(hours=cfg["interval_hours"])
    )
    try:
        startup_job = HassJob(_startup_tick, cancel_on_shutdown=True)
        domain_data["_quota_reset_startup_unsub"] = async_call_later(
            hass, DEFAULT_QUOTA_RESET_STARTUP_DELAY_SECONDS, startup_job
        )
    except Exception as exc:
        _LOGGER.debug("Quota reset startup check timer skipped: %s", exc)
    bus = getattr(hass, "bus", None)
    if bus is not None and hasattr(bus, "async_listen_once"):
        try:
            domain_data["_quota_reset_stop_unsub"] = bus.async_listen_once(
                EVENT_HOMEASSISTANT_STOP, lambda _e: async_unload_quota_reset_watcher(hass)
            )
        except Exception as exc:
            _LOGGER.debug("Quota reset stop listener skipped: %s", exc)
