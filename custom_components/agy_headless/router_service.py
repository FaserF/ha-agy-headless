"""Hardware- and quota-aware smart task routing service (agy_headless.route_task)."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv

try:
    from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
        parse_csv_tuple,
    )
except ImportError:
    from .agent_supervisor_base import parse_csv_tuple

try:
    from faserf_ha_templates.smart_task_router_base import (  # type: ignore[import-not-found]
        CandidateNode,
        rank_candidates,
    )
except ImportError:
    from .smart_task_router_base import CandidateNode, rank_candidates

from .const import (
    CONF_COMPACT_THRESHOLD_PCT,
    CONF_PREFERRED_DOMAINS,
    DEFAULT_COMPACT_THRESHOLD_PCT,
    DOMAIN,
)
from .on_demand import async_ensure_addon_running, is_addon_runtime, is_addon_sleeping
from .supervisor_paseo import async_dispatch_paseo_task, list_paseo_candidates

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)
SERVICE_ROUTE_TASK = "route_task"


def _float_or_none(val: Any) -> float | None:
    if isinstance(val, (int, float)) and not isinstance(val, bool):
        return float(val)
    return None


def _normalize_quota_pct(q: dict[str, Any]) -> float | None:
    """Return normalized 0..100 remaining Gemini quota percentage."""
    pct = _float_or_none(q.get("gemini_rem_pct"))
    if pct is not None:
        return pct
    val = _float_or_none(q.get("gemini_rem"))
    if val is None:
        return None
    scale = str(q.get("quota_scale") or "").strip().lower()
    if 0.0 < val <= 1.0 and scale not in {"percent", "pct"}:
        return val * 100.0
    return val


def _build_candidates(
    hass: HomeAssistant,
) -> tuple[list[CandidateNode], dict[str, tuple[str, Any]]]:
    """Collect live candidates across all agy_headless runtimes and Paseo entries."""
    candidates: list[CandidateNode] = []
    lookup: dict[str, tuple[str, Any]] = {}
    ce = getattr(hass, "config_entries", None)
    entry_map = (
        {e.entry_id: e for e in ce.async_entries(DOMAIN)} if ce is not None else {}
    )

    for eid, rt in list(hass.data.get(DOMAIN, {}).items()):
        if str(eid).startswith("_") or not hasattr(rt, "health_coordinator"):
            continue
        typed = cast("AgyHeadlessRuntimeData", rt)
        h = typed.health_coordinator.data or {}
        q = typed.quota_coordinator.data or {}
        raw_hw = (
            h.get("hardware")
            if isinstance(h.get("hardware"), dict)
            else q.get("hardware")
        )
        hw: dict[str, Any] = raw_hw if isinstance(raw_hw, dict) else {}
        entry = entry_map.get(eid)
        opts = {
            **(getattr(entry, "data", {}) or {}),
            **(getattr(entry, "options", {}) or {}),
        }
        dev = typed.device_info
        name = str(
            (dev.get("name") if isinstance(dev, dict) else getattr(dev, "name", None))
            or h.get("remote_name")
            or h.get("node")
            or eid
        )
        state = str(h.get("state") or "").lower()
        sleeping = state in {"sleeping", "sleeping_idle"}
        online = (
            bool(h.get("reachable", typed.health_coordinator.last_update_success))
            and not sleeping
        )
        candidates.append(
            CandidateNode(
                entry_id=eid,
                name=name,
                runtime="agy",
                online=online,
                sleeping=sleeping,
                busy=bool(h.get("running") or int(h.get("agents_running") or 0) > 0),
                quota_exhausted=bool(
                    q.get("quota_exhausted") or h.get("quota_exhausted")
                ),
                tos_healthy=bool(q.get("tos_healthy", True)),
                quota_pct=_normalize_quota_pct(q),
                ram_free_mb=_float_or_none(hw.get("ram_free_mb")),
                cpu_load_pct=_float_or_none(hw.get("cpu_load_pct")),
                disk_free_gb=_float_or_none(hw.get("disk_free_gb")),
                battery_pct=_float_or_none(hw.get("battery_pct")),
                thermal_c=_float_or_none(hw.get("thermal_c")),
                preferred_domains=parse_csv_tuple(
                    str(opts.get(CONF_PREFERRED_DOMAINS) or "")
                ),
                active_session_id=str(h.get("active_session_id") or "").strip() or None,
                context_usage_pct=_float_or_none(q.get("context_usage_pct")),
                extra={
                    "compact_threshold_pct": float(
                        opts.get(
                            CONF_COMPACT_THRESHOLD_PCT, DEFAULT_COMPACT_THRESHOLD_PCT
                        )
                    )
                },
            )
        )
        lookup[eid] = ("agy", typed)

    for p in list_paseo_candidates(hass):
        p_raw_hw = p.get("hardware")
        hw = p_raw_hw if isinstance(p_raw_hw, dict) else {}
        eid = p["entry_id"]
        candidates.append(
            CandidateNode(
                entry_id=eid,
                name=p["name"],
                runtime="paseo",
                online=bool(p.get("online")),
                sleeping=bool(p.get("sleeping")),
                busy=bool(p.get("busy")),
                quota_exhausted=False,
                tos_healthy=True,
                ram_free_mb=_float_or_none(hw.get("ram_free_mb")),
                cpu_load_pct=_float_or_none(hw.get("cpu_load_pct")),
                disk_free_gb=_float_or_none(hw.get("disk_free_gb")),
                battery_pct=_float_or_none(hw.get("battery_pct")),
                thermal_c=_float_or_none(hw.get("thermal_c")),
                preferred_domains=tuple(p.get("preferred_domains") or ()),
                active_session_id=p.get("session_id"),
                context_usage_pct=_float_or_none(p.get("context_usage_pct")),
            )
        )
        lookup[eid] = ("paseo", p)
    return candidates, lookup


async def async_route_task(
    hass: HomeAssistant, params: dict[str, Any]
) -> dict[str, Any]:
    """Score live candidates and optionally wake, compact, and dispatch a prompt."""
    prompt = str(params.get("prompt") or "").strip()
    if not prompt:
        return {"ok": False, "error": "missing_prompt"}

    candidates, lookup = _build_candidates(hass)
    dry_run = bool(params.get("dry_run", False))
    auto_wake = bool(params.get("auto_wake", True))
    if not dry_run and not auto_wake:
        candidates = [c for c in candidates if not c.sleeping]
    ranked = rank_candidates(
        candidates,
        domain_hint=str(params.get("domain_hint") or ""),
        workload_type=str(params.get("workload_type") or ""),
        repo=str(params.get("repo") or ""),
        prefer_runtime=str(params.get("prefer_runtime") or "auto"),
        target_node=str(params.get("target_node") or ""),
    )
    if not ranked:
        return {"ok": False, "error": "no_candidates", "candidates": []}

    best = ranked[0]
    if dry_run:
        return {"ok": True, "dry_run": True, "decision": best, "candidates": ranked}
    if not best.get("eligible"):
        return {
            "ok": False,
            "error": "no_eligible_candidate",
            "decision": best,
            "candidates": ranked,
        }

    eid = best["entry_id"]
    kind, target = lookup[eid]
    auto_compact = bool(params.get("auto_compact", True))
    session_id = str(params.get("session_id") or "").strip() or best.get(
        "active_session_id"
    )
    title = str(params.get("title") or "").strip()
    model = str(params.get("model") or "").strip() or None
    woke = False
    compacted = False

    if best.get("sleeping") and auto_wake:
        if kind == "agy" and is_addon_runtime(target):
            wake_res = await async_ensure_addon_running(
                hass, eid, cast("AgyHeadlessRuntimeData", target), reason="route_task"
            )
            if isinstance(wake_res, dict) and wake_res.get("ok") is False:
                return {
                    "ok": False,
                    "error": str(wake_res.get("error") or "wake_failed"),
                    "decision": best,
                    "candidates": ranked,
                    "wake": wake_res,
                }
            woke = True
        else:
            services = getattr(hass, "services", None)
            if services is not None and services.has_service(DOMAIN, "wake_node"):
                try:
                    wake_res = await services.async_call(
                        DOMAIN,
                        "wake_node",
                        {"node_id": best["name"]},
                        blocking=True,
                        return_response=True,
                    )
                except TypeError:
                    wake_res = await services.async_call(
                        DOMAIN, "wake_node", {"node_id": best["name"]}, blocking=True
                    )
                if isinstance(wake_res, dict) and wake_res.get("ok") is False:
                    return {
                        "ok": False,
                        "error": str(wake_res.get("error") or "wake_failed"),
                        "decision": best,
                        "candidates": ranked,
                        "wake": wake_res,
                    }
                woke = True

    if kind == "agy":
        rt = cast("AgyHeadlessRuntimeData", target)
        if is_addon_runtime(rt) and is_addon_sleeping(rt) and auto_wake and not woke:
            wake_res = await async_ensure_addon_running(hass, eid, rt, reason="route_task")
            if isinstance(wake_res, dict) and wake_res.get("ok") is False:
                return {
                    "ok": False,
                    "error": str(wake_res.get("error") or "wake_failed"),
                    "decision": best,
                    "candidates": ranked,
                    "wake": wake_res,
                }
            woke = True
        if hasattr(rt.health_coordinator, "mark_activity"):
            rt.health_coordinator.mark_activity()
        ctx_pct = best.get("context_usage_pct")
        cand_extra = next(
            (c.extra for c in candidates if c.entry_id == eid and isinstance(c.extra, dict)),
            {},
        )
        threshold_pct = float(
            (best.get("extra") or {}).get("compact_threshold_pct")
            or cand_extra.get("compact_threshold_pct")
            or DEFAULT_COMPACT_THRESHOLD_PCT
        )
        if (
            auto_compact
            and session_id
            and isinstance(ctx_pct, (int, float))
            and ctx_pct >= threshold_pct
        ):
            try:
                await rt.client.async_compact_session(str(session_id))
                compacted = True
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Pre-dispatch compact skipped for %s: %s", eid, err)
        dispatch = await rt.client.async_run_prompt(
            prompt,
            model=model,
            session_id=str(session_id) if session_id else None,
        )
    else:
        dispatch = await async_dispatch_paseo_task(
            hass,
            target,
            prompt,
            title=title,
            session_id=str(session_id) if session_id else None,
        )

    return {
        "ok": bool(isinstance(dispatch, dict) and dispatch.get("ok", True)),
        "dry_run": False,
        "woke": woke,
        "compacted": compacted,
        "decision": best,
        "candidates": ranked,
        "dispatch": dispatch,
    }


async def async_register_router_service(hass: HomeAssistant) -> None:
    """Register agy_headless.route_task service once."""
    if hass.services.has_service(DOMAIN, SERVICE_ROUTE_TASK):
        return

    async def _handle_route_task(call: ServiceCall) -> dict[str, Any]:
        return await async_route_task(hass, dict(call.data))

    hass.services.async_register(
        DOMAIN,
        SERVICE_ROUTE_TASK,
        _handle_route_task,
        supports_response=SupportsResponse.OPTIONAL,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Required("prompt"): cv.string,
                    vol.Optional("title", default=""): cv.string,
                    vol.Optional("domain_hint", default=""): cv.string,
                    vol.Optional("workload_type", default=""): cv.string,
                    vol.Optional("repo", default=""): cv.string,
                    vol.Optional("prefer_runtime", default="auto"): vol.In(
                        ["auto", "agy", "paseo"]
                    ),
                    vol.Optional("target_node", default=""): cv.string,
                    vol.Optional("session_id"): cv.string,
                    vol.Optional("model"): cv.string,
                    vol.Optional("auto_compact", default=True): cv.boolean,
                    vol.Optional("auto_wake", default=True): cv.boolean,
                    vol.Optional("dry_run", default=False): cv.boolean,
                }
            ),
        ),
    )
