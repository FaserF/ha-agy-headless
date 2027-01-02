"""Fleet-wide MCP tool definitions for ha-agy-headless (/api/agy_headless/mcp)."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any

from .const import DOMAIN
from .mcp_tools_fleet import (
    _aggregate_fleet_quota,
    _device_name,
    _iter_runtimes,
    _node_summary,
    _to_pct,
    register_extra_fleet_tools,
)

try:
    from faserf_ha_templates.mcp_core import McpServerCore  # type: ignore[import-not-found]
except ImportError:
    from .mcp_core import McpServerCore

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

__all__ = [
    "_aggregate_fleet_quota",
    "_device_name",
    "_iter_runtimes",
    "_node_summary",
    "_to_pct",
    "build_agy_fleet_mcp_core",
]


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
        {
            "type": "object",
            "properties": {
                "node": {
                    "type": "string",
                    "description": "Optional node name or entry_id",
                }
            },
        },
        read_only=True,
        category="fleet",
    )
    async def _fleet_status(args: dict[str, Any]) -> dict[str, Any]:
        nodes = [
            _node_summary(eid, rt) for eid, rt in _iter_runtimes(hass, args.get("node"))
        ]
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
                "node": {
                    "type": "string",
                    "description": "Node name, entry_id, or 'all'",
                },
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
        return {
            "ok": True,
            "refreshed_nodes": refreshed,
            "quota": _aggregate_fleet_quota(hass),
        }

    @core.tool(
        "agy_fleet_switch_account",
        "Switch active Google account on a specific node or 'all' nodes.",
        {
            "type": "object",
            "properties": {
                "account_email": {
                    "type": "string",
                    "description": "Target Google account email",
                },
                "node": {
                    "type": "string",
                    "default": "all",
                    "description": "Target node name, entry_id, or 'all'",
                },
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
                try:
                    res = await rt.client.async_switch_account(
                        account=email,
                        auto_resume=bool(auto_resume) if auto_resume is not None else None,
                        reason="mcp_switch",
                    )
                except TypeError:
                    res = await rt.client.async_switch_account(
                        account=email,
                        auto_resume=bool(auto_resume) if auto_resume is not None else None,
                    )
                await rt.quota_coordinator.async_force_refresh()
                res_ok = not (isinstance(res, dict) and res.get("ok") is False)
                results.append(
                    {
                        "entry_id": eid,
                        "node": _device_name(rt.device_info),
                        "ok": res_ok,
                        "result": res,
                    }
                )
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Fleet switch failed on %s: %s", eid, err)
                results.append(
                    {
                        "entry_id": eid,
                        "node": _device_name(rt.device_info),
                        "ok": False,
                        "error": str(err),
                    }
                )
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
                res_ok = not (isinstance(res, dict) and res.get("ok") is False)
                results.append({"entry_id": eid, "ok": res_ok, "result": res})
            except Exception as err:  # noqa: BLE001
                results.append({"entry_id": eid, "ok": False, "error": str(err)})
        return {"ok": any(r["ok"] for r in results), "results": results}

    @core.tool(
        "agy_fleet_wake_node",
        "Wake an Android 17+ AVF Debian node via HA service agy_headless.wake_node.",
        {
            "type": "object",
            "properties": {"node_id": {"type": "string"}},
            "required": ["node_id"],
        },
        read_only=False,
        category="fleet",
    )
    async def _wake_node(args: dict[str, Any]) -> dict[str, Any]:
        node_id = str(args.get("node_id") or "").strip()
        if not node_id:
            return {"ok": False, "error": "missing_node_id"}
        res = await hass.services.async_call(
            DOMAIN, "wake_node", {"node_id": node_id}, blocking=True, return_response=True
        )
        return {"ok": not (isinstance(res, dict) and res.get("ok") is False), "node_id": node_id, **(res if isinstance(res, dict) else {})}

    @core.tool(
        "agy_fleet_restart_instance",
        "Restart a specific Antigravity Headless add-on or remote container.",
        {
            "type": "object",
            "properties": {"node": {"type": "string"}},
            "required": ["node"],
        },
        read_only=False,
        category="fleet",
    )
    async def _restart_instance(args: dict[str, Any]) -> dict[str, Any]:
        node = str(args.get("node") or "").strip()
        if not node:
            return {"ok": False, "error": "missing_node"}
        rts = _iter_runtimes(hass, node)
        if not rts:
            return {"ok": False, "error": f"node_not_found:{node}", "restarted": []}
        restarted: list[str] = []
        errors: dict[str, str] = {}
        for eid, rt in rts:
            try:
                await rt.client.async_restart()
                restarted.append(str(_device_name(rt.device_info) or eid))
            except Exception as err:  # noqa: BLE001
                errors[eid] = str(err)
        return {"ok": bool(restarted) and not errors, "restarted": restarted, "errors": errors}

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
        node = str(args.get("node") or "").strip()
        rts = _iter_runtimes(hass, node or None)
        if node and not rts:
            return {"ok": False, "error": f"node_not_found:{node}"}
        payload: dict[str, Any] = {
            "title": str(args.get("title") or "Background Thread"),
            "prompt": str(args.get("prompt") or ""),
        }
        if rts:
            payload["entry_id"] = rts[0][0]
        if args.get("session_id"):
            payload["session_id"] = str(args["session_id"])
        await hass.services.async_call(
            DOMAIN, "dispatch_thread", payload, blocking=True
        )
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
                "prompt": {"type": "string"},
                "session_id": {"type": "string"},
            },
        },
        read_only=False,
        category="agents",
    )
    async def _handoff(args: dict[str, Any]) -> dict[str, Any]:
        node = str(args.get("node") or "").strip()
        rts = _iter_runtimes(hass, node or None)
        if node and not rts:
            return {"ok": False, "error": f"node_not_found:{node}"}
        payload: dict[str, Any] = {
            "reason": str(args.get("reason") or "quota_exhausted"),
            "target_node": str(args.get("target_node") or "dell"),
        }
        if args.get("prompt"):
            payload["prompt"] = str(args["prompt"])
        if args.get("session_id"):
            payload["session_id"] = str(args["session_id"])
        if rts:
            payload["entry_id"] = rts[0][0]
        await hass.services.async_call(
            DOMAIN, "handoff_to_paseo", payload, blocking=True
        )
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
                "schedule_expr": {"type": "string", "default": "3600"},
            },
            "required": ["name", "prompt"],
        },
        read_only=False,
        category="agents",
    )
    async def _schedule(args: dict[str, Any]) -> dict[str, Any]:
        node = str(args.get("node") or "").strip()
        rts = _iter_runtimes(hass, node or None)
        if node and not rts:
            return {"ok": False, "error": f"node_not_found:{node}"}
        payload: dict[str, Any] = {
            "name": str(args["name"]),
            "prompt": str(args["prompt"]),
            "schedule_expr": str(args.get("schedule_expr") or "3600"),
        }
        if args.get("schedule_type"):
            payload["schedule_type"] = str(args["schedule_type"])
        if rts:
            payload["entry_id"] = rts[0][0]
        await hass.services.async_call(
            DOMAIN, "schedule_routine", payload, blocking=True
        )
        return {"ok": True, **payload}

    register_extra_fleet_tools(core, hass, _iter_runtimes)
    return core
