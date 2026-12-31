"""Central Fleet Supervisor Coordinator (quota failover, auto-compact, auto-reply, healing)."""

from __future__ import annotations

import logging
import time
from datetime import timedelta
from typing import TYPE_CHECKING, Any, cast

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

try:
    from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
        RetryTracker,
        is_context_overflow,
        is_destructive_text,
        is_transient_error,
        parse_csv_set,
    )
except ImportError:
    from .agent_supervisor_base import (
        RetryTracker,
        is_context_overflow,
        is_destructive_text,
        is_transient_error,
        parse_csv_set,
    )

from .const import (
    CONF_AUTO_COMPACT_ENABLED,
    CONF_AUTO_HEAL_ERRORS,
    CONF_AUTO_REPLY_ENABLED,
    CONF_COMPACT_THRESHOLD_PCT,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_HERMES_MANAGED_AUTO_REPLY,
    CONF_IDLE_AUTO_REPLY_MINUTES,
    CONF_MAX_AUTO_RETRIES,
    CONF_OMNIROUTE_MODEL,
    CONF_SUPERVISOR_ENABLED,
    CONF_SUPERVISOR_INTERVAL_SECONDS,
    DEFAULT_MAX_AUTO_RETRIES,
    DEFAULT_OMNIROUTE_MODEL,
    DOMAIN,
)
from .on_demand import async_maybe_auto_stop_idle_addon
from .supervisor_paseo import (
    async_dispatch_paseo_task,
    get_supervisor_config,
    list_paseo_candidates,
    pick_healthy_account,
)

if TYPE_CHECKING:
    from . import AgyHeadlessRuntimeData

_LOGGER = logging.getLogger(__name__)
SERVICE_RUN_SUPERVISOR_TICK = "run_supervisor_tick"


class AgyFleetSupervisorCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Singleton fleet supervisor overseeing all agy_headless and paseo entries."""

    def __init__(self, hass: HomeAssistant) -> None:
        cfg = get_supervisor_config(hass)
        interval = max(
            30, min(1800, int(cfg.get(CONF_SUPERVISOR_INTERVAL_SECONDS, 120)))
        )
        self.retry_tracker = RetryTracker(
            max_retries=int(cfg.get(CONF_MAX_AUTO_RETRIES, DEFAULT_MAX_AUTO_RETRIES))
        )
        self._last_healed_errors: dict[str, str] = {}
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_supervisor",
            update_interval=timedelta(seconds=interval),
        )

    async def _async_update_data(self) -> dict[str, Any]:
        return await self.async_run_tick(dry_run=False)

    async def _ask_omniroute(self, question: str, model: str) -> str:
        services = getattr(self.hass, "services", None)
        if services is None or not services.has_service("omniroute", "execute_ai_task"):
            return ""
        try:
            res = await services.async_call(
                "omniroute",
                "execute_ai_task",
                {
                    "prompt": f"An agent is waiting for a reply:\n{question}\n\nGive a concise, safe next step.",
                    "model": model,
                    "system_prompt": "Autonomous supervisor: unblock safely without approving destructive actions.",
                },
                blocking=True,
                return_response=True,
            )
            if isinstance(res, dict):
                return str(
                    res.get("text") or res.get("output") or res.get("response") or ""
                ).strip()
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Supervisor OmniRoute auto-reply failed: %s", err)
        return ""

    async def async_run_tick(self, *, dry_run: bool = False) -> dict[str, Any]:
        """Run one supervision cycle across all agy_headless and paseo nodes."""
        global_cfg = get_supervisor_config(self.hass)
        self.retry_tracker.max_retries = max(
            0, int(global_cfg.get(CONF_MAX_AUTO_RETRIES, DEFAULT_MAX_AUTO_RETRIES))
        )
        if not dry_run and not global_cfg.get(CONF_SUPERVISOR_ENABLED, True):
            return {"ok": True, "enabled": False, "actions": []}
        actions: list[dict[str, Any]] = []
        for eid, rt in list(self.hass.data.get(DOMAIN, {}).items()):
            if not str(eid).startswith("_") and hasattr(rt, "health_coordinator"):
                actions.extend(
                    await self._supervise_agy_node(
                        eid,
                        cast("AgyHeadlessRuntimeData", rt),
                        get_supervisor_config(self.hass, eid),
                        dry_run,
                    )
                )
        for item in list_paseo_candidates(self.hass):
            actions.extend(await self._supervise_paseo_node(item, global_cfg, dry_run))
        return {
            "ok": True,
            "dry_run": dry_run,
            "checked_at": time.time(),
            "actions_count": len(actions),
            "actions": actions,
        }

    async def _supervise_agy_node(
        self, eid: str, rt: AgyHeadlessRuntimeData, cfg: dict[str, Any], dry_run: bool
    ) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        stop_act = await async_maybe_auto_stop_idle_addon(
            self.hass, eid, rt, dry_run=dry_run
        )
        if stop_act is not None:
            out.append(stop_act)
            if not dry_run and stop_act.get("ok"):
                return out
        h = rt.health_coordinator.data or {}
        q = rt.quota_coordinator.data or {}
        is_busy = bool(h.get("running")) or int(h.get("agents_running") or 0) > 0
        active_ids = {str(s).strip() for s in (h.get("active_session_ids") or []) if s}
        sid = str(h.get("active_session_id") or "").strip() or None
        sid_is_active = bool(sid and sid in active_ids)
        threshold = float(cfg.get(CONF_COMPACT_THRESHOLD_PCT, 75))
        ctx_pct = q.get("context_usage_pct")
        auto_compact = bool(cfg.get(CONF_AUTO_COMPACT_ENABLED, True))
        if q.get("quota_exhausted") or h.get("quota_exhausted"):
            qc = rt.quota_coordinator
            if not getattr(qc, "auto_switch_enabled", True):
                out.append(
                    {
                        "entry_id": eid,
                        "runtime": "agy",
                        "kind": "quota_failover_skipped",
                        "reason": "auto_switch_disabled",
                        "dry_run": dry_run,
                    }
                )
            else:
                from .const import DEFAULT_AUTO_SWITCH_COOLDOWN

                last_sw = float(getattr(qc, "_last_auto_switch_ts", 0.0) or 0.0)
                if last_sw and (time.time() - last_sw) < DEFAULT_AUTO_SWITCH_COOLDOWN:
                    out.append(
                        {
                            "entry_id": eid,
                            "runtime": "agy",
                            "kind": "quota_failover_skipped",
                            "reason": "cooldown_active",
                            "dry_run": dry_run,
                        }
                    )
                else:
                    from .cluster_ops import collect_peer_usage

                    pool = getattr(qc, "_account_pool", None)
                    cur_acc = str(q.get("active_account") or "").strip()
                    manual_excl = parse_csv_set(cfg.get(CONF_EXCLUDED_ACCOUNTS))
                    if pool is not None and hasattr(pool, "best_switch_candidate"):
                        usage = collect_peer_usage(self.hass, eid, pool)
                        excl_all = (
                            ({cur_acc} if cur_acc else set())
                            | manual_excl
                            | usage["manual_excluded"]
                            | usage["claimed_others"]
                            | usage["peer_busy"]
                            | usage["peer_active"]
                            | usage["busy_family"]
                            | usage["active_family"]
                        )
                        allowed_set = {str(a).strip() for a in (q.get("accounts") or []) if a} or None
                        target = pool.best_switch_candidate(
                            exclude_emails=excl_all,
                            paid_only=not getattr(qc, "_allow_free_accounts", True),
                            allowed_emails=allowed_set,
                            node_priority=usage["node_priority"],
                        ) or pool.best_switch_candidate(
                            exclude_emails=({cur_acc} if cur_acc else set()) | manual_excl | usage["peer_busy"],
                            paid_only=False,
                            allowed_emails=allowed_set,
                            node_priority=usage["node_priority"],
                        )
                    else:
                        target = pick_healthy_account(q, manual_excl, cur_acc)
                    act: dict[str, Any] = {
                        "entry_id": eid,
                        "runtime": "agy",
                        "kind": "quota_failover",
                        "target_account": target,
                        "session_id": sid,
                        "dry_run": dry_run,
                    }
                    if not dry_run and target:
                        if pool is not None and hasattr(pool, "claim_account"):
                            pool.claim_account(target, eid, ttl=300.0)
                        try:
                            can_resume = not is_busy and not sid_is_active
                            try:
                                await rt.client.async_switch_account(
                                    target, auto_resume=can_resume, reason="supervisor_failover"
                                )
                            except TypeError:
                                await rt.client.async_switch_account(
                                    target, auto_resume=can_resume
                                )
                            qc._last_auto_switch_ts = time.time()
                            if (
                                auto_compact
                                and sid
                                and not is_busy
                                and not sid_is_active
                                and isinstance(ctx_pct, (int, float))
                                and ctx_pct >= threshold
                            ):
                                await rt.client.async_compact_session(sid)
                                act["compacted"] = True
                        except Exception as err:  # noqa: BLE001
                            act["error"] = str(err)
                    out.append(act)
        idle_min = float(
            h.get("unfinished_task_age_minutes") or h.get("idle_minutes") or 0.0
        )
        if h.get("waiting_for_user") and idle_min >= float(
            cfg.get(CONF_IDLE_AUTO_REPLY_MINUTES, 30)
        ):
            q_text = str(
                h.get("pending_question") or h.get("waiting_prompt") or ""
            ).strip()
            out.append(
                await self._handle_waiting_user(
                    eid, "agy", q_text, sid, cfg, dry_run, rt=rt
                )
            )
        err_raw = h.get("last_error") or h.get("last_diagnosis") or ""
        err_text = (
            str(err_raw.get("error") or err_raw.get("summary") or "")
            if isinstance(err_raw, dict)
            else str(err_raw)
        )
        err_fp = (
            str(err_raw.get("diag_id") or err_text)
            if isinstance(err_raw, dict)
            else err_text
        ).strip()
        if (
            cfg.get(CONF_AUTO_HEAL_ERRORS, True)
            and err_text
            and not is_busy
            and not sid_is_active
            and err_fp != self._last_healed_errors.get(eid)
        ):
            overflow = is_context_overflow(err_text)
            if overflow or is_transient_error(err_text):
                key = f"agy:{eid}:{sid or 'default'}"
                if self.retry_tracker.can_retry(key):
                    heal: dict[str, Any] = {
                        "entry_id": eid,
                        "runtime": "agy",
                        "kind": "auto_heal_overflow"
                        if overflow
                        else "auto_heal_transient",
                        "session_id": sid,
                        "dry_run": dry_run,
                    }
                    if not dry_run:
                        self.retry_tracker.record(key)
                        self._last_healed_errors[eid] = err_fp
                        try:
                            if overflow and sid and auto_compact:
                                await rt.client.async_compact_session(sid)
                                heal["compacted"] = True
                            await rt.client.async_resume_task(conversation_id=sid)
                            self.hass.bus.async_fire(
                                f"{DOMAIN}_supervisor_healed", heal
                            )
                        except Exception as err:  # noqa: BLE001
                            heal["error"] = str(err)
                    out.append(heal)
        return out

    async def _supervise_paseo_node(
        self, item: dict[str, Any], cfg: dict[str, Any], dry_run: bool
    ) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        eid, sid = item["entry_id"], item.get("session_id")
        if item.get("waiting_for_user") and float(
            item.get("idle_minutes") or 0.0
        ) >= float(cfg.get(CONF_IDLE_AUTO_REPLY_MINUTES, 30)):
            out.append(
                await self._handle_waiting_user(
                    eid,
                    "paseo",
                    str(item.get("pending_question") or ""),
                    sid,
                    cfg,
                    dry_run,
                    paseo=item,
                )
            )
        err_text = str(item.get("error_text") or "")
        if (
            cfg.get(CONF_AUTO_HEAL_ERRORS, True)
            and err_text
            and (is_context_overflow(err_text) or is_transient_error(err_text))
        ):
            key = f"paseo:{eid}:{sid or 'default'}"
            if self.retry_tracker.can_retry(key):
                heal = {
                    "entry_id": eid,
                    "runtime": "paseo",
                    "kind": "auto_heal_transient",
                    "dry_run": dry_run,
                }
                if not dry_run:
                    self.retry_tracker.record(key)
                    await async_dispatch_paseo_task(
                        self.hass,
                        item,
                        "Please continue after transient error.",
                        session_id=sid,
                    )
                    self.hass.bus.async_fire(f"{DOMAIN}_supervisor_healed", heal)
                out.append(heal)
        return out

    async def _handle_waiting_user(
        self,
        eid: str,
        runtime: str,
        question: str,
        sid: str | None,
        cfg: dict[str, Any],
        dry_run: bool,
        *,
        rt: AgyHeadlessRuntimeData | None = None,
        paseo: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        if is_destructive_text(question):
            payload = {
                "entry_id": eid,
                "runtime": runtime,
                "session_id": sid,
                "question": question[:300],
            }
            if not dry_run:
                self.hass.bus.async_fire(f"{DOMAIN}_approval_required", payload)
            return {**payload, "kind": "approval_required", "dry_run": dry_run}
        if cfg.get(CONF_HERMES_MANAGED_AUTO_REPLY, False):
            payload = {
                "entry_id": eid,
                "runtime": runtime,
                "session_id": sid,
                "question": question[:300],
                "delegated_to": "hermes",
            }
            if not dry_run:
                self.hass.bus.async_fire(f"{DOMAIN}_approval_required", payload)
            return {**payload, "kind": "delegated_to_hermes", "dry_run": dry_run}
        if not cfg.get(CONF_AUTO_REPLY_ENABLED, True):
            return {
                "entry_id": eid,
                "runtime": runtime,
                "kind": "auto_reply_disabled",
                "dry_run": dry_run,
            }
        if dry_run:
            return {
                "entry_id": eid,
                "runtime": runtime,
                "kind": "auto_reply",
                "dry_run": True,
            }
        reply = await self._ask_omniroute(
            question, str(cfg.get(CONF_OMNIROUTE_MODEL) or DEFAULT_OMNIROUTE_MODEL)
        )
        if not reply:
            return {
                "entry_id": eid,
                "runtime": runtime,
                "kind": "auto_reply_skipped",
                "reason": "no_omniroute_reply",
            }
        if runtime == "agy" and rt is not None:
            await rt.client.async_run_prompt(reply, session_id=sid)
        elif runtime == "paseo" and paseo is not None:
            await async_dispatch_paseo_task(self.hass, paseo, reply, session_id=sid)
        event_payload = {
            "entry_id": eid,
            "runtime": runtime,
            "session_id": sid,
            "reply": reply[:300],
        }
        self.hass.bus.async_fire(f"{DOMAIN}_supervisor_replied", event_payload)
        return {**event_payload, "kind": "auto_reply", "dry_run": False}


async def async_ensure_supervisor(hass: HomeAssistant) -> AgyFleetSupervisorCoordinator:
    """Create and register the singleton supervisor coordinator and service."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    existing = domain_data.get("_supervisor")
    if isinstance(existing, AgyFleetSupervisorCoordinator):
        return existing
    sup = AgyFleetSupervisorCoordinator(hass)
    domain_data["_supervisor"] = sup
    if hasattr(sup, "async_add_listener") and getattr(hass, "loop", None) is not None:
        domain_data["_supervisor_unsub"] = sup.async_add_listener(lambda: None)
    if not hass.services.has_service(DOMAIN, SERVICE_RUN_SUPERVISOR_TICK):

        async def _handle_tick(call: ServiceCall) -> dict[str, Any]:
            return await sup.async_run_tick(
                dry_run=bool(call.data.get("dry_run", False))
            )

        hass.services.async_register(
            DOMAIN,
            SERVICE_RUN_SUPERVISOR_TICK,
            _handle_tick,
            supports_response=SupportsResponse.OPTIONAL,
            schema=cast(
                Any, vol.Schema({vol.Optional("dry_run", default=False): bool})
            ),
        )
    return sup


async def async_unload_supervisor(hass: HomeAssistant) -> None:
    """Tear down singleton supervisor when the last agy_headless entry unloads."""
    domain_data = hass.data.get(DOMAIN, {})
    if any(
        not str(k).startswith("_") and hasattr(v, "client")
        for k, v in domain_data.items()
    ):
        return
    unsub = domain_data.pop("_supervisor_unsub", None)
    if callable(unsub):
        unsub()
    sup = domain_data.pop("_supervisor", None)
    if sup is not None and hasattr(sup, "async_shutdown"):
        await sup.async_shutdown()
    if hass.services.has_service(DOMAIN, SERVICE_RUN_SUPERVISOR_TICK):
        hass.services.async_remove(DOMAIN, SERVICE_RUN_SUPERVISOR_TICK)
