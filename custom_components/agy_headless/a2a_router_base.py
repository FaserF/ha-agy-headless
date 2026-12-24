"""Zero-dependency pure-Python A2A JSON-RPC 2.0 protocol helpers.

Vendored fallback matching the ``faserf_ha_templates.a2a_router_base`` contract.
"""

from __future__ import annotations

import hmac
from collections.abc import Mapping
from typing import Any

JSONRPC_VERSION = "2.0"
A2A_PROTOCOL_VERSION = "0.2.1"

# RFC 1918 + loopback + IPv6 link-local/ULA checks (no external deps)
_INTERNAL_PREFIXES = (
    "127.",
    "::1",
    "10.",
    "172.16.",
    "172.17.",
    "172.18.",
    "172.19.",
    "172.20.",
    "172.21.",
    "172.22.",
    "172.23.",
    "172.24.",
    "172.25.",
    "172.26.",
    "172.27.",
    "172.28.",
    "172.29.",
    "172.30.",
    "172.31.",
    "192.168.",
    "fc",
    "fd",
    "fe80:",
)


def is_internal_peer(remote_ip: str | None) -> bool:
    """Return True if remote IP belongs to loopback or private Docker/Supervisor LAN."""
    ip = str(remote_ip or "").strip().lower()
    if not ip:
        return False
    if ip.startswith("::ffff:"):
        ip = ip[7:]
    return ip == "localhost" or ip.startswith(_INTERNAL_PREFIXES)


def extract_bearer_token(headers: Mapping[str, str]) -> str:
    """Extract bearer token from Authorization header."""
    for key, val in headers.items():
        if str(key).lower() == "authorization":
            raw = str(val).strip()
            if raw.lower().startswith("bearer "):
                return raw[7:].strip()
            return raw
    return ""


def verify_any_token(provided: str, expected_tokens: set[str]) -> bool:
    """Constant-time check against a non-empty set of allowed tokens."""
    if not provided or not expected_tokens:
        return False
    prov_bytes = provided.encode("utf-8")
    matched = False
    for expected in expected_tokens:
        if expected and hmac.compare_digest(prov_bytes, expected.encode("utf-8")):
            matched = True
    return matched


def jsonrpc_result(req_id: Any, result: Any) -> dict[str, Any]:
    """Build a JSON-RPC 2.0 success response."""
    return {"jsonrpc": JSONRPC_VERSION, "id": req_id, "result": result}


def jsonrpc_error(
    req_id: Any, code: int, message: str, data: Any = None
) -> dict[str, Any]:
    """Build a JSON-RPC 2.0 error response."""
    err: dict[str, Any] = {"code": code, "message": str(message)}
    if data is not None:
        err["data"] = data
    return {"jsonrpc": JSONRPC_VERSION, "id": req_id, "error": err}


def parse_jsonrpc_request(payload: Any) -> tuple[Any, str, dict[str, Any], str | None]:
    """Validate and unpack a JSON-RPC 2.0 request.

    Returns ``(req_id, method, params, error_message)``.
    """
    if not isinstance(payload, dict):
        return None, "", {}, "Invalid Request: expected JSON object"
    req_id = payload.get("id")
    method = payload.get("method")
    if not isinstance(method, str) or not method.strip():
        return req_id, "", {}, "Invalid Request: missing method"
    params = payload.get("params")
    if params is None:
        params = {}
    if not isinstance(params, dict):
        return req_id, "", {}, "Invalid Params: expected object"
    return req_id, method.strip(), params, None


def build_agent_card(
    *,
    name: str,
    description: str,
    url: str,
    version: str,
    skills: list[dict[str, Any]],
    provider: str = "Home Assistant",
) -> dict[str, Any]:
    """Build a public, secret-free A2A agent-card.json document."""
    return {
        "name": name,
        "description": description,
        "url": url,
        "version": version,
        "protocolVersion": A2A_PROTOCOL_VERSION,
        "provider": {"organization": provider},
        "capabilities": {
            "streaming": False,
            "pushNotifications": False,
            "stateTransitionHistory": True,
        },
        "defaultInputModes": ["text/plain", "application/json"],
        "defaultOutputModes": ["text/plain", "application/json"],
        "skills": skills,
    }
