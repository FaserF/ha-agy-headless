"""Reverse-WebSocket & HTTP endpoints for native Android 17+ (AVF Debian) nodes."""

from __future__ import annotations

import asyncio
import hmac
import logging
import time
from typing import Any

import aiohttp
from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from .const import DOMAIN, NODE_STATE_STORAGE_KEY, NODE_STATE_STORAGE_VERSION

_LOGGER = logging.getLogger(__name__)

PROTOCOL_VERSION = 1


def _get_node_registry(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    domain_data = hass.data.setdefault(DOMAIN, {})
    return domain_data.setdefault("_android_nodes", {})


def _get_backup_store(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    domain_data = hass.data.setdefault(DOMAIN, {})
    return domain_data.setdefault("_node_backups", {})


def _get_task_queue(hass: HomeAssistant) -> dict[str, list[dict[str, Any]]]:
    domain_data = hass.data.setdefault(DOMAIN, {})
    return domain_data.setdefault("_node_task_queue", {})


def _get_node_store_lock(hass: HomeAssistant) -> asyncio.Lock:
    domain_data = hass.data.setdefault(DOMAIN, {})
    lock = domain_data.get("_node_state_lock")
    if lock is None:
        lock = asyncio.Lock()
        domain_data["_node_state_lock"] = lock
    return lock


def _get_node_store(hass: HomeAssistant) -> Any | None:
    """Return or lazily construct the HA Store for ws_node backups and task queue."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if "_node_state_store" in domain_data:
        return domain_data["_node_state_store"]
    if getattr(hass, "config", None) is None:
        return None
    try:
        from homeassistant.helpers.storage import Store
    except ImportError:
        return None
    try:
        store: Any = Store(hass, NODE_STATE_STORAGE_VERSION, NODE_STATE_STORAGE_KEY)
    except (AttributeError, RuntimeError, TypeError) as err:
        _LOGGER.debug("Skipping ws_node Store initialization: %s", err)
        return None
    domain_data["_node_state_store"] = store
    return store


async def async_load_node_store(hass: HomeAssistant) -> None:
    """Load persisted node backups and queued tasks from HA Store once."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("_node_state_loaded"):
        return
    async with _get_node_store_lock(hass):
        if domain_data.get("_node_state_loaded"):
            return
        store = _get_node_store(hass)
        if store is None:
            return
        try:
            loaded = await store.async_load()
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Failed to load ws_node Store: %s", err)
            return
        if isinstance(loaded, dict):
            backups = _get_backup_store(hass)
            raw_backups = loaded.get("backups")
            if isinstance(raw_backups, dict):
                for node_id, payload in raw_backups.items():
                    nid = str(node_id).strip()
                    if nid and isinstance(payload, dict) and nid not in backups:
                        backups[nid] = payload
            queue = _get_task_queue(hass)
            raw_queue = loaded.get("task_queue")
            if isinstance(raw_queue, dict):
                for node_id, items in raw_queue.items():
                    nid = str(node_id).strip()
                    if nid and isinstance(items, list):
                        valid = [item for item in items if isinstance(item, dict)]
                        if valid:
                            queue[nid] = valid + queue.get(nid, [])
        domain_data["_node_state_loaded"] = True


async def async_save_node_store(hass: HomeAssistant) -> None:
    """Persist node backups and queued tasks to HA Store."""
    store = _get_node_store(hass)
    if store is None:
        return
    async with _get_node_store_lock(hass):
        payload: dict[str, Any] = {
            "backups": dict(_get_backup_store(hass)),
            "task_queue": {
                nid: list(items) for nid, items in _get_task_queue(hass).items() if items
            },
        }
        try:
            await store.async_save(payload)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Failed to persist ws_node Store: %s", err)


def _schedule_node_store_save(hass: HomeAssistant) -> None:
    """Best-effort async save trigger for synchronous queue callers."""
    domain_data = hass.data.get(DOMAIN, {})
    if "_node_state_store" not in domain_data:
        return
    create_task = getattr(hass, "async_create_task", None)
    if callable(create_task):
        create_task(async_save_node_store(hass))


def _authorize_request(hass: HomeAssistant, request: web.Request) -> bool:
    """Validate Bearer AGY_CLUSTER_TOKEN / entry api_token."""
    auth = request.headers.get("Authorization", "").strip()
    if not auth.lower().startswith("bearer "):
        return False
    token = auth[7:].strip()
    if not token:
        return False
    tok_b = token.encode("utf-8")
    entries = hass.data.get(DOMAIN, {})
    for key, rt in entries.items():
        if str(key).startswith("_"):
            continue
        client = getattr(rt, "client", None)
        expected = str(
            getattr(client, "api_token", "") or getattr(client, "_api_token", "") or ""
        ).strip()
        if expected and hmac.compare_digest(tok_b, expected.encode("utf-8")):
            return True
    configured_tokens = entries.get("_cluster_tokens", set())
    return any(
        hmac.compare_digest(tok_b, str(cand).encode("utf-8")) for cand in configured_tokens if cand
    )


def queue_task_for_node(hass: HomeAssistant, node_id: str, task: dict[str, Any]) -> int:
    """Queue an incoming task for a node currently in ``sleeping_idle``."""
    queue = _get_task_queue(hass).setdefault(node_id, [])
    queue.append({**task, "queued_at": int(time.time())})
    _schedule_node_store_save(hass)
    return len(queue)


async def async_queue_task_for_node(
    hass: HomeAssistant, node_id: str, task: dict[str, Any]
) -> int:
    """Queue a task for a sleeping node and persist immediately to HA Store."""
    await async_load_node_store(hass)
    queue = _get_task_queue(hass).setdefault(node_id, [])
    queue.append({**task, "queued_at": int(time.time())})
    await async_save_node_store(hass)
    return len(queue)


def record_node_state(
    hass: HomeAssistant, node_id: str, payload: dict[str, Any]
) -> dict[str, Any]:
    """Update Android node state (modeling ``sleeping_idle`` as healthy standby)."""
    state = str(payload.get("state") or "online").strip().lower()
    if state not in {"online", "busy", "sleeping_idle", "offline"}:
        state = "online"
    record = {
        "node_id": node_id,
        "state": state,
        "healthy": state in {"online", "busy", "sleeping_idle"},
        "reason": payload.get("reason"),
        "battery_pct": payload.get("battery_pct"),
        "charging": payload.get("charging"),
        "thermal_state": payload.get("thermal_state"),
        "adb_connected": payload.get("adb_connected"),
        "dirty_repos": int(payload.get("dirty_repos") or 0),
        "phone_control_mode": payload.get("phone_control_mode", "standard"),
        "updated_at": int(time.time()),
    }
    _get_node_registry(hass)[node_id] = record
    return record


class AgyNodeHealthView(HomeAssistantView):
    """Health & protocol-version endpoint for companion verification."""

    url = "/api/agy_headless/health"
    name = "api:agy_headless:health"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def get(self, request: web.Request) -> web.Response:
        if not _authorize_request(self.hass, request):
            return web.json_response({"error": "unauthorized"}, status=401)
        return web.json_response(
            {
                "status": "ok",
                "protocol_version": PROTOCOL_VERSION,
                "nodes": len(_get_node_registry(self.hass)),
            }
        )


class AgyNodeStateView(HomeAssistantView):
    """Receive synchronous node state updates (e.g. ``sleeping_idle`` before poweroff)."""

    url = "/api/agy_headless/node/state"
    name = "api:agy_headless:node:state"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def post(self, request: web.Request) -> web.Response:
        if not _authorize_request(self.hass, request):
            return web.json_response({"error": "unauthorized"}, status=401)
        try:
            data = await request.json()
        except ValueError:
            return web.json_response({"error": "invalid_json"}, status=400)
        if not isinstance(data, dict):
            return web.json_response({"error": "invalid_json"}, status=400)
        node_id = str(data.get("node_id") or "").strip()
        if not node_id:
            return web.json_response({"error": "missing node_id"}, status=400)
        rec = record_node_state(self.hass, node_id, data)
        return web.json_response({"ok": True, "node": rec})


class AgyNodeBackupView(HomeAssistantView):
    """Store and retrieve node config + workspace-manifest backups."""

    url = "/api/agy_headless/backup"
    name = "api:agy_headless:backup"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def post(self, request: web.Request) -> web.Response:
        if not _authorize_request(self.hass, request):
            return web.json_response({"error": "unauthorized"}, status=401)
        try:
            data = await request.json()
        except ValueError:
            return web.json_response({"error": "invalid_json"}, status=400)
        if not isinstance(data, dict):
            return web.json_response({"error": "invalid_json"}, status=400)
        node_id = str(data.get("node_id") or "").strip()
        if not node_id:
            return web.json_response({"error": "missing node_id"}, status=400)
        await async_load_node_store(self.hass)
        _get_backup_store(self.hass)[node_id] = data
        await async_save_node_store(self.hass)
        return web.json_response({"ok": True, "node_id": node_id})

    async def get(self, request: web.Request) -> web.Response:
        if not _authorize_request(self.hass, request):
            return web.json_response({"error": "unauthorized"}, status=401)
        await async_load_node_store(self.hass)
        node_id = request.query.get("node_id", "").strip()
        backup = _get_backup_store(self.hass).get(node_id)
        if backup is None:
            return web.json_response({"error": "not_found"}, status=404)
        return web.json_response({"ok": True, "backup": backup})


class AgyNodeWebSocketView(HomeAssistantView):
    """Dedicated NAT-free Reverse-WebSocket endpoint for Android 17 AVF nodes."""

    url = "/api/agy_headless/ws/node"
    name = "api:agy_headless:ws:node"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def get(self, request: web.Request) -> web.StreamResponse:
        if not _authorize_request(self.hass, request):
            return web.json_response({"error": "unauthorized"}, status=401)
        ws = web.WebSocketResponse(heartbeat=30.0)
        await ws.prepare(request)
        node_id = request.query.get("node_id", "android-unknown").strip() or "android-unknown"
        await async_load_node_store(self.hass)
        active_ws = self.hass.data.setdefault(DOMAIN, {}).setdefault("_active_node_ws", {})
        active_ws[node_id] = ws
        record_node_state(self.hass, node_id, {"state": "online"})
        queued = list(_get_task_queue(self.hass).get(node_id) or [])
        if queued:
            try:
                await ws.send_json({"type": "queued_tasks", "tasks": queued})
            except Exception as exc:
                # Keep queued tasks persisted if send fails during connect.
                _LOGGER.debug("Deferred queued task send failed for %s: %s", node_id, exc)
            else:
                _get_task_queue(self.hass).pop(node_id, None)
                await async_save_node_store(self.hass)
        try:
            async for msg in ws:
                if msg.type == aiohttp.WSMsgType.TEXT:
                    try:
                        payload = msg.json()
                    except ValueError:
                        continue
                    if not isinstance(payload, dict):
                        continue
                    msg_type = payload.get("type")
                    if msg_type == "heartbeat":
                        rec = record_node_state(self.hass, node_id, payload)
                        await ws.send_json({"type": "ack", "node": rec})
                    elif msg_type == "account_switch_request":
                        target = str(payload.get("target_account") or "").strip()
                        self.hass.bus.async_fire(
                            f"{DOMAIN}_cluster_account_switch",
                            {
                                "node_id": node_id,
                                "target_account": target,
                                "reason": str(payload.get("reason") or "cluster_sync"),
                            },
                        )
                        await ws.send_json(
                            {
                                "type": "account_switch_ack",
                                "target_account": target,
                                "ok": True,
                            }
                        )
                    elif msg_type == "accounts_sync":
                        pool = self.hass.data.get(DOMAIN, {}).get("_account_pool")
                        summary = (
                            pool.export() if pool and hasattr(pool, "export") else {}
                        )
                        await ws.send_json(
                            {
                                "type": "accounts_sync_ack",
                                "accounts": list(summary.keys()),
                            }
                        )
        finally:
            if active_ws.get(node_id) is ws:
                active_ws.pop(node_id, None)
                cur = _get_node_registry(self.hass).get(node_id)
                if cur and cur.get("state") != "sleeping_idle":
                    record_node_state(self.hass, node_id, {"state": "offline"})
            _LOGGER.debug("Reverse-WS closed for node %s", node_id)
        return ws


def async_register_node_views(hass: HomeAssistant) -> None:
    """Register Reverse-WS and Android node HTTP views once."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("_node_views_registered"):
        return
    if hasattr(hass, "http") and hasattr(hass.http, "register_view"):
        hass.http.register_view(AgyNodeHealthView(hass))
        hass.http.register_view(AgyNodeStateView(hass))
        hass.http.register_view(AgyNodeBackupView(hass))
        hass.http.register_view(AgyNodeWebSocketView(hass))
        domain_data["_node_views_registered"] = True
