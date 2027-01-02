"""Fleet-wide cluster token sync, smart-spread rebalancing, and summary helpers."""

from __future__ import annotations

import logging
import time
from typing import Any

from homeassistant.core import HomeAssistant

from .const import (
    CONF_CLUSTER_ENABLED,
    CONF_IS_PRIMARY_NODE,
    CONF_NODE_PRIORITY,
    DOMAIN,
)
from .exceptions import AgyHeadlessError


def _node_priority(hass: HomeAssistant, entry_id: str) -> str:
    entries = getattr(hass, "config_entries", None)
    entry = entries.async_get_entry(entry_id) if entries is not None else None
    if entry is None:
        return "normal"
    merged = {**(entry.data or {}), **(entry.options or {})}
    raw = str(merged.get(CONF_NODE_PRIORITY) or "").strip().lower()
    if raw in {"low", "normal", "high"}:
        return raw
    return "high" if bool(merged.get(CONF_IS_PRIMARY_NODE, False)) else "normal"


def collect_peer_usage(
    hass: HomeAssistant,
    own_entry_id: str,
    pool: Any,
    *,
    now: float | None = None,
) -> dict[str, Any]:
    """Collect peer active/busy accounts, family siblings, claims, exclusions, and own priority."""
    from .const import CONF_EXCLUDED_ACCOUNTS
    try:
        from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
            parse_csv_set,
        )
    except ImportError:
        from .agent_supervisor_base import parse_csv_set

    cur_ts = time.time() if now is None else now
    manual_excluded: set[str] = set()
    ce = getattr(hass, "config_entries", None)
    if ce is not None:
        for entry in ce.async_entries(DOMAIN):
            opts = {**(entry.data or {}), **(entry.options or {})}
            manual_excluded |= parse_csv_set(opts.get(CONF_EXCLUDED_ACCOUNTS))
    peer_busy: set[str] = set()
    peer_active: set[str] = set()
    for eid, rt in hass.data.get(DOMAIN, {}).items():
        if eid == own_entry_id or str(eid).startswith("_"):
            continue
        qc = getattr(rt, "quota_coordinator", None)
        qdata = (qc.data if qc else None) or {}
        p_acc = str(
            qdata.get("active_account") or getattr(qc, "_last_active_account", None) or ""
        ).strip()
        if not p_acc:
            continue
        p_acc_l = p_acc.lower()
        peer_active.add(p_acc_l)
        hc = getattr(rt, "health_coordinator", None)
        hdata = (hc.data if hc else None) or {}
        if (
            qdata.get("running")
            or hdata.get("running")
            or int(qdata.get("agents_running") or hdata.get("agents_running") or 0) > 0
        ):
            peer_busy.add(p_acc_l)
    busy_family: set[str] = set()
    active_family: set[str] = set()
    for b_em in peer_busy:
        busy_family |= pool.family_siblings(b_em) if hasattr(pool, "family_siblings") else set()
    for a_em in peer_active:
        active_family |= pool.family_siblings(a_em) if hasattr(pool, "family_siblings") else set()
    claimed_others = pool.claimed_by_others(own_entry_id, now=cur_ts) if hasattr(pool, "claimed_by_others") else set()
    return {
        "peer_busy": peer_busy,
        "peer_active": peer_active,
        "busy_family": busy_family,
        "active_family": active_family,
        "claimed_others": claimed_others,
        "manual_excluded": manual_excluded,
        "node_priority": _node_priority(hass, own_entry_id),
    }


def _entry_flag(hass: HomeAssistant, entry_id: str, key: str, default: bool) -> bool:
    entries = getattr(hass, "config_entries", None)
    entry = entries.async_get_entry(entry_id) if entries is not None else None
    if entry is None:
        return default
    return bool((entry.options or {}).get(key, (entry.data or {}).get(key, default)))


_LOGGER = logging.getLogger(__name__)


def _iter_runtimes(hass: HomeAssistant) -> list[tuple[str, Any]]:
    entries = hass.data.get(DOMAIN, {})
    return [
        (str(eid), rt)
        for eid, rt in entries.items()
        if not str(eid).startswith("_") and hasattr(rt, "health_coordinator")
    ]


async def async_refresh_all_nodes(
    hass: HomeAssistant, *, force: bool = False
) -> dict[str, Any]:
    """Refresh all configured nodes (fast cached refresh or live quota probe)."""
    results: dict[str, dict[str, Any]] = {}
    errors: dict[str, str] = {}
    for entry_id, rt in _iter_runtimes(hass):
        node_name = getattr(rt.device_info, "name", None) or entry_id
        try:
            if force and hasattr(rt.client, "async_force_quota_probe"):
                await rt.client.async_force_quota_probe()
            qc = getattr(rt, "quota_coordinator", None)
            hc = getattr(rt, "health_coordinator", None)
            if qc is not None:
                if hasattr(qc, "async_force_refresh"):
                    await qc.async_force_refresh()
                elif hasattr(qc, "async_request_refresh"):
                    await qc.async_request_refresh()
            if hc is not None:
                if hasattr(hc, "async_refresh"):
                    await hc.async_refresh()
                elif hasattr(hc, "async_request_refresh"):
                    await hc.async_request_refresh()
            results[entry_id] = {"ok": True, "node": node_name, "force": force}
        except AgyHeadlessError as err:
            errors[entry_id] = str(err)
            results[entry_id] = {"ok": False, "node": node_name, "error": str(err)}
            _LOGGER.warning("Refresh failed on %s: %s", node_name, err)
    return {
        "ok": len(errors) < max(1, len(results)),
        "force": force,
        "results": results,
        "errors": errors,
        "ts": int(time.time()),
    }


async def async_sync_cluster_tokens(hass: HomeAssistant) -> dict[str, Any]:
    """Trigger bidirectional OAuth token and quota sync across all configured nodes."""
    results: dict[str, dict[str, Any]] = {}
    synced_accounts: list[str] = []
    errors: dict[str, str] = {}

    for entry_id, rt in _iter_runtimes(hass):
        node_name = getattr(rt.device_info, "name", None) or entry_id
        if not _entry_flag(hass, entry_id, CONF_CLUSTER_ENABLED, True):
            results[entry_id] = {
                "ok": True,
                "node": node_name,
                "skipped": "cluster_disabled",
            }
            continue
        try:
            pool = getattr(rt.quota_coordinator, "_account_pool", None)
            ha_claims = pool.active_claims() if pool and hasattr(pool, "active_claims") else None
            acc_tiers = pool.export_tier_overrides() if pool and hasattr(pool, "export_tier_overrides") else None
            try:
                sync_res = await rt.client.async_cluster_sync(
                    ha_claims=ha_claims, account_tiers=acc_tiers
                )
            except TypeError:
                sync_res = await rt.client.async_cluster_sync()
            acc_res = await rt.client.async_cluster_accounts_sync()
            imported = (
                list((acc_res or {}).get("imported") or [])
                if isinstance(acc_res, dict)
                else []
            )
            synced_accounts.extend(imported)
            await rt.quota_coordinator.async_force_refresh()
            results[entry_id] = {
                "ok": True,
                "node": node_name,
                "imported": imported,
                "peers_synced": len((sync_res or {}).get("peers_result") or {})
                if isinstance(sync_res, dict)
                else 0,
            }
        except AgyHeadlessError as err:
            errors[entry_id] = str(err)
            results[entry_id] = {"ok": False, "node": node_name, "error": str(err)}
            _LOGGER.warning("Cluster token sync failed on %s: %s", node_name, err)

    return {
        "ok": len(errors) < max(1, len(results)),
        "results": results,
        "imported": sorted(set(synced_accounts)),
        "errors": errors,
        "ts": int(time.time()),
    }


async def async_rebalance_cluster(hass: HomeAssistant) -> dict[str, Any]:
    """Coordinate smart-spread account assignment across all online nodes (with last-survivor sharing)."""
    runtimes = _iter_runtimes(hass)
    results: dict[str, dict[str, Any]] = {}
    switched: list[dict[str, Any]] = []
    errors: dict[str, str] = {}

    # Order: high (0), busy normal (1), idle normal (2), busy low (3), idle low (4).
    active_runtimes = [
        (eid, rt)
        for eid, rt in runtimes
        if _entry_flag(hass, eid, CONF_CLUSTER_ENABLED, True)
    ]
    priorities = {eid: _node_priority(hass, eid) for eid, _rt in active_runtimes}
    primary_ids = {eid for eid, p in priorities.items() if p == "high"}
    normal_ids = {eid for eid, p in priorities.items() if p == "normal"}
    has_primary = bool(primary_ids)
    has_higher = bool(primary_ids or normal_ids)
    ordered = sorted(
        active_runtimes,
        key=lambda item: (
            0
            if item[0] in primary_ids
            else (1 if bool((item[1].health_coordinator.data or {}).get("running")) else 2)
            if item[0] in normal_ids
            else (3 if bool((item[1].health_coordinator.data or {}).get("running")) else 4)
        ),
    )
    claimed_accounts: set[str] = set()
    claimed_families: set[str] = set()
    # Pre-seed offline peers' last-known-good accounts before iterating ordered nodes
    # so higher-priority nodes visited first do not steal an offline peer's account.
    for _eid, _rt in ordered:
        _qc = getattr(_rt, "quota_coordinator", None)
        if _qc is None or not getattr(
            _rt.health_coordinator, "last_update_success", False
        ):
            _last_acc = str(
                ((_qc.data if _qc else None) or {}).get("active_account")
                or getattr(_qc, "_last_active_account", None)
                or ""
            ).strip()
            if _last_acc:
                claimed_accounts.add(_last_acc.lower())
                if hasattr(_pool := getattr(_qc, "_account_pool", None), "family_siblings"):
                    claimed_families |= {s.lower() for s in _pool.family_siblings(_last_acc)}

    for entry_id, rt in ordered:
        node_name = getattr(rt.device_info, "name", None) or entry_id
        is_primary = entry_id in primary_ids
        qc = getattr(rt, "quota_coordinator", None)
        if qc is None or not getattr(
            rt.health_coordinator, "last_update_success", False
        ):
            results[entry_id] = {"ok": False, "node": node_name, "skipped": "offline"}
            continue
        qdata = dict(qc.data or {})
        cur = str(qdata.get("active_account") or "").strip()
        pool = qc._account_pool
        allowed = {str(a).strip() for a in (qdata.get("accounts") or []) if a} or None
        is_busy = bool((rt.health_coordinator.data or {}).get("running"))

        if (
            not is_primary
            and is_busy
            and cur
            and not qdata.get("quota_exhausted")
            and qdata.get("tos_healthy", True)
            and cur.lower() not in claimed_accounts
        ):
            claimed_accounts.add(cur.lower())
            claimed_families |= {s.lower() for s in pool.family_siblings(cur)}
            results[entry_id] = {
                "ok": True,
                "node": node_name,
                "active_account": cur,
                "reason": "kept_busy",
            }
            continue

        paid_only = not getattr(qc, "_allow_free_accounts", True)
        if is_primary:
            target = pool.best_switch_candidate(
                exclude_emails=claimed_accounts | claimed_families,
                paid_only=paid_only,
                allowed_emails=allowed,
                node_priority="high",
            ) or pool.best_switch_candidate(
                paid_only=paid_only,
                allowed_emails=allowed,
                node_priority="high",
            )
            shared_survivor = bool(target and target.lower() in claimed_accounts)
        else:
            prio = priorities.get(entry_id) or "normal"
            target = pool.best_switch_candidate(
                exclude_emails=claimed_accounts | claimed_families,
                paid_only=paid_only,
                allowed_emails=allowed,
                node_priority=prio,
            ) or pool.best_switch_candidate(
                exclude_emails=claimed_accounts,
                paid_only=paid_only,
                allowed_emails=allowed,
                node_priority=prio,
            )
            if not target and (has_primary or (prio == "low" and has_higher)):
                rsn = "reserved_for_primary" if has_primary else "reserved_for_higher_priority"
                results[entry_id] = {
                    "ok": True,
                    "node": node_name,
                    "switched": False,
                    "reason": rsn,
                    "reserved_for_primary": has_primary,
                }
                continue
            if not target:
                target = pool.best_switch_candidate(
                    paid_only=paid_only,
                    allowed_emails=allowed,
                    node_priority=prio,
                )
            shared_survivor = bool(target and target.lower() in claimed_accounts)
        if not target:
            results[entry_id] = {"ok": False, "node": node_name, "reason": "no_healthy_candidate"}
            continue

        prev_claimed_accounts = set(claimed_accounts)
        prev_claimed_families = set(claimed_families)
        claimed_accounts.add(target.lower())
        claimed_families |= {s.lower() for s in pool.family_siblings(target)}
        if hasattr(pool, "claim_account"):
            pool.claim_account(target, entry_id, ttl=300.0)

        if cur and target.lower() == cur.lower():
            results[entry_id] = {"ok": True, "node": node_name, "switched": False, "active_account": cur, "shared_last_survivor": shared_survivor}
            continue

        try:
            try:
                res = await rt.client.async_switch_account(
                    target,
                    auto_resume=qc.auto_resume_enabled,
                    reason="cluster_rebalance",
                )
            except TypeError:
                res = await rt.client.async_switch_account(
                    target, auto_resume=qc.auto_resume_enabled
                )
            actual = str((res or {}).get("active_account") or target).strip() or target
            if isinstance(res, dict):
                for key in (
                    "resumed_chats_count",
                    "resumed_session_ids",
                    "failed_session_ids",
                    "failed_sessions",
                ):
                    if key in res:
                        qdata[key] = res.get(key)
            qc.emit_account_switched(cur, actual, "cluster_rebalance", qdata)
            if hasattr(qc, "_async_save_cache"):
                await qc._async_save_cache()
            await qc.async_force_refresh()
            switched.append(
                {
                    "entry_id": entry_id,
                    "node": node_name,
                    "from": cur,
                    "to": actual,
                    "shared_last_survivor": shared_survivor,
                }
            )
            results[entry_id] = {
                "ok": True,
                "node": node_name,
                "switched": True,
                "from": cur,
                "to": actual,
                "shared_last_survivor": shared_survivor,
            }
        except AgyHeadlessError as err:
            claimed_accounts = prev_claimed_accounts
            claimed_families = prev_claimed_families
            if hasattr(pool, "release_claim"):
                pool.release_claim(entry_id)
            errors[entry_id] = str(err)
            results[entry_id] = {"ok": False, "node": node_name, "error": str(err)}
            _LOGGER.warning(
                "Cluster rebalance switch failed on %s -> %s: %s",
                node_name,
                target,
                err,
            )

    return {
        "ok": len(errors) == 0,
        "switched": switched,
        "results": results,
        "errors": errors,
        "ts": int(time.time()),
    }


def build_fleet_summary(instances: list[dict[str, Any]]) -> dict[str, Any]:
    """Compute fleet-level health, pool totals, shared accounts, and earliest next reset."""
    usage_by_email: dict[str, list[str]] = {}
    auth_error_nodes: list[str] = []
    nodes_online = 0

    for inst in instances:
        name = str(inst.get("name") or inst.get("entry_id") or "node")
        if inst.get("healthy"):
            nodes_online += 1
        diag = inst.get("auto_switch_diagnostics") or {}
        if isinstance(diag, dict) and diag.get("state") == "auth_error":
            auth_error_nodes.append(name)
        act = str(inst.get("active_account") or "").strip()
        if act:
            usage_by_email.setdefault(act, []).append(name)

    from .quota_reset_watcher import _parse_iso_ts

    def _ts_epoch(raw: Any) -> float:
        if isinstance(raw, (int, float)) and not isinstance(raw, bool):
            return float(raw)
        try:
            return float(str(raw or "").strip())
        except ValueError:
            return _parse_iso_ts(raw)

    # Deduplicate accounts across instances by email using the first (freshest) instance snapshot.
    seen_accounts: dict[str, dict[str, Any]] = {}
    for inst in instances:
        for acc in inst.get("accounts") or []:
            em = str(acc.get("email") or "").strip()
            if not em:
                continue
            prev = seen_accounts.get(em)
            if prev is None or _ts_epoch(acc.get("last_checked")) > _ts_epoch(
                prev.get("last_checked")
            ):
                seen_accounts[em] = acc

    healthy = sum(1 for a in seen_accounts.values() if a.get("status") == "ok")
    exhausted = sum(
        1 for a in seen_accounts.values() if a.get("status") == "quota_exhausted"
    )
    tos_banned = sum(
        1 for a in seen_accounts.values() if a.get("status") == "tos_violation"
    )
    expired_tokens = sum(
        1
        for a in seen_accounts.values()
        if str(a.get("token_status") or "")
        in ("expired_refreshable", "expired_no_refresh", "corrupt")
    )
    shared_accounts = {
        em: nodes for em, nodes in usage_by_email.items() if len(nodes) > 1
    }

    next_reset_at: str | None = None
    next_reset_ts: float | None = None
    next_reset_email: str | None = None
    for em, a in seen_accounts.items():
        if a.get("status") != "quota_exhausted":
            continue
        rst = (
            a.get("available_at")
            or a.get("gemini_weekly_reset")
            or a.get("cooldown_until")
        )
        rst_ts = _ts_epoch(rst)
        if isinstance(rst, str) and rst and rst_ts > 0 and (next_reset_ts is None or rst_ts < next_reset_ts):
            next_reset_at = rst
            next_reset_ts = rst_ts
            next_reset_email = em

    return {
        "nodes_total": len(instances),
        "nodes_online": nodes_online,
        "total_accounts": len(seen_accounts),
        "healthy_accounts": healthy,
        "exhausted_accounts": exhausted,
        "tos_banned_accounts": tos_banned,
        "expired_tokens": expired_tokens,
        "shared_accounts": shared_accounts,
        "auth_error_nodes": auth_error_nodes,
        "usage_by_email": usage_by_email,
        "next_reset_at": next_reset_at,
        "next_reset_email": next_reset_email,
    }
