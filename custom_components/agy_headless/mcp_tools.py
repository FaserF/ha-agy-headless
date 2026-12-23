"""Fleet-wide MCP tool definitions for ha-agy-headless (/api/agy_headless/mcp)."""

from __future__ import annotations

import logging
import time
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any, cast

from .const import DOMAIN

try:
    from faserf_ha_templates.mcp_core import McpServerCore  # type: ignore[import-not-found]
except ImportError:
    from .mcp_core import McpServerCore

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)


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
    results: list[tuple[str, AgyHeadlessRuntimeData]] = []
    for eid, rt in entries.items():
        if eid.startswith("_") or not hasattr(rt, "health_coordinator"):
            continue
        typed = cast("AgyHeadlessRuntimeData", rt)
        if not target or target == "all":
            results.append((eid, typed))
            continue
        hdata = typed.health_coordinator.data or {}
        name = (_device_name(typed.device_info) or "").lower()
        node = str(hdata.get("node") or "").lower()
        remote = str(hdata.get("remote_name") or "").lower()
        if target in {eid.lower(), name, node, remote} or target in name or target in node:
            results.append((eid, typed))
    return results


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
        return datetime.fromisoformat(s).timestamp()
    except ValueError:
        return None


def _minutes_until(val: Any, now_ts: float) -> float | None:
    ts = _parse_epoch(val)
    if ts is None:
        return None
    return round(max(0.0, (ts - now_ts) / 60.0), 1)


def _node_summary(eid: str, rt: AgyHeadlessRuntimeData) -> dict[str, Any]:
    h = rt.health_coordinator.data or {}
    q = rt.quota_coordinator.data or {}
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
        "gemini_5h_remaining_pct": q.get("gemini_rem_pct")
        if q.get("gemini_rem_pct") is not None
        else (
            round(float(q["gemini_rem"]) * 100.0, 1)
            if isinstance(q.get("gemini_rem"), (int, float))
            else None
        ),
        "gemini_weekly_remaining_pct": q.get("gemini_weekly_rem_pct")
        if q.get("gemini_weekly_rem_pct") is not None
        else (
            round(float(q["gemini_weekly_rem"]) * 100.0, 1)
            if isinstance(q.get("gemini_weekly_rem"), (int, float))
            else None
        ),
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
                prev = accounts_map.get(em)
                prev_checked = _parse_epoch((prev or {}).get("last_checked")) or 0.0
                cur_checked = _parse_epoch(info.get("last_checked")) or 0.0
                if prev is None or cur_checked >= prev_checked:
                    accounts_map[em] = dict(info)

    enriched_accounts: list[dict[str, Any]] = []
    ready_now: list[str] = []
    for em in sorted(accounts_map.keys()):
        info = accounts_map[em]
        g5 = info.get("gemini_rem")
        gw = info.get("gemini_weekly_rem")
        status = str(info.get("status") or "unknown").lower()
        tos_ok = info.get("tos_healthy", True) is not False and status != "tos_violation"
        exhausted = bool(info.get("quota_exhausted")) or status == "quota_exhausted"
        reset_5h = info.get("gemini_reset")
        reset_wk = info.get("gemini_weekly_reset")
        avail = info.get("available_at") or (reset_wk if exhausted else None) or (reset_5h if exhausted else None)
        ready_in = _minutes_until(avail, now_ts) if exhausted else (0.0 if tos_ok else None)
        if tos_ok and not exhausted:
            ready_now.append(em)
        enriched_accounts.append(
            {
                "email": em,
                "status": status,
                "tier": info.get("tier"),
                "family_group": info.get("family_group"),
                "tos_healthy": tos_ok,
                "quota_exhausted": exhausted,
                "gemini_5h_remaining_pct": round(float(g5) * 100.0, 1) if isinstance(g5, (int, float)) else None,
                "gemini_weekly_remaining_pct": round(float(gw) * 100.0, 1) if isinstance(gw, (int, float)) else None,
                "reset_5h_iso": reset_5h,
                "reset_5h_minutes": _minutes_until(reset_5h, now_ts),
                "reset_weekly_iso": reset_wk,
                "reset_weekly_minutes": _minutes_until(reset_wk, now_ts),
                "ready_at_iso": avail if exhausted else (now_iso if tos_ok else None),
                "ready_in_minutes": ready_in,
                "used_on_nodes": [
                    n["node"] for n in node_assignments if str(n.get("active_account") or "").lower() == em.lower()
                ],
            }
        )

    exhausted_etas = [a for a in enriched_accounts if a["quota_exhausted"] and a["ready_at_iso"]]
    exhausted_etas.sort(
        key=lambda a: a["ready_in_minutes"] if a["ready_in_minutes"] is not None else float("inf")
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
        "accounts": enriched_accounts,
        "nodes": node_assignments,
    }


def build_agy_fleet_mcp_core(hass: HomeAssistant) -> McpServerCore:
    """Build the unified multi-node Antigravity Fleet McpServerCore."""
    core = McpServerCore(
        server_name="agy-fleet",
        server_version="1.0.0",
        instructions=(
            "Unified Antigravity Headless Fleet MCP: inspect live status of all agent nodes, "
            "check multi-account quotas with exact ready/reset ETAs and countdowns, switch accounts "
            "on any or all nodes, wake/restart nodes, resume tasks, and dispatch agent threads."
        ),
    )

    @core.tool(
        "agy_fleet_status",
        "Get live status of all Antigravity nodes (online, state, running agents, active account, quota %, version).",
        {"type": "object", "properties": {"node": {"type": "string", "description": "Optional node name or entry_id"}}},
        read_only=True,
        category="fleet",
    )
    async def _fleet_status(args: dict[str, Any]) -> dict[str, Any]:
        nodes = [_node_summary(eid, rt) for eid, rt in _iter_runtimes(hass, args.get("node"))]
        return {
            "total_nodes": len(nodes),
            "online_nodes": sum(1 for n in nodes if n["online"]),
            "running_agents": sum(1 for n in nodes if n["running"]),
            "nodes": nodes,
        }

    @core.tool(
        "agy_fleet_quota_summary",
        "Get aggregated quota across all Google accounts and nodes with exact reset/ready ISO timestamps and countdown minutes.",
        read_only=True,
        category="quota",
    )
    async def _quota_summary(_args: dict[str, Any]) -> dict[str, Any]:
        return _aggregate_fleet_quota(hass)

    @core.tool(
        "agy_fleet_refresh_quota",
        "Refresh health and quota probes on one node or all nodes (force=true bypasses cooldown).",
        {
            "type": "object",
            "properties": {
                "node": {"type": "string", "description": "Node name, entry_id, or 'all'"},
                "force": {"type": "boolean", "default": False},
            },
        },
        read_only=False,
        category="quota",
    )
    async def _refresh_quota(args: dict[str, Any]) -> dict[str, Any]:
        force = bool(args.get("force", False))
        refreshed: list[str] = []
        for eid, rt in _iter_runtimes(hass, args.get("node")):
            await rt.health_coordinator.async_refresh()
            if force:
                await rt.quota_coordinator.async_force_refresh()
            else:
                await rt.quota_coordinator.async_manual_refresh()
            refreshed.append(str(_device_name(rt.device_info) or eid))
        return {"ok": True, "refreshed_nodes": refreshed, "quota": _aggregate_fleet_quota(hass)}

    @core.tool(
        "agy_fleet_switch_account",
        "Switch active Google account on a specific node or 'all' nodes.",
        {
            "type": "object",
            "properties": {
                "account_email": {"type": "string", "description": "Target Google account email"},
                "node": {"type": "string", "default": "all", "description": "Target node name, entry_id, or 'all'"},
                "auto_resume": {"type": "boolean"},
            },
            "required": ["account_email"],
        },
        read_only=False,
        category="accounts",
    )
    async def _switch_account(args: dict[str, Any]) -> dict[str, Any]:
        email = str(args.get("account_email") or "").strip()
        if not email:
            return {"ok": False, "error": "missing_account_email"}
        auto_resume = args.get("auto_resume")
        results: list[dict[str, Any]] = []
        for eid, rt in _iter_runtimes(hass, args.get("node") or "all"):
            try:
                res = await rt.client.async_switch_account(
                    account=email,
                    auto_resume=bool(auto_resume) if auto_resume is not None else None,
                )
                await rt.quota_coordinator.async_force_refresh()
                results.append({"entry_id": eid, "node": _device_name(rt.device_info), "ok": True, "result": res})
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Fleet switch failed on %s: %s", eid, err)
                results.append({"entry_id": eid, "node": _device_name(rt.device_info), "ok": False, "error": str(err)})
        return {"ok": any(r["ok"] for r in results), "results": results}

    @core.tool(
        "agy_fleet_sync_cluster",
        "Trigger cluster quota and OAuth token synchronization across nodes.",
        {"type": "object", "properties": {"node": {"type": "string"}}},
        read_only=False,
        category="cluster",
    )
    async def _sync_cluster(args: dict[str, Any]) -> dict[str, Any]:
        results: list[dict[str, Any]] = []
        for eid, rt in _iter_runtimes(hass, args.get("node")):
            try:
                res = await rt.client.async_cluster_sync()
                results.append({"entry_id": eid, "ok": True, "result": res})
            except Exception as err:  # noqa: BLE001
                results.append({"entry_id": eid, "ok": False, "error": str(err)})
        return {"ok": any(r["ok"] for r in results), "results": results}

    @core.tool(
        "agy_fleet_wake_node",
        "Wake an Android 17+ AVF Debian node via HA service agy_headless.wake_node.",
        {"type": "object", "properties": {"node_id": {"type": "string"}}, "required": ["node_id"]},
        read_only=False,
        category="fleet",
    )
    async def _wake_node(args: dict[str, Any]) -> dict[str, Any]:
        node_id = str(args.get("node_id") or "").strip()
        await hass.services.async_call(DOMAIN, "wake_node", {"node_id": node_id}, blocking=True)
        return {"ok": True, "node_id": node_id}

    @core.tool(
        "agy_fleet_restart_instance",
        "Restart a specific Antigravity Headless add-on or remote container.",
        {"type": "object", "properties": {"node": {"type": "string"}}, "required": ["node"]},
        read_only=False,
        category="fleet",
    )
    async def _restart_instance(args: dict[str, Any]) -> dict[str, Any]:
        restarted: list[str] = []
        for eid, rt in _iter_runtimes(hass, args.get("node")):
            await rt.client.async_restart()
            restarted.append(str(_device_name(rt.device_info) or eid))
        return {"ok": bool(restarted), "restarted": restarted}

    @core.tool(
        "agy_fleet_list_agents_and_tasks",
        "List running agents, active sessions, unfinished tasks, and auto-switch diagnostics across nodes.",
        {"type": "object", "properties": {"node": {"type": "string"}}},
        read_only=True,
        category="agents",
    )
    async def _list_agents(args: dict[str, Any]) -> dict[str, Any]:
        items: list[dict[str, Any]] = []
        for eid, rt in _iter_runtimes(hass, args.get("node")):
            h = rt.health_coordinator.data or {}
            items.append(
                {
                    "entry_id": eid,
                    "node": h.get("node") or _device_name(rt.device_info),
                    "running": bool(h.get("running") or h.get("acp_running")),
                    "active_session_id": h.get("active_session_id"),
                    "unfinished_tasks_count": int(h.get("unfinished_tasks_count") or 0),
                    "unfinished_tasks": h.get("unfinished_tasks"),
                    "auto_resume": h.get("auto_resume"),
                    "auto_switch_diagnostics": h.get("auto_switch_diagnostics"),
                    "quotanap": h.get("quotanap"),
                }
            )
        return {"count": len(items), "nodes": items}

    @core.tool(
        "agy_fleet_resume_task",
        "Resume an interrupted or unfinished Antigravity conversation on a node.",
        {
            "type": "object",
            "properties": {
                "node": {"type": "string"},
                "conversation_id": {"type": "string"},
                "prompt": {"type": "string"},
            },
            "required": ["node"],
        },
        read_only=False,
        category="agents",
    )
    async def _resume_task(args: dict[str, Any]) -> dict[str, Any]:
        rts = _iter_runtimes(hass, args.get("node"))
        if not rts:
            return {"ok": False, "error": "node_not_found"}
        eid, rt = rts[0]
        res = await rt.client.async_resume_task(
            conversation_id=args.get("conversation_id"),
            prompt=args.get("prompt"),
        )
        return {"ok": True, "entry_id": eid, "result": res}

    @core.tool(
        "agy_fleet_dispatch_thread",
        "Dispatch an isolated background worker thread on a node via agy_headless.dispatch_thread.",
        {
            "type": "object",
            "properties": {
                "node": {"type": "string"},
                "title": {"type": "string"},
                "prompt": {"type": "string"},
                "session_id": {"type": "string"},
            },
            "required": ["prompt"],
        },
        read_only=False,
        category="agents",
    )
    async def _dispatch_thread(args: dict[str, Any]) -> dict[str, Any]:
        rts = _iter_runtimes(hass, args.get("node"))
        payload: dict[str, Any] = {
            "title": str(args.get("title") or "Background Thread"),
            "prompt": str(args.get("prompt") or ""),
        }
        if rts:
            payload["entry_id"] = rts[0][0]
        if args.get("session_id"):
            payload["session_id"] = str(args["session_id"])
        await hass.services.async_call(DOMAIN, "dispatch_thread", payload, blocking=True)
        return {"ok": True, "entry_id": payload.get("entry_id")}

    @core.tool(
        "agy_fleet_handoff_to_paseo",
        "Trigger a Paseo emergency handoff event for a node when quota is exhausted.",
        {
            "type": "object",
            "properties": {
                "node": {"type": "string"},
                "reason": {"type": "string", "default": "quota_exhausted"},
                "target_node": {"type": "string", "default": "dell"},
            },
        },
        read_only=False,
        category="agents",
    )
    async def _handoff(args: dict[str, Any]) -> dict[str, Any]:
        rts = _iter_runtimes(hass, args.get("node"))
        payload: dict[str, Any] = {
            "reason": str(args.get("reason") or "quota_exhausted"),
            "target_node": str(args.get("target_node") or "dell"),
        }
        if rts:
            payload["entry_id"] = rts[0][0]
        await hass.services.async_call(DOMAIN, "handoff_to_paseo", payload, blocking=True)
        return {"ok": True, **payload}

    @core.tool(
        "agy_fleet_schedule_routine",
        "Schedule a proactive routine on a node via agy_headless.schedule_routine.",
        {
            "type": "object",
            "properties": {
                "node": {"type": "string"},
                "name": {"type": "string"},
                "prompt": {"type": "string"},
                "schedule_type": {"type": "string"},
            },
            "required": ["name", "prompt"],
        },
        read_only=False,
        category="agents",
    )
    async def _schedule(args: dict[str, Any]) -> dict[str, Any]:
        rts = _iter_runtimes(hass, args.get("node"))
        payload: dict[str, Any] = {
            "name": str(args["name"]),
            "prompt": str(args["prompt"]),
        }
        if args.get("schedule_type"):
            payload["schedule_type"] = str(args["schedule_type"])
        if rts:
            payload["entry_id"] = rts[0][0]
        await hass.services.async_call(DOMAIN, "schedule_routine", payload, blocking=True)
        return {"ok": True, **payload}

    return core
