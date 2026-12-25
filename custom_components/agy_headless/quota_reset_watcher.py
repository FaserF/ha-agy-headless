"""Twice-daily Antigravity Gemini quota-reset watcher (public keyless JSON APIs)."""

from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import timedelta
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store

from .const import DOMAIN

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)

AGYRESETS_URL = "https://agyresets.com/api/v1/resets"
GEMINIRESET_URL = "https://geminireset.com/api/v1/status.json"
EVENT_QUOTA_RESET_DETECTED = f"{DOMAIN}_quota_reset_detected"
STORAGE_KEY = f"{DOMAIN}.quota_reset_watcher"
STORAGE_VERSION = 1
CHECK_INTERVAL = timedelta(hours=12)


def parse_agyresets_payload(payload: dict[str, Any]) -> dict[str, Any] | None:
    """Extract the newest reset event from agyresets.com/api/v1/resets."""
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
    src = top.get("source") if isinstance(top.get("source"), dict) else {}
    return {
        "reset_id": str(top["id"]),
        "provider": "agyresets.com",
        "title": "Gemini quota reset announced",
        "summary": str(top.get("text") or "").strip()[:500],
        "announced_at": str(top.get("announced_at") or ""),
        "models": models_list or ["gemini"],
        "plans": ", ".join(plans_list) if plans_list else "unspecified",
        "source_url": str(src.get("url") or "https://agyresets.com/"),
    }


def parse_geminireset_payload(payload: dict[str, Any]) -> dict[str, Any] | None:
    """Extract the newest reset event from geminireset.com/api/v1/status.json."""
    top = payload.get("last_reset")
    if not isinstance(top, dict) or not top.get("id"):
        return None
    models = top.get("models")
    models_list = [str(m).lower() for m in models] if isinstance(models, list) else []
    src = top.get("source") if isinstance(top.get("source"), dict) else {}
    return {
        "reset_id": str(top["id"]),
        "provider": "geminireset.com",
        "title": str(top.get("title") or "Gemini quota reset announced"),
        "summary": str(top.get("summary") or "").strip()[:500],
        "announced_at": str(top.get("posted_at") or ""),
        "models": models_list or ["gemini"],
        "plans": str(top.get("plans") or "Everyone"),
        "source_url": str(src.get("url") or top.get("page") or "https://geminireset.com/"),
    }


def _should_skip_free_tier(plans_text: str) -> bool:
    """Return True only when the announcement explicitly limits the reset to paid tiers."""
    low = (plans_text or "").strip().lower()
    if not low or any(tok in low for tok in ("everyone", "all", "unspecified", "free")):
        return False
    return any(tok in low for tok in ("pro", "ultra", "paid", "plus"))


def _is_free_account(info: dict[str, Any]) -> bool:
    raw = f"{info.get('plan_tier') or ''} {info.get('subscription') or ''} {info.get('plan') or ''}".lower()
    return "free" in raw and not any(tok in raw for tok in ("ultra", "pro", "plus", "trial"))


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
        info["gemini_rem"] = 100.0
        info["gemini_5h_pct"] = 100.0
        info["gemini_reset"] = None
        cleared.append(str(email))
    return cleared, skipped_free


async def async_fetch_latest_reset(
    session: aiohttp.ClientSession,
) -> dict[str, Any] | None:
    """Fetch latest Gemini quota reset from agyresets.com with geminireset.com fallback."""
    timeout = aiohttp.ClientTimeout(total=15)
    for url, parser in (
        (AGYRESETS_URL, parse_agyresets_payload),
        (GEMINIRESET_URL, parse_geminireset_payload),
    ):
        try:
            async with session.get(url, timeout=timeout) as resp:
                if resp.status != 200:
                    continue
                payload = await resp.json()
                if isinstance(payload, dict):
                    parsed = parser(payload)
                    if parsed is not None:
                        return parsed
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            _LOGGER.debug("Quota reset feed %s unavailable: %s", url, exc)
    return None


async def async_check_and_apply_quota_reset(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
    *,
    force_apply: bool = False,
) -> dict[str, Any]:
    """Check public reset feed once; if new reset detected, clear Gemini quotas & fire event."""
    session = async_get_clientsession(hass)
    latest = await async_fetch_latest_reset(session)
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

    models = latest.get("models") or []
    is_gemini = not models or any("gemini" in str(m).lower() for m in models)
    if not is_gemini and not force_apply:
        await store.async_save({"last_reset_id": reset_id})
        return {"ok": True, "reset_detected": False, "reason": "non_gemini_reset"}

    skip_free = _should_skip_free_tier(str(latest.get("plans") or ""))
    cleared_all: list[str] = []
    skipped_all: list[str] = []

    for _eid, rt in iter_runtimes(hass, None):
        qc = getattr(rt, "quota_coordinator", None)
        pool = getattr(qc, "_account_pool", None) if qc is not None else None
        if pool is not None and isinstance(getattr(pool, "accounts", None), dict):
            c, s = apply_quota_reset_to_pool(
                {"accounts": pool.accounts}, skip_free=skip_free
            )
            cleared_all.extend(c)
            skipped_all.extend(s)
            save_cb = getattr(qc, "_save_pool_cb", None)
            if callable(save_cb):
                await save_cb()
        if qc is not None and hasattr(qc, "async_force_refresh"):
            await qc.async_force_refresh()

    await store.async_save({"last_reset_id": reset_id, "last_announced_at": latest["announced_at"]})
    event_payload = {
        **latest,
        "accounts_cleared": sorted(set(cleared_all)),
        "skipped_free": sorted(set(skipped_all)),
        "free_included": not skip_free,
    }
    hass.bus.async_fire(EVENT_QUOTA_RESET_DETECTED, event_payload)
    _LOGGER.info(
        "Gemini quota reset detected (%s via %s); cleared %d account(s), skipped %d free",
        reset_id,
        latest["provider"],
        len(event_payload["accounts_cleared"]),
        len(event_payload["skipped_free"]),
    )
    return {"ok": True, "reset_detected": True, **event_payload}


def async_setup_quota_reset_watcher(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
) -> None:
    """Schedule twice-daily (12h) Gemini quota-reset checks once per HA instance."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("_quota_reset_watcher_unsub"):
        return

    async def _tick(_now: Any) -> None:
        await async_check_and_apply_quota_reset(hass, iter_runtimes)

    domain_data["_quota_reset_watcher_unsub"] = async_track_time_interval(
        hass, _tick, CHECK_INTERVAL
    )
