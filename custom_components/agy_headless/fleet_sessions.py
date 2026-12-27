"""Fleet session collection, swarm linking, triage counts, and HA event tracking."""

from __future__ import annotations

import logging
from typing import Any
from urllib.parse import urlencode

from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .supervisor_paseo import list_paseo_candidates

_LOGGER = logging.getLogger(__name__)

ATTENTION_STATES = frozenset({"needs_input", "waiting_approval", "blocked_quota", "error"})
VALID_TRIAGE = (
    "needs_input",
    "waiting_approval",
    "blocked_quota",
    "error",
    "running",
    "done",
    "idle",
    "archived",
)


def compute_counts(sessions: list[dict[str, Any]]) -> dict[str, int]:
    """Aggregate triage counters across all normalized session items."""
    counts = dict.fromkeys(VALID_TRIAGE, 0)
    total = 0
    for s in sessions:
        st = str(s.get("triage_state") or "idle")
        if st not in counts:
            st = "idle"
        counts[st] += 1
        if st != "archived":
            total += 1
    counts["total"] = total
    return counts


def _normalize_item(
    raw: dict[str, Any],
    *,
    default_source: str,
    node_entry_id: str,
    node_name: str,
) -> dict[str, Any] | None:
    sid = str(raw.get("session_id") or raw.get("id") or "").strip()
    if not sid:
        return None
    archived = bool(raw.get("archived", False))
    state = str(raw.get("triage_state") or "").strip().lower()
    if not state:
        if archived:
            state = "archived"
        elif raw.get("waiting_for_user"):
            state = "needs_input"
        elif raw.get("is_running") or "running" in str(raw.get("status") or "").lower():
            state = "running"
        else:
            state = "idle"
    if state not in VALID_TRIAGE:
        state = "idle"
    children = [str(c) for c in (raw.get("child_session_ids") or []) if c]
    return {
        "session_id": sid,
        "id": sid,
        "source": str(raw.get("source") or default_source).lower(),
        "node_entry_id": str(raw.get("node_entry_id") or node_entry_id),
        "node_name": str(raw.get("node_name") or node_name),
        "project": str(raw.get("project") or ""),
        "title": str(raw.get("title") or raw.get("name") or sid[:8]),
        "triage_state": state,
        "summary_1l": str(raw.get("summary_1l") or raw.get("subtitle") or "").strip()[:140],
        "summary_source": str(raw.get("summary_source") or "local_heuristic"),
        "summary_hash": str(raw.get("summary_hash") or ""),
        "pending_question": raw.get("pending_question"),
        "steps": list(raw.get("steps") or []),
        "parent_session_id": raw.get("parent_session_id") or None,
        "child_session_ids": children,
        "swarm_role": raw.get("swarm_role") or None,
        "context_pct": raw.get("context_pct"),
        "model": str(raw.get("model") or ""),
        "mode": str(raw.get("mode") or ""),
        "pinned": bool(raw.get("pinned", False)),
        "archived": archived or state == "archived",
        "muted": bool(raw.get("muted", False)),
        "updated_at": str(raw.get("updated_at") or ""),
    }


def _link_swarm_children(sessions: list[dict[str, Any]]) -> None:
    by_id = {s["session_id"]: s for s in sessions}
    for s in sessions:
        pid = s.get("parent_session_id")
        if pid and pid in by_id:
            parent_children = by_id[pid].setdefault("child_session_ids", [])
            if s["session_id"] not in parent_children:
                parent_children.append(s["session_id"])


async def async_collect_fleet_sessions(
    hass: HomeAssistant,
    *,
    include_archived: bool = False,
    query: str = "",
    project: str = "",
    source: str = "",
    limit: int = 200,
) -> dict[str, Any]:
    """Merge sessions from all agy_headless entries, Paseo candidates, and Hermes."""
    sessions: list[dict[str, Any]] = []
    seen: set[tuple[str, str]] = set()
    entries = hass.data.get(DOMAIN, {})
    qs = urlencode(
        {
            "include_triage": "true",
            "include_archived": "true" if include_archived else "false",
            "limit": max(1, min(int(limit), 500)),
            **({"q": query.strip()} if query.strip() else {}),
            **({"project": project.strip()} if project.strip() else {}),
        }
    )

    for entry_id, rt in list(entries.items()):
        if str(entry_id).startswith("_") or not hasattr(rt, "client"):
            continue
        node_name = str(getattr(getattr(rt, "device_info", None), "name", None) or entry_id)
        try:
            res = await rt.client.async_scrum_request("GET", f"api/sessions?{qs}")
            raw_list = res.get("sessions", []) if isinstance(res, dict) else []
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Fleet fetch failed for %s: %s", entry_id, err)
            raw_list = []
        for raw in raw_list:
            if not isinstance(raw, dict):
                continue
            item = _normalize_item(raw, default_source="agy", node_entry_id=str(entry_id), node_name=node_name)
            if not item:
                continue
            key = (item["node_entry_id"], item["session_id"])
            if key not in seen:
                seen.add(key)
                sessions.append(item)

    try:
        paseo_items = list_paseo_candidates(hass) or []
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Paseo candidates unavailable: %s", err)
        paseo_items = []
    for raw in paseo_items:
        if not isinstance(raw, dict):
            continue
        item = _normalize_item(
            raw,
            default_source="paseo",
            node_entry_id=str(raw.get("entry_id") or "paseo"),
            node_name=str(raw.get("name") or raw.get("node") or "Paseo"),
        )
        if item and (item["node_entry_id"], item["session_id"]) not in seen:
            seen.add((item["node_entry_id"], item["session_id"]))
            sessions.append(item)

    hermes_data = hass.data.get("ha_hermes_agent") or hass.data.get("hermes_agent")
    hermes_tasks = getattr(hermes_data, "tasks", None) or (
        hermes_data.get("tasks") if isinstance(hermes_data, dict) else None
    )
    if isinstance(hermes_tasks, list):
        for raw in hermes_tasks:
            if not isinstance(raw, dict):
                continue
            item = _normalize_item(
                raw,
                default_source="hermes",
                node_entry_id="hermes",
                node_name="Hermes",
            )
            if item and (item["node_entry_id"], item["session_id"]) not in seen:
                seen.add((item["node_entry_id"], item["session_id"]))
                sessions.append(item)

    _link_swarm_children(sessions)
    counts = compute_counts(sessions)

    q_low = query.strip().lower()
    p_low = project.strip().lower()
    s_low = source.strip().lower()
    filtered = [
        s
        for s in sessions
        if (include_archived or not s["archived"])
        and (not s_low or s["source"] == s_low)
        and (not p_low or s["project"].lower() == p_low)
        and (not q_low or q_low in f"{s['title']} {s['summary_1l']} {s['project']} {s['node_name']}".lower())
    ]
    filtered.sort(key=lambda x: (x["triage_state"] in ATTENTION_STATES, x["pinned"], x["updated_at"]), reverse=True)
    projects = sorted({s["project"] for s in sessions if s["project"]})
    nodes = sorted({s["node_name"] for s in sessions if s["node_name"]})
    return {"sessions": filtered[:limit], "counts": counts, "projects": projects, "nodes": nodes}


class FleetSessionTracker:
    """Track session triage transitions, fire Wave 0 HA events, and notify WS subscribers."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._last_states: dict[tuple[str, str], str] = {}
        self._archived: set[tuple[str, str]] = set()
        self._subscribers: list[Any] = []
        self._last_counts: dict[str, int] = {}

    def add_subscriber(self, callback: Any) -> Any:
        """Register a WS push callback and return an unsubscribe callable."""
        self._subscribers.append(callback)

        def _unsub() -> None:
            if callback in self._subscribers:
                self._subscribers.remove(callback)

        return _unsub

    def _emit_to_subscribers(self, payload: dict[str, Any]) -> None:
        for cb in list(self._subscribers):
            try:
                cb(payload)
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Fleet WS subscriber error: %s", err)

    def _process_session_transition(
        self,
        node_entry_id: str,
        session: dict[str, Any],
        prev_state: str | None,
        counts: dict[str, Any],
    ) -> None:
        session_id = str(session.get("session_id") or "")
        new_state = str(session.get("triage_state") or "")
        if not session_id:
            return
        key = (node_entry_id, session_id)
        old_state = self._last_states.get(key) or prev_state
        was_att = old_state in ATTENTION_STATES if old_state else False
        is_att = new_state in ATTENTION_STATES
        payload = {"session_id": session_id, "entry_id": node_entry_id, "session": session, "prev_state": old_state or ""}
        self._last_states[key] = new_state
        if counts:
            self._last_counts = dict(counts)
        if not was_att and is_att:
            ev_name = f"{DOMAIN}_session_error" if new_state in {"error", "blocked_quota"} else f"{DOMAIN}_session_needs_input"
            self.hass.bus.async_fire(ev_name, payload)
        elif was_att and not is_att:
            self.hass.bus.async_fire(f"{DOMAIN}_session_resolved", payload)
            if new_state == "done":
                self.hass.bus.async_fire(f"{DOMAIN}_session_completed", payload)
        elif old_state != new_state and new_state == "done":
            self.hass.bus.async_fire(f"{DOMAIN}_session_completed", payload)
        self._emit_to_subscribers(
            {
                "type": "fleet_sessions_delta",
                "session": session,
                "prev_state": old_state or "",
                "counts": counts or self._last_counts,
            }
        )

    def mark_archived(self, session_id: str) -> None:
        for key in list(self._last_states):
            if key[1] == session_id:
                self._archived.add(key)

    def unmark_archived(self, session_id: str) -> None:
        for key in list(self._archived):
            if key[1] == session_id:
                self._archived.discard(key)
