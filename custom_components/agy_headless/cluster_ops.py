"""Fleet-wide cluster token sync, smart-spread rebalancing, and summary helpers."""

from __future__ import annotations

import logging
import time
from typing import Any

from homeassistant.core import HomeAssistant

from .const import CONF_CLUSTER_ENABLED, CONF_IS_PRIMARY_NODE, DOMAIN
from .exceptions import AgyHeadlessError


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

    # Sort Primary Server first (0), then busy non-primary (1), then idle non-primary (2).
    active_runtimes = [
        (eid, rt)
        for eid, rt in runtimes
        if _entry_flag(hass, eid, CONF_CLUSTER_ENABLED, True)
    ]
    primary_ids = {
        eid
        for eid, _rt in active_runtimes
        if _entry_flag(hass, eid, CONF_IS_PRIMARY_NODE, False)
    }
    has_primary = bool(primary_ids)
    ordered = sorted(
        active_runtimes,
        key=lambda item: (
            0
            if item[0] in primary_ids
            else 1
            if bool((item[1].health_coordinator.data or {}).get("running"))
            else 2
        ),
    )
    claimed_accounts: set[str] = set()
    claimed_families: set[str] = set()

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
                paid_only=paid_only,
                allowed_emails=allowed,
                prefer_highest_tier=True,
            )
            shared_survivor = False
        else:
            target = pool.best_switch_candidate(
                exclude_emails=claimed_accounts | claimed_families,
                paid_only=paid_only,
                allowed_emails=allowed,
                prefer_lower_tier=has_primary,
            ) or pool.best_switch_candidate(
                exclude_emails=claimed_accounts,
                paid_only=paid_only,
                allowed_emails=allowed,
                prefer_lower_tier=has_primary,
            )
            if not target and has_primary:
                results[entry_id] = {
                    "ok": True,
                    "node": node_name,
                    "switched": False,
                    "reason": "reserved_for_primary",
                    "reserved_for_primary": True,
                }
                continue
            if not target:
                target = pool.best_switch_candidate(
                    paid_only=paid_only,
                    allowed_emails=allowed,
                )
            shared_survivor = bool(target and target.lower() in claimed_accounts)
        if not target:
            results[entry_id] = {
                "ok": False,
                "node": node_name,
                "reason": "no_healthy_candidate",
            }
            continue

        claimed_accounts.add(target.lower())
        claimed_families |= {s.lower() for s in pool.family_siblings(target)}

        if cur and target.lower() == cur.lower():
            results[entry_id] = {
                "ok": True,
                "node": node_name,
                "switched": False,
                "active_account": cur,
                "shared_last_survivor": shared_survivor,
            }
            continue

        try:
            res = await rt.client.async_switch_account(
                target, auto_resume=qc.auto_resume_enabled
            )
            actual = str((res or {}).get("active_account") or target).strip() or target
            if isinstance(res, dict) and "resumed_chats_count" in res:
                qdata["resumed_chats_count"] = res.get("resumed_chats_count")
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

    # Deduplicate accounts across instances by email using the first (freshest) instance snapshot.
    seen_accounts: dict[str, dict[str, Any]] = {}
    for inst in instances:
        for acc in inst.get("accounts") or []:
            em = str(acc.get("email") or "").strip()
            if not em:
                continue
            prev = seen_accounts.get(em)
            if prev is None or float(acc.get("last_checked") or 0) > float(
                prev.get("last_checked") or 0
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
    next_reset_email: str | None = None
    for em, a in seen_accounts.items():
        if a.get("status") != "quota_exhausted":
            continue
        rst = (
            a.get("available_at")
            or a.get("gemini_weekly_reset")
            or a.get("cooldown_until")
        )
        if (
            isinstance(rst, str)
            and rst
            and (next_reset_at is None or rst < next_reset_at)
        ):
            next_reset_at = rst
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
