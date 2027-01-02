"""Extended Fleet MCP helpers & tools: quota %, smart routing, chat, and supervision."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any, cast
from urllib.parse import quote

from .const import CONF_AUTO_WAKE_ON_DISPATCH, DOMAIN
from .on_demand import (
    async_ensure_addon_running,
    get_on_demand_config,
    is_addon_runtime,
    is_addon_sleeping,
)
from .router_service import async_route_task
from .supervisor import async_ensure_supervisor

if TYPE_CHECKING:
    from collections.abc import Callable

    from homeassistant.core import HomeAssistant

    from . import AgyHeadlessRuntimeData
    from .mcp_core import McpServerCore


def _device_name(device_info: Any) -> str | None:
    """Read DeviceInfo.name without using deprecated dict-style .get()."""
    if device_info is None:
        return None
    if isinstance(device_info, dict):
        val = device_info.get("name")
    else:
        val = getattr(device_info, "name", None)
    return str(val) if val is not None else None


def _iter_runtimes(
    hass: HomeAssistant, node_filter: str | None = None
) -> list[tuple[str, AgyHeadlessRuntimeData]]:
    entries: dict[str, Any] = hass.data.get(DOMAIN, {})
    target = (node_filter or "").strip().lower()
    all_rts = [
        (eid, cast("AgyHeadlessRuntimeData", rt))
        for eid, rt in entries.items()
        if not eid.startswith("_") and hasattr(rt, "health_coordinator")
    ]
    if not target or target == "all":
        return all_rts
    exact: list[tuple[str, AgyHeadlessRuntimeData]] = []
    partial: list[tuple[str, AgyHeadlessRuntimeData]] = []
    for eid, typed in all_rts:
        hdata = typed.health_coordinator.data or {}
        name = (_device_name(typed.device_info) or "").lower()
        node = str(hdata.get("node") or "").lower()
        remote = str(hdata.get("remote_name") or "").lower()
        if target in {eid.lower(), name, node, remote}:
            exact.append((eid, typed))
        elif target in name or target in node or target in remote:
            partial.append((eid, typed))
    return exact or (partial if len(partial) == 1 else [])


def _parse_epoch(val: Any) -> float | None:
    if val in (None, "", 0):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    try:
        s = str(val).strip()
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        dt = datetime.fromisoformat(s)
        return (dt if dt.tzinfo else dt.replace(tzinfo=UTC)).timestamp()
    except ValueError:
        return None


def _minutes_until(val: Any, now_ts: float) -> float | None:
    ts = _parse_epoch(val)
    if ts is None:
        return None
    return round(max(0.0, (ts - now_ts) / 60.0), 1)


def _to_pct(val: Any, scale: str | None = None) -> float | None:
    """Normalize fraction (0..1) or percentage (0..100) without double-scaling."""
    if not isinstance(val, (int, float)) or isinstance(val, bool):
        return None
    f = float(val)
    norm_scale = str(scale or "").strip().lower()
    if norm_scale == "percent" or f > 1.0:
        return round(f, 1)
    if 0.0 <= f <= 1.0:
        return round(f * 100.0, 1)
    return round(f, 1)


def _node_summary(eid: str, rt: AgyHeadlessRuntimeData) -> dict[str, Any]:
    h = rt.health_coordinator.data or {}
    q = rt.quota_coordinator.data or {}
    scale = q.get("quota_scale")
    return {
        "entry_id": eid,
        "name": _device_name(rt.device_info),
        "node": h.get("node") or q.get("node"),
        "remote_name": h.get("remote_name"),
        "instance_type": rt.instance_type,
        "online": bool(h.get("reachable", rt.health_coordinator.last_update_success)),
        "state": h.get("state") or ("running" if h.get("running") else "idle"),
        "running": bool(h.get("running") or h.get("acp_running")),
        "acp_connected": bool(h.get("acp_connected")),
        "version": h.get("version"),
        "cli_version": h.get("cli_version"),
        "active_account": q.get("active_account") or h.get("active_account"),
        "gemini_5h_remaining_pct": _to_pct(q.get("gemini_rem_pct"), "percent")
        if q.get("gemini_rem_pct") is not None
        else _to_pct(q.get("gemini_rem"), scale),
        "gemini_weekly_remaining_pct": _to_pct(
            q.get("gemini_weekly_rem_pct"), "percent"
        )
        if q.get("gemini_weekly_rem_pct") is not None
        else _to_pct(q.get("gemini_weekly_rem"), scale),
        "quota_exhausted": bool(q.get("quota_exhausted") or h.get("quota_exhausted")),
        "tos_healthy": bool(q.get("tos_healthy", True)),
        "active_session_id": h.get("active_session_id"),
        "unfinished_tasks_count": int(h.get("unfinished_tasks_count") or 0),
    }


def _aggregate_fleet_quota(hass: HomeAssistant) -> dict[str, Any]:
    now_ts = time.time()
    now_iso = datetime.fromtimestamp(now_ts, UTC).isoformat().replace("+00:00", "Z")
    accounts_map: dict[str, dict[str, Any]] = {}
    node_assignments: list[dict[str, Any]] = []

    for eid, rt in _iter_runtimes(hass):
        h = rt.health_coordinator.data or {}
        q = rt.quota_coordinator.data or {}
        node_label = str(h.get("node") or _device_name(rt.device_info) or eid)
        active = q.get("active_account") or h.get("active_account")
        node_assignments.append(
            {
                "entry_id": eid,
                "node": node_label,
                "name": _device_name(rt.device_info),
                "active_account": active,
                "running": bool(h.get("running") or h.get("acp_running")),
                "quota_exhausted": bool(q.get("quota_exhausted")),
            }
        )
        raw_quotas = q.get("account_quotas") or {}
        if isinstance(raw_quotas, dict):
            for em, info in raw_quotas.items():
                if not isinstance(info, dict):
                    continue
                key = str(em).strip().lower()
                if not key:
                    continue
                prev = accounts_map.get(key)
                prev_checked = _parse_epoch((prev or {}).get("last_checked")) or 0.0
                cur_checked = _parse_epoch(info.get("last_checked")) or 0.0
                if prev is None or cur_checked >= prev_checked:
                    accounts_map[key] = {**info, "email": str(info.get("email") or em).strip()}

    enriched: list[dict[str, Any]] = []
    ready_now: list[str] = []
    for key in sorted(accounts_map):
        info = accounts_map[key]
        em = str(info.get("email") or key).strip()
        status = str(info.get("status") or "unknown").lower()
        tos_ok = (
            info.get("tos_healthy", True) is not False and status != "tos_violation"
        )
        exhausted = bool(info.get("quota_exhausted")) or status == "quota_exhausted"
        g5_pct = _to_pct(info.get("gemini_rem"), info.get("quota_scale"))
        gw_pct = _to_pct(info.get("gemini_weekly_rem"), info.get("quota_scale"))
        weekly_exhausted = bool(info.get("gemini_weekly_exhausted")) or (
            gw_pct is not None and gw_pct <= 0.01
        )
        reset_5h = info.get("gemini_reset")
        reset_wk = info.get("gemini_weekly_reset")
        if not tos_ok:
            avail = None
            ready_in = None
            ready_at_iso = None
        elif exhausted:
            avail = (
                info.get("available_at")
                or (reset_wk if weekly_exhausted else None)
                or reset_5h
                or reset_wk
            )
            ready_in = _minutes_until(avail, now_ts)
            ready_at_iso = avail
        else:
            avail = None
            ready_in = 0.0
            ready_at_iso = now_iso
        if tos_ok and not exhausted:
            ready_now.append(em)
        enriched.append(
            {
                "email": em,
                "status": status,
                "tier": info.get("tier"),
                "family_group": info.get("family_group"),
                "tos_healthy": tos_ok,
                "quota_exhausted": exhausted,
                "gemini_5h_remaining_pct": g5_pct,
                "gemini_weekly_remaining_pct": gw_pct,
                "reset_5h_iso": reset_5h,
                "reset_5h_minutes": _minutes_until(reset_5h, now_ts),
                "reset_weekly_iso": reset_wk,
                "reset_weekly_minutes": _minutes_until(reset_wk, now_ts),
                "ready_at_iso": ready_at_iso,
                "ready_in_minutes": ready_in,
                "used_on_nodes": [
                    n["node"]
                    for n in node_assignments
                    if str(n.get("active_account") or "").lower() == key
                ],
            }
        )

    exhausted_etas = [
        a
        for a in enriched
        if a["tos_healthy"] and a["quota_exhausted"] and a["ready_at_iso"]
    ]
    exhausted_etas.sort(
        key=lambda a: (
            a["ready_in_minutes"] if a["ready_in_minutes"] is not None else float("inf")
        )
    )
    next_ready = (
        {
            "email": exhausted_etas[0]["email"],
            "ready_at_iso": exhausted_etas[0]["ready_at_iso"],
            "ready_in_minutes": exhausted_etas[0]["ready_in_minutes"],
        }
        if exhausted_etas
        else None
    )
    return {
        "checked_at": now_iso,
        "ready_accounts_count": len(ready_now),
        "ready_accounts": ready_now,
        "next_account_ready": next_ready,
        "accounts": enriched,
        "nodes": node_assignments,
    }


def register_extra_fleet_tools(
    core: McpServerCore,
    hass: HomeAssistant,
    iter_runtimes: Callable[[HomeAssistant, str | None], list[tuple[str, Any]]],
) -> None:
    """Register agy_fleet_route_task, agy_fleet_chat, and agy_fleet_supervise tools."""

    @core.tool(
        "agy_fleet_route_task",
        "Route and optionally dispatch a task across Antigravity and Paseo nodes using hardware, quota, and domain scoring.",
        {
            "type": "object",
            "properties": {
                "prompt": {"type": "string"},
                "title": {"type": "string"},
                "domain_hint": {"type": "string"},
                "workload_type": {"type": "string"},
                "repo": {"type": "string"},
                "prefer_runtime": {"type": "string", "enum": ["auto", "agy", "paseo"]},
                "target_node": {"type": "string"},
                "session_id": {"type": "string"},
                "model": {"type": "string"},
                "auto_compact": {"type": "boolean"},
                "auto_wake": {"type": "boolean"},
                "dry_run": {"type": "boolean"},
            },
            "required": ["prompt"],
        },
        read_only=False,
        category="agents",
    )
    async def _route_task(args: dict[str, Any]) -> dict[str, Any]:
        return await async_route_task(hass, dict(args))

    @core.tool(
        "agy_fleet_chat",
        "Manage node chat sessions: action=list|history|send|compact.",
        {
            "type": "object",
            "properties": {
                "action": {
                    "type": "string",
                    "enum": ["list", "history", "send", "compact"],
                },
                "node": {"type": "string"},
                "session_id": {"type": "string"},
                "prompt": {"type": "string"},
                "model": {"type": "string"},
                "limit": {"type": "integer"},
                "auto_compact_threshold_pct": {"type": "number"},
            },
            "required": ["action"],
        },
        read_only=False,
        category="agents",
    )
    async def _fleet_chat(args: dict[str, Any]) -> dict[str, Any]:
        action = str(args.get("action") or "").strip().lower()
        rts = iter_runtimes(hass, args.get("node"))
        if not rts:
            return {"ok": False, "error": "node_not_found"}
        eid, rt = rts[0]
        if is_addon_runtime(rt) and is_addon_sleeping(rt):
            od_cfg = get_on_demand_config(hass, eid)
            if od_cfg[CONF_AUTO_WAKE_ON_DISPATCH]:
                wake_res = await async_ensure_addon_running(hass, eid, rt, reason="fleet_chat")
                if isinstance(wake_res, dict) and wake_res.get("ok") is False:
                    return {**wake_res, "ok": False, "entry_id": eid}
        elif hasattr(rt.health_coordinator, "mark_activity"):
            rt.health_coordinator.mark_activity()
        sid = str(args.get("session_id") or "").strip() or None
        if action == "list":
            limit = max(1, min(500, int(args.get("limit") or 50)))
            res = await rt.client.async_scrum_request(
                "GET", f"api/sessions?limit={limit}"
            )
            return {
                "ok": True,
                "entry_id": eid,
                **(res if isinstance(res, dict) else {"sessions": res}),
            }
        if action == "history":
            if not sid:
                return {"ok": False, "error": "session_id_required"}
            limit = max(1, min(500, int(args.get("limit") or 100)))
            res = await rt.client.async_scrum_request(
                "GET", f"api/sessions/{quote(sid, safe='')}?limit={limit}"
            )
            return {
                "ok": True,
                "entry_id": eid,
                **(res if isinstance(res, dict) else {"messages": res}),
            }
        if action == "send":
            prompt = str(args.get("prompt") or "").strip()
            if not prompt:
                return {"ok": False, "error": "prompt_required"}
            threshold = args.get("auto_compact_threshold_pct")
            res = await rt.client.async_run_prompt(
                prompt,
                model=str(args["model"]) if args.get("model") else None,
                session_id=sid,
                auto_compact_threshold_pct=float(threshold)
                if threshold is not None
                else None,
            )
            return {"entry_id": eid, **(res if isinstance(res, dict) else {"ok": True})}
        if action == "compact":
            if not sid:
                return {"ok": False, "error": "session_id_required"}
            res = await rt.client.async_compact_session(sid)
            return {
                "ok": True,
                "entry_id": eid,
                "session_id": sid,
                **(res if isinstance(res, dict) else {}),
            }
        return {"ok": False, "error": f"unsupported_action:{action}"}

    @core.tool(
        "agy_fleet_supervise",
        "Run a central fleet supervision tick (quota failover, auto-compact, idle auto-reply, self-healing).",
        {
            "type": "object",
            "properties": {"dry_run": {"type": "boolean", "default": False}},
        },
        read_only=False,
        category="fleet",
    )
    async def _supervise(args: dict[str, Any]) -> dict[str, Any]:
        sup = hass.data.get(DOMAIN, {}).get(
            "_supervisor"
        ) or await async_ensure_supervisor(hass)
        return await sup.async_run_tick(dry_run=bool(args.get("dry_run", False)))

    from .mcp_tools_scrum import register_scrum_fleet_mcp_tools

    register_scrum_fleet_mcp_tools(core, hass, _iter_runtimes)
