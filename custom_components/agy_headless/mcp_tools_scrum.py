"""Fleet Scrum MCP tools (list, create, comment internal/external, GitHub sync)."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Callable

    from homeassistant.core import HomeAssistant

    from . import AgyHeadlessRuntimeData
    from .mcp_core import McpServerCore


def register_scrum_fleet_mcp_tools(
    core: McpServerCore,
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
) -> None:
    """Register fleet-level Scrum Swarm Board MCP tools."""

    @core.tool(
        "fleet_scrum_list",
        "List Scrum Swarm Board tasks, executor routing, comments, and GitHub sync status.",
        {"type": "object", "properties": {"entry_id": {"type": "string"}}},
        read_only=True,
        category="scrum",
    )
    async def _list(args: dict[str, Any]) -> dict[str, Any]:
        runtimes = iter_runtimes(hass, args.get("entry_id"))
        if not runtimes:
            return {"ok": False, "error": "no_instance", "tasks": []}
        eid, rt = runtimes[0]
        try:
            res = await rt.client.async_scrum_request("GET", "api/scrum/state")
        except Exception as err:  # noqa: BLE001
            return {"ok": False, "entry_id": eid, "error": str(err), "tasks": []}
        return {**(res if isinstance(res, dict) else {"data": res}), "entry_id": eid}

    @core.tool(
        "fleet_scrum_create",
        "Create or deduplicate-update a Scrum task with Paseo/AGY routing and skill preset.",
        {
            "type": "object",
            "properties": {
                "entry_id": {"type": "string"},
                "title": {"type": "string"},
                "prompt": {"type": "string"},
                "repo_path": {"type": "string"},
                "repo_full_name": {"type": "string"},
                "priority": {"type": "string", "default": "P2"},
                "status": {"type": "string", "default": "planned"},
                "executor": {"type": "string", "enum": ["auto", "agy", "paseo"], "default": "auto"},
                "skill_preset": {"type": "string"},
                "target_node": {"type": "string"},
                "dedup_key": {"type": "string"},
            },
            "required": ["prompt"],
        },
        read_only=False,
        category="scrum",
    )
    async def _create(args: dict[str, Any]) -> dict[str, Any]:
        runtimes = iter_runtimes(hass, args.get("entry_id"))
        if not runtimes:
            return {"ok": False, "error": "no_instance"}
        eid, rt = runtimes[0]
        payload = {k: v for k, v in args.items() if k != "entry_id" and v is not None}
        payload.setdefault("title", str(args["prompt"])[:80])
        try:
            res = await rt.client.async_scrum_request("POST", "api/scrum/tasks", payload=payload)
        except Exception as err:  # noqa: BLE001
            return {"ok": False, "entry_id": eid, "error": str(err)}
        return {**(res if isinstance(res, dict) else {"data": res}), "entry_id": eid}

    @core.tool(
        "fleet_scrum_comment",
        "Add an internal (local-only) or external (GitHub-synced) comment on a Scrum task.",
        {
            "type": "object",
            "properties": {
                "entry_id": {"type": "string"},
                "task_id": {"type": "string"},
                "body": {"type": "string"},
                "visibility": {"type": "string", "enum": ["internal", "external"], "default": "internal"},
                "kind": {"type": "string", "default": "note"},
                "author": {"type": "string", "default": "fleet_mcp"},
            },
            "required": ["task_id", "body"],
        },
        read_only=False,
        category="scrum",
    )
    async def _comment(args: dict[str, Any]) -> dict[str, Any]:
        runtimes = iter_runtimes(hass, args.get("entry_id"))
        if not runtimes:
            return {"ok": False, "error": "no_instance"}
        eid, rt = runtimes[0]
        from urllib.parse import quote

        tid = str(args["task_id"]).strip()
        if not tid:
            return {"ok": False, "entry_id": eid, "error": "missing_task_id"}
        payload = {
            "body": args["body"],
            "visibility": args.get("visibility", "internal"),
            "kind": args.get("kind", "note"),
            "author": args.get("author", "fleet_mcp"),
        }
        try:
            res = await rt.client.async_scrum_request(
                "POST", f"api/scrum/tasks/{quote(tid, safe='')}/comments", payload=payload
            )
        except Exception as err:  # noqa: BLE001
            return {"ok": False, "entry_id": eid, "error": str(err)}
        return {**(res if isinstance(res, dict) else {"data": res}), "entry_id": eid}

    @core.tool(
        "fleet_scrum_sync_github",
        "Trigger bidirectional GitHub Projects v2 sync on the Scrum board.",
        {"type": "object", "properties": {"entry_id": {"type": "string"}}},
        read_only=False,
        category="scrum",
    )
    async def _sync(args: dict[str, Any]) -> dict[str, Any]:
        runtimes = iter_runtimes(hass, args.get("entry_id"))
        if not runtimes:
            return {"ok": False, "error": "no_instance"}
        eid, rt = runtimes[0]
        try:
            res = await rt.client.async_scrum_request("POST", "api/scrum/github/sync")
        except Exception as err:  # noqa: BLE001
            return {"ok": False, "entry_id": eid, "error": str(err)}
        return {**(res if isinstance(res, dict) else {"data": res}), "entry_id": eid}
