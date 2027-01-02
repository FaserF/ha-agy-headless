"""Fleet A2A HTTP views: public agent-card.json and authenticated JSON-RPC 2.0 endpoint."""

from __future__ import annotations

import json
import logging
import time
import uuid
from pathlib import Path
from typing import TYPE_CHECKING, Any

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

try:
    from faserf_ha_templates.a2a_router_base import (  # type: ignore[import-not-found]
        build_agent_card,
        extract_bearer_token,
        is_internal_peer,
        jsonrpc_error,
        jsonrpc_result,
        parse_jsonrpc_request,
        verify_any_token,
    )
except ImportError:
    from .a2a_router_base import (
        build_agent_card,
        extract_bearer_token,
        is_internal_peer,
        jsonrpc_error,
        jsonrpc_result,
        parse_jsonrpc_request,
        verify_any_token,
    )

from .const import CONF_API_TOKEN, CONF_MCP_API_TOKEN, DOMAIN
from .router_service import _build_candidates, async_route_task

if TYPE_CHECKING:
    pass

_LOGGER = logging.getLogger(__name__)
_MAX_A2A_TASKS = 200
_CACHED_VERSION: str | None = None


def _get_integration_version() -> str:
    global _CACHED_VERSION
    if _CACHED_VERSION is not None:
        return _CACHED_VERSION
    manifest = Path(__file__).resolve().parent / "manifest.json"
    try:
        data = json.loads(manifest.read_text(encoding="utf-8"))
        _CACHED_VERSION = str(data.get("version") or "0.0.0")
    except (OSError, ValueError):
        _CACHED_VERSION = "0.0.0"
    return _CACHED_VERSION


def _collect_allowed_tokens(hass: HomeAssistant) -> set[str]:
    tokens: set[str] = set()
    domain_data = hass.data.get(DOMAIN, {})
    for tok in domain_data.get("_cluster_tokens", set()) or ():
        if str(tok).strip():
            tokens.add(str(tok).strip())
    ce = getattr(hass, "config_entries", None)
    if ce is not None:
        for entry in ce.async_entries(DOMAIN):
            merged = {**(entry.data or {}), **(entry.options or {})}
            for key in (CONF_API_TOKEN, CONF_MCP_API_TOKEN):
                val = str(merged.get(key) or "").strip()
                if val:
                    tokens.add(val)
    for eid, rt in domain_data.items():
        if str(eid).startswith("_"):
            continue
        client = getattr(rt, "client", None)
        tok = str(getattr(client, "api_token", "") or "").strip()
        if tok:
            tokens.add(tok)
    return tokens


def _is_authorized(hass: HomeAssistant, request: web.Request) -> bool:
    """Allow HA authenticated users, valid Bearer tokens, or direct internal peers."""
    if request.get("hass_user") is not None:
        return True
    token = extract_bearer_token(request.headers)
    if token and verify_any_token(token, _collect_allowed_tokens(hass)):
        return True
    # Reject reverse-proxied requests from bypassing auth via internal peer IP.
    if request.headers.get("X-Forwarded-For") or request.headers.get("X-Real-IP"):
        return False
    return is_internal_peer(request.remote)


def _sanitized_agents(hass: HomeAssistant) -> list[dict[str, Any]]:
    candidates, _lookup = _build_candidates(hass)
    return [
        {
            "entry_id": c.entry_id,
            "name": c.name,
            "runtime": c.runtime,
            "online": c.online,
            "sleeping": c.sleeping,
            "busy": c.busy,
            "quota_exhausted": c.quota_exhausted,
            "tos_healthy": c.tos_healthy,
            "quota_pct": c.quota_pct,
            "preferred_domains": list(c.preferred_domains),
            "context_usage_pct": c.context_usage_pct,
        }
        for c in candidates
    ]


class AgyAgentCardView(HomeAssistantView):
    """Public secret-free A2A agent card endpoint."""

    url = "/api/agy_headless/.well-known/agent-card.json"
    name = "api:agy_headless:agent_card"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def get(self, _request: web.Request) -> web.Response:
        card = build_agent_card(
            name="Antigravity Headless Fleet",
            description="Hardware- and quota-aware multi-node agent router and fleet supervisor.",
            url="/api/agy_headless/a2a",
            version=_get_integration_version(),
            skills=[
                {"id": "agents/discover", "name": "Discover fleet agents"},
                {"id": "agents/status", "name": "Get fleet health and quota status"},
                {"id": "a2a_orchestrate", "name": "Smart route and execute a task"},
                {
                    "id": "tasks/send",
                    "name": "Submit a task to the best available node",
                },
                {"id": "tasks/get", "name": "Retrieve task dispatch result"},
            ],
        )
        return web.json_response(card)


class AgyA2AView(HomeAssistantView):
    """Authenticated A2A JSON-RPC 2.0 endpoint for cross-agent orchestration."""

    url = "/api/agy_headless/a2a"
    name = "api:agy_headless:a2a"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def post(self, request: web.Request) -> web.Response:
        if not _is_authorized(self.hass, request):
            return web.json_response(
                jsonrpc_error(None, -32001, "Unauthorized"), status=401
            )
        try:
            payload = await request.json()
        except ValueError:
            return web.json_response(
                jsonrpc_error(None, -32700, "Parse error"), status=400
            )
        req_id, method, params, err = parse_jsonrpc_request(payload)
        if err is not None:
            return web.json_response(jsonrpc_error(req_id, -32600, err), status=400)

        tasks_store: dict[str, dict[str, Any]] = self.hass.data.setdefault(
            DOMAIN, {}
        ).setdefault("_a2a_tasks", {})

        if method in {"agents/discover", "a2a_list"}:
            agents = _sanitized_agents(self.hass)
            return web.json_response(
                jsonrpc_result(req_id, {"agents": agents, "count": len(agents)})
            )

        if method == "agents/status":
            agents = _sanitized_agents(self.hass)
            return web.json_response(
                jsonrpc_result(
                    req_id,
                    {
                        "total": len(agents),
                        "online": sum(1 for a in agents if a["online"]),
                        "busy": sum(1 for a in agents if a["busy"]),
                        "agents": agents,
                    },
                )
            )

        if method in {"message/send", "tasks/send", "a2a_orchestrate"}:
            prompt = str(params.get("prompt") or params.get("text") or "").strip()
            if not prompt and isinstance(params.get("message"), dict):
                raw_parts = params["message"].get("parts")
                parts = raw_parts if isinstance(raw_parts, list) else []
                prompt = " ".join(
                    str(p.get("text") or "") for p in parts if isinstance(p, dict)
                ).strip()
            if not prompt:
                return web.json_response(
                    jsonrpc_error(req_id, -32602, "prompt is required"), status=400
                )
            route_params = {**params, "prompt": prompt}
            res = await async_route_task(self.hass, route_params)
            requested_id = str(params.get("id") or params.get("task_id") or "").strip()
            task_id = requested_id if (requested_id and requested_id not in tasks_store) else uuid.uuid4().hex
            record = {
                "id": task_id,
                "status": "completed" if res.get("ok") else "failed",
                "updated_at": time.time(),
                "result": res,
            }
            tasks_store[task_id] = record
            while len(tasks_store) > _MAX_A2A_TASKS:
                tasks_store.pop(next(iter(tasks_store)))
            return web.json_response(jsonrpc_result(req_id, record))

        if method == "tasks/get":
            task_id = str(params.get("id") or params.get("task_id") or "").strip()
            found = tasks_store.get(task_id)
            if found is None:
                return web.json_response(
                    jsonrpc_error(req_id, -32004, f"Task not found: {task_id}"),
                    status=404,
                )
            return web.json_response(jsonrpc_result(req_id, found))

        return web.json_response(
            jsonrpc_error(req_id, -32601, f"Method not found: {method}"), status=404
        )


def async_register_a2a_views(hass: HomeAssistant) -> None:
    """Idempotently register Fleet A2A HTTP views."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("_a2a_views_registered") or not hasattr(hass, "http"):
        return
    hass.http.register_view(AgyAgentCardView(hass))
    hass.http.register_view(AgyA2AView(hass))
    domain_data["_a2a_views_registered"] = True
