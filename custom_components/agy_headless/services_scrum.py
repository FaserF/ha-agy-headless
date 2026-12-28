"""Scrum Swarm Board, comment, GitHub sync, and Sentinel intake HA services."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN

if TYPE_CHECKING:
    from collections.abc import Callable

    from . import AgyHeadlessRuntimeData


async def async_register_scrum_services(
    hass: HomeAssistant,
    iter_runtimes: Callable[
        [HomeAssistant, str | None], list[tuple[str, AgyHeadlessRuntimeData]]
    ],
) -> None:
    """Register Scrum Swarm Board services on the agy_headless domain."""

    async def _handle_create_scrum_task(call: ServiceCall) -> None:
        payload: dict[str, Any] = {
            "title": call.data.get("title") or call.data["prompt"][:60],
            "repo_path": call.data.get("repo_path", ""),
            "prompt": call.data["prompt"],
            "priority": call.data.get("priority", "P2"),
            "model": call.data.get("model", "hydrogen"),
            "thinking_level": call.data.get("thinking_level", "medium"),
            "status": call.data.get("status", "planned"),
        }
        for key in (
            "repo_full_name",
            "target_node",
            "source",
            "skill_preset",
            "autonomy_mode",
            "executor",
            "dedup_key",
            "issue_number",
            "issue_url",
            "branch_name",
            "pr_url",
            "pr_number",
        ):
            val = call.data.get(key)
            if val not in (None, ""):
                payload[key] = val
        for _eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request("POST", "api/scrum/tasks", payload=payload)

    async def _handle_add_scrum_subtask(call: ServiceCall) -> None:
        task_id = str(call.data["task_id"]).strip()
        for _eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request(
                "POST",
                f"api/scrum/tasks/{task_id}/subtasks",
                payload={"prompt": call.data["prompt"]},
            )

    async def _handle_add_scrum_comment(call: ServiceCall) -> None:
        task_id = str(call.data["task_id"]).strip()
        payload = {
            "body": call.data["body"],
            "visibility": call.data.get("visibility", "internal"),
            "kind": call.data.get("kind", "note"),
            "author": call.data.get("author", "ha"),
        }
        for _eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request(
                "POST",
                f"api/scrum/tasks/{task_id}/comments",
                payload=payload,
            )

    async def _handle_sync_scrum_github_projects(call: ServiceCall) -> None:
        for _eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request("POST", "api/scrum/github/sync")

    async def _handle_intake_sentinel_scrum_task(call: ServiceCall) -> None:
        payload = {k: v for k, v in dict(call.data).items() if k != "entry_id" and v is not None}
        for _eid, rt in iter_runtimes(hass, call.data.get("entry_id")):
            await rt.client.async_scrum_request("POST", "api/scrum/intake/sentinel", payload=payload)

    hass.services.async_register(
        DOMAIN,
        "create_scrum_task",
        _handle_create_scrum_task,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Optional("title"): cv.string,
                    vol.Optional("repo_path", default=""): cv.string,
                    vol.Optional("repo_full_name", default=""): cv.string,
                    vol.Optional("target_node", default=""): cv.string,
                    vol.Optional("source", default="manual"): cv.string,
                    vol.Optional("skill_preset", default=""): cv.string,
                    vol.Optional("autonomy_mode", default="branch_pr"): cv.string,
                    vol.Optional("executor", default="auto"): cv.string,
                    vol.Optional("dedup_key", default=""): cv.string,
                    vol.Optional("issue_number"): vol.Coerce(int),
                    vol.Optional("issue_url", default=""): cv.string,
                    vol.Optional("branch_name", default=""): cv.string,
                    vol.Optional("pr_url", default=""): cv.string,
                    vol.Optional("pr_number"): vol.Coerce(int),
                    vol.Required("prompt"): cv.string,
                    vol.Optional("priority", default="P2"): cv.string,
                    vol.Optional("model", default="hydrogen"): cv.string,
                    vol.Optional("thinking_level", default="medium"): cv.string,
                    vol.Optional("status", default="planned"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "add_scrum_subtask",
        _handle_add_scrum_subtask,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("task_id"): cv.string,
                    vol.Required("prompt"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "add_scrum_comment",
        _handle_add_scrum_comment,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("task_id"): cv.string,
                    vol.Required("body"): cv.string,
                    vol.Optional("visibility", default="internal"): vol.In(["internal", "external"]),
                    vol.Optional("kind", default="note"): cv.string,
                    vol.Optional("author", default="ha"): cv.string,
                }
            ),
        ),
    )
    hass.services.async_register(
        DOMAIN,
        "sync_scrum_github_projects",
        _handle_sync_scrum_github_projects,
        schema=cast(Any, vol.Schema({vol.Optional("entry_id"): cv.string})),
    )
    hass.services.async_register(
        DOMAIN,
        "intake_sentinel_scrum_task",
        _handle_intake_sentinel_scrum_task,
        schema=cast(
            Any,
            vol.Schema(
                {
                    vol.Optional("entry_id"): cv.string,
                    vol.Required("title"): cv.string,
                    vol.Optional("body", default=""): cv.string,
                    vol.Optional("repo_full_name", default=""): cv.string,
                    vol.Optional("repo_path", default=""): cv.string,
                    vol.Optional("severity", default="error"): cv.string,
                    vol.Optional("priority"): cv.string,
                    vol.Optional("autonomy_mode"): cv.string,
                    vol.Optional("source", default="sentinel"): cv.string,
                    vol.Optional("dedup_key", default=""): cv.string,
                    vol.Optional("executor", default="auto"): cv.string,
                    vol.Optional("skill_preset", default=""): cv.string,
                    vol.Optional("status", default=""): cv.string,
                    vol.Optional("branch_name", default=""): cv.string,
                    vol.Optional("issue_number"): vol.Coerce(int),
                    vol.Optional("issue_url", default=""): cv.string,
                    vol.Optional("pr_number"): vol.Coerce(int),
                    vol.Optional("pr_url", default=""): cv.string,
                    vol.Optional("comment_body", default=""): cv.string,
                    vol.Optional("comment_visibility", default="external"): vol.In(["internal", "external"]),
                    vol.Optional("auto_plan", default=False): cv.boolean,
                }
            ),
        ),
    )
