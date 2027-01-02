"""Safe Paseo runtime discovery, dispatch, and supervisor config helpers."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.helpers.aiohttp_client import async_get_clientsession

try:
    from faserf_ha_templates.agent_supervisor_base import (  # type: ignore[import-not-found]
        parse_csv_tuple,
    )
except ImportError:
    from .agent_supervisor_base import parse_csv_tuple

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
    CONF_PREFERRED_DOMAINS,
    CONF_SUPERVISOR_ENABLED,
    CONF_SUPERVISOR_INTERVAL_SECONDS,
    DEFAULT_AUTO_COMPACT_ENABLED,
    DEFAULT_AUTO_HEAL_ERRORS,
    DEFAULT_AUTO_REPLY_ENABLED,
    DEFAULT_COMPACT_THRESHOLD_PCT,
    DEFAULT_HERMES_MANAGED_AUTO_REPLY,
    DEFAULT_IDLE_AUTO_REPLY_MINUTES,
    DEFAULT_MAX_AUTO_RETRIES,
    DEFAULT_OMNIROUTE_MODEL,
    DEFAULT_SUPERVISOR_ENABLED,
    DEFAULT_SUPERVISOR_INTERVAL_SECONDS,
    DOMAIN,
)

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)


def _safe_dict(val: Any) -> dict[str, Any]:
    return dict(val) if isinstance(val, dict) else {}


def get_supervisor_config(
    hass: HomeAssistant, entry_id: str | None = None
) -> dict[str, Any]:
    """Read global supervisor defaults merged with per-node entry.options overrides."""
    cfg: dict[str, Any] = {
        CONF_SUPERVISOR_ENABLED: DEFAULT_SUPERVISOR_ENABLED,
        CONF_SUPERVISOR_INTERVAL_SECONDS: DEFAULT_SUPERVISOR_INTERVAL_SECONDS,
        CONF_AUTO_REPLY_ENABLED: DEFAULT_AUTO_REPLY_ENABLED,
        CONF_HERMES_MANAGED_AUTO_REPLY: DEFAULT_HERMES_MANAGED_AUTO_REPLY,
        CONF_IDLE_AUTO_REPLY_MINUTES: DEFAULT_IDLE_AUTO_REPLY_MINUTES,
        CONF_OMNIROUTE_MODEL: DEFAULT_OMNIROUTE_MODEL,
        CONF_AUTO_COMPACT_ENABLED: DEFAULT_AUTO_COMPACT_ENABLED,
        CONF_COMPACT_THRESHOLD_PCT: DEFAULT_COMPACT_THRESHOLD_PCT,
        CONF_AUTO_HEAL_ERRORS: DEFAULT_AUTO_HEAL_ERRORS,
        CONF_MAX_AUTO_RETRIES: DEFAULT_MAX_AUTO_RETRIES,
        CONF_EXCLUDED_ACCOUNTS: "",
    }
    ce = getattr(hass, "config_entries", None)
    if ce is None:
        return cfg
    entries = list(ce.async_entries(DOMAIN))
    if entries:
        first = {**_safe_dict(entries[0].data), **_safe_dict(entries[0].options)}
        cfg.update({k: first[k] for k in cfg if first.get(k) is not None})
    if entry_id:
        for entry in entries:
            if entry.entry_id == entry_id:
                merged = {**_safe_dict(entry.data), **_safe_dict(entry.options)}
                cfg.update({k: merged[k] for k in cfg if merged.get(k) is not None})
                break
    return cfg


def pick_healthy_account(
    qdata: dict[str, Any], excluded: set[str], current: str
) -> str | None:
    """Return the highest-remaining healthy non-excluded account email."""
    quotas = qdata.get("account_quotas")
    if not isinstance(quotas, dict):
        return None
    cur_low = current.strip().lower()
    excluded_low = {e.strip().lower() for e in excluded}
    best_email: str | None = None
    best_pct = -1.0
    for em, info in quotas.items():
        if not isinstance(info, dict):
            continue
        em_low = em.strip().lower()
        if em_low == cur_low or em_low in excluded_low:
            continue
        if not info.get("tos_healthy", True) or info.get("quota_exhausted"):
            continue
        g_rem = info.get("gemini_rem")
        if isinstance(g_rem, (int, float)) and not isinstance(g_rem, bool):
            val = float(g_rem)
            scale = str(info.get("quota_scale") or "").strip().lower()
            pct = val * 100.0 if 0.0 < val <= 1.0 and scale not in {"percent", "pct"} else val
        else:
            pct = 50.0
        if pct > best_pct:
            best_pct = pct
            best_email = em
    return best_email


def list_paseo_candidates(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Discover configured Paseo entries safely without requiring ha-paseo internals."""
    ce = getattr(hass, "config_entries", None)
    if ce is None:
        return []
    try:
        entries = list(ce.async_entries("paseo"))
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Skipping Paseo discovery: %s", err)
        return []
    paseo_data = hass.data.get("paseo")
    results: list[dict[str, Any]] = []
    for entry in entries:
        cfg = {
            **_safe_dict(getattr(entry, "data", {})),
            **_safe_dict(getattr(entry, "options", {})),
        }
        rt = paseo_data.get(entry.entry_id) if isinstance(paseo_data, dict) else None
        if isinstance(rt, dict):
            coord = rt.get("coordinator") or rt.get("health_coordinator")
            has_rt_keys = any(k in rt for k in ("coordinator", "health_coordinator", "client"))
        else:
            coord = getattr(rt, "coordinator", None) or getattr(rt, "health_coordinator", None)
            has_rt_keys = False
        data = (
            _safe_dict(getattr(coord, "data", None))
            if coord is not None
            else (_safe_dict(rt) if isinstance(rt, dict) and not has_rt_keys else {})
        )
        base_url = (
            str(cfg.get("url") or cfg.get("base_url") or data.get("url") or "")
            .strip()
            .rstrip("/")
        )
        online = bool(
            data.get(
                "online",
                data.get(
                    "reachable", getattr(coord, "last_update_success", bool(base_url))
                ),
            )
        )
        sleeping = bool(data.get("sleeping", False)) or str(
            data.get("state") or ""
        ).lower() in {"sleeping", "sleeping_idle"}
        idle_min = data.get("idle_minutes")
        if idle_min is None and isinstance(data.get("idle_seconds"), (int, float)):
            idle_min = float(data["idle_seconds"]) / 60.0
        results.append(
            {
                "entry_id": entry.entry_id,
                "name": str(getattr(entry, "title", None) or entry.entry_id),
                "runtime": "paseo",
                "online": online and not sleeping,
                "sleeping": sleeping,
                "busy": bool(data.get("busy", False))
                or int(data.get("active_agents") or 0) > 0,
                "waiting_for_user": bool(data.get("waiting_for_user", False)),
                "idle_minutes": float(idle_min)
                if isinstance(idle_min, (int, float))
                else 0.0,
                "pending_question": str(
                    data.get("pending_question") or data.get("waiting_prompt") or ""
                ).strip(),
                "error_text": str(
                    data.get("last_error") or data.get("error") or ""
                ).strip(),
                "session_id": data.get("active_session_id") or data.get("session_id"),
                "context_usage_pct": data.get("context_usage_pct"),
                "hardware": _safe_dict(data.get("hardware")),
                "preferred_domains": parse_csv_tuple(
                    str(cfg.get(CONF_PREFERRED_DOMAINS) or cfg.get("domains") or "")
                ),
                "base_url": base_url,
                "api_token": str(
                    cfg.get("api_key") or cfg.get("api_token") or ""
                ).strip(),
                "runtime_obj": rt,
            }
        )
    return results


async def async_dispatch_paseo_task(
    hass: HomeAssistant,
    candidate: dict[str, Any],
    prompt: str,
    *,
    title: str = "",
    session_id: str | None = None,
    timeout: int = 90,
) -> dict[str, Any]:
    """Dispatch a task/reply to a Paseo candidate via client, HTTP, or HA service."""
    rt = candidate.get("runtime_obj")
    client = (
        rt.get("client") if isinstance(rt, dict) else getattr(rt, "client", None)
    ) if rt is not None else None
    if client is not None:
        if session_id and callable(getattr(client, "async_send_agent_prompt", None)):
            try:
                res = await client.async_send_agent_prompt(agent_id=session_id, prompt=prompt)
                return {"ok": True, "runtime": "paseo", **res} if isinstance(res, dict) else {"ok": True, "runtime": "paseo", "result": res}
            except (AttributeError, NotImplementedError, TypeError) as err:
                _LOGGER.debug("Paseo client.async_send_agent_prompt unavailable: %s", err)
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Paseo client.async_send_agent_prompt failed: %s", err)
                return {"ok": False, "runtime": "paseo", "error": str(err)}
        elif not session_id and callable(getattr(client, "async_create_agent", None)):
            try:
                res = await client.async_create_agent(
                    title=title or "Supervisor Task", initial_prompt=prompt
                )
                return {"ok": True, "runtime": "paseo", **res} if isinstance(res, dict) else {"ok": True, "runtime": "paseo", "result": res}
            except (AttributeError, NotImplementedError, TypeError) as err:
                _LOGGER.debug("Paseo client.async_create_agent unavailable: %s", err)
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Paseo client.async_create_agent failed: %s", err)
                return {"ok": False, "runtime": "paseo", "error": str(err)}
        for method_name in ("async_run_prompt", "async_send_prompt"):
            fn = getattr(client, method_name, None)
            if callable(fn):
                try:
                    kwargs: dict[str, Any] = {"prompt": prompt}
                    if session_id:
                        kwargs["session_id"] = session_id
                    res = await fn(**kwargs)
                    return {"ok": True, "runtime": "paseo", **res} if isinstance(res, dict) else {"ok": True, "runtime": "paseo", "result": res}
                except (AttributeError, NotImplementedError, TypeError) as err:
                    _LOGGER.debug("Paseo client.%s unavailable: %s", method_name, err)
                except Exception as err:  # noqa: BLE001
                    _LOGGER.warning("Paseo client.%s failed: %s", method_name, err)
                    return {"ok": False, "runtime": "paseo", "error": str(err)}
    base_url = str(candidate.get("base_url") or "").strip().rstrip("/")
    if base_url:
        headers = {"Content-Type": "application/json"}
        if tok := str(candidate.get("api_token") or "").strip():
            headers["Authorization"] = f"Bearer {tok}"
        payload: dict[str, Any] = {"prompt": prompt}
        if title:
            payload["title"] = title
        if session_id:
            payload["session_id"] = session_id
        try:
            async with async_get_clientsession(hass).post(
                f"{base_url}/api/tasks",
                json=payload,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=timeout),
            ) as resp:
                try:
                    body = await resp.json()
                except (aiohttp.ContentTypeError, ValueError):
                    body = {}
                if resp.status < 400:
                    return {"ok": True, "runtime": "paseo", **_safe_dict(body)}
                return {
                    "ok": False,
                    "status": resp.status,
                    "error": f"HTTP {resp.status}",
                }
        except (aiohttp.ClientError, TimeoutError) as err:
            return {"ok": False, "error": str(err)}
    services = getattr(hass, "services", None)
    if services is not None:
        if session_id and services.has_service("paseo", "send_prompt"):
            try:
                await services.async_call(
                    "paseo",
                    "send_prompt",
                    {
                        "config_entry_id": candidate["entry_id"],
                        "agent_id": session_id,
                        "prompt": prompt,
                    },
                    blocking=True,
                )
                return {"ok": True, "runtime": "paseo", "via": "service"}
            except Exception as err:  # noqa: BLE001
                return {"ok": False, "error": str(err)}
        if not session_id and services.has_service("paseo", "execute_task"):
            try:
                await services.async_call(
                    "paseo",
                    "execute_task",
                    {
                        "config_entry_id": candidate["entry_id"],
                        "title": title or "Supervisor Task",
                        "prompt": prompt,
                    },
                    blocking=True,
                )
                return {"ok": True, "runtime": "paseo", "via": "service"}
            except Exception as err:  # noqa: BLE001
                return {"ok": False, "error": str(err)}
    return {"ok": False, "error": "paseo_dispatch_unavailable"}
