"""Options flow and settings schema helpers for Antigravity Headless."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant.config_entries import ConfigFlowResult

from .config_flow_base import (
    BaseOptionsFlow,
    build_password_selector,
    build_url_selector,
)
from .const import (
    CONF_ALLOW_FREE_ACCOUNTS,
    CONF_API_TOKEN,
    CONF_AUTO_COMPACT_ENABLED,
    CONF_AUTO_HEAL_ERRORS,
    CONF_AUTO_REPLY_ENABLED,
    CONF_AUTO_RESUME_COMPACT,
    CONF_AUTO_RESUME_COMPACT_KB,
    CONF_AUTO_SYNC_INTEGRATIONS,
    CONF_CHAT_MODEL,
    CONF_COMPACT_THRESHOLD_PCT,
    CONF_ENABLE_QUOTA_PROBE,
    CONF_EXCLUDED_ACCOUNTS,
    CONF_FALLBACK_PROVIDER,
    CONF_FREE_TIER_SCAN_INTERVAL,
    CONF_HA_CHAT_AUTO_CLEANUP,
    CONF_HA_CHAT_MAX_KEEP,
    CONF_HA_CHAT_PROJECT_NAME,
    CONF_HA_CHAT_ROTATE_AFTER_MESSAGES,
    CONF_HEALTH_SCAN_INTERVAL,
    CONF_HERMES_MANAGED_AUTO_REPLY,
    CONF_IDLE_AUTO_REPLY_MINUTES,
    CONF_JITTER_SECONDS,
    CONF_MAX_AUTO_RETRIES,
    CONF_MCP_API_TOKEN,
    CONF_MCP_ENABLED,
    CONF_MCP_READ_ONLY,
    CONF_MCPHUB_API_KEY,
    CONF_MCPHUB_ENABLED,
    CONF_MCPHUB_URL,
    CONF_NEGATIVE_CACHE_SECONDS,
    CONF_NODE_PRIORITY,
    CONF_OMNIROUTE_MODEL,
    CONF_PASEO_API_KEY,
    CONF_PASEO_ENABLED,
    CONF_PASEO_URL,
    CONF_PREFERRED_DOMAINS,
    CONF_QUOTA_RESET_INCLUDE_FREE,
    CONF_QUOTA_RESET_INTERVAL_HOURS,
    CONF_QUOTA_RESET_PROVIDER,
    CONF_QUOTA_RESET_WATCHER_ENABLED,
    CONF_QUOTA_SCAN_INTERVAL,
    CONF_REFRESH_COOLDOWN,
    CONF_STATUS_URL,
    CONF_SUPERVISOR_ENABLED,
    CONF_SUPERVISOR_INTERVAL_SECONDS,
    CONF_SYSTEM_PROMPT,
    CONF_TOS_RECHECK_ENABLED,
    DEFAULT_AUTO_COMPACT_ENABLED,
    DEFAULT_AUTO_HEAL_ERRORS,
    DEFAULT_AUTO_REPLY_ENABLED,
    DEFAULT_AUTO_RESUME_COMPACT,
    DEFAULT_AUTO_RESUME_COMPACT_KB,
    DEFAULT_COMPACT_THRESHOLD_PCT,
    DEFAULT_FALLBACK_PROVIDER,
    DEFAULT_FREE_TIER_SCAN_INTERVAL,
    DEFAULT_HA_CHAT_AUTO_CLEANUP,
    DEFAULT_HA_CHAT_MAX_KEEP,
    DEFAULT_HA_CHAT_PROJECT_NAME,
    DEFAULT_HA_CHAT_ROTATE_AFTER_MESSAGES,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_HERMES_MANAGED_AUTO_REPLY,
    DEFAULT_IDLE_AUTO_REPLY_MINUTES,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_MAX_AUTO_RETRIES,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_NODE_PRIORITY,
    DEFAULT_OMNIROUTE_MODEL,
    DEFAULT_QUOTA_RESET_INCLUDE_FREE,
    DEFAULT_QUOTA_RESET_INTERVAL_HOURS,
    DEFAULT_QUOTA_RESET_PROVIDER,
    DEFAULT_QUOTA_RESET_WATCHER_ENABLED,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
    DEFAULT_SUPERVISOR_ENABLED,
    DEFAULT_SUPERVISOR_INTERVAL_SECONDS,
    DEFAULT_SYSTEM_PROMPT,
    DEFAULT_TOS_RECHECK_ENABLED,
    DOMAIN,
    MAX_JITTER_SECONDS,
    MIN_FREE_TIER_SCAN_INTERVAL,
    MIN_HEALTH_SCAN_INTERVAL,
    MIN_QUOTA_SCAN_INTERVAL,
    MIN_REFRESH_COOLDOWN,
)
from .exceptions import CannotConnectError, InvalidAuthError
from .on_demand import on_demand_options_schema_fields


def _format_terminal_hint(data: dict[str, Any]) -> str:
    from .config_flow import _format_terminal_hint as _impl

    return _impl(data)


def _discover_companion_integrations(hass: Any) -> dict[str, dict[str, Any]]:
    from .config_flow import _discover_companion_integrations as _impl

    return _impl(hass)


def _clamp_settings(data: dict[str, Any]) -> dict[str, Any]:
    """Enforce ToS-safe minimum intervals and bounds."""
    out = dict(data)
    out[CONF_HEALTH_SCAN_INTERVAL] = max(
        MIN_HEALTH_SCAN_INTERVAL,
        int(out.get(CONF_HEALTH_SCAN_INTERVAL, DEFAULT_HEALTH_SCAN_INTERVAL)),
    )
    out[CONF_QUOTA_SCAN_INTERVAL] = max(
        MIN_QUOTA_SCAN_INTERVAL,
        int(out.get(CONF_QUOTA_SCAN_INTERVAL, DEFAULT_QUOTA_SCAN_INTERVAL)),
    )
    out[CONF_REFRESH_COOLDOWN] = max(
        MIN_REFRESH_COOLDOWN,
        int(out.get(CONF_REFRESH_COOLDOWN, DEFAULT_REFRESH_COOLDOWN)),
    )
    out[CONF_NEGATIVE_CACHE_SECONDS] = max(
        300, int(out.get(CONF_NEGATIVE_CACHE_SECONDS, DEFAULT_NEGATIVE_CACHE_SECONDS))
    )
    out[CONF_JITTER_SECONDS] = min(
        MAX_JITTER_SECONDS,
        max(0, int(out.get(CONF_JITTER_SECONDS, DEFAULT_JITTER_SECONDS))),
    )
    out[CONF_FREE_TIER_SCAN_INTERVAL] = max(
        MIN_FREE_TIER_SCAN_INTERVAL,
        int(out.get(CONF_FREE_TIER_SCAN_INTERVAL, DEFAULT_FREE_TIER_SCAN_INTERVAL)),
    )
    out[CONF_ALLOW_FREE_ACCOUNTS] = bool(out.get(CONF_ALLOW_FREE_ACCOUNTS, False))
    prio = str(out.get(CONF_NODE_PRIORITY) or DEFAULT_NODE_PRIORITY).strip().lower()
    out[CONF_NODE_PRIORITY] = prio if prio in {"normal", "high"} else DEFAULT_NODE_PRIORITY
    out[CONF_AUTO_RESUME_COMPACT] = bool(out.get(CONF_AUTO_RESUME_COMPACT, DEFAULT_AUTO_RESUME_COMPACT))
    out[CONF_AUTO_RESUME_COMPACT_KB] = min(1000, max(50, int(out.get(CONF_AUTO_RESUME_COMPACT_KB, DEFAULT_AUTO_RESUME_COMPACT_KB))))
    out[CONF_TOS_RECHECK_ENABLED] = bool(out.get(CONF_TOS_RECHECK_ENABLED, DEFAULT_TOS_RECHECK_ENABLED))
    try:
        from faserf_ha_templates.mcp_server_base import ensure_ha_mcp_token  # type: ignore[import-not-found]
    except ImportError:
        from .mcp_server_base import ensure_ha_mcp_token
    ensure_ha_mcp_token(out)
    return out


def _options_schema(defaults: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Optional(
                CONF_STATUS_URL, default=defaults.get(CONF_STATUS_URL, "")
            ): str,
            vol.Optional(CONF_API_TOKEN, default=defaults.get(CONF_API_TOKEN, "")): str,
            vol.Optional(
                CONF_ENABLE_QUOTA_PROBE,
                default=defaults.get(CONF_ENABLE_QUOTA_PROBE, True),
            ): bool,
            vol.Optional(
                CONF_HEALTH_SCAN_INTERVAL,
                default=defaults.get(
                    CONF_HEALTH_SCAN_INTERVAL, DEFAULT_HEALTH_SCAN_INTERVAL
                ),
            ): vol.All(
                vol.Coerce(int), vol.Range(min=MIN_HEALTH_SCAN_INTERVAL, max=86400)
            ),
            vol.Optional(
                CONF_QUOTA_SCAN_INTERVAL,
                default=defaults.get(
                    CONF_QUOTA_SCAN_INTERVAL, DEFAULT_QUOTA_SCAN_INTERVAL
                ),
            ): vol.All(
                vol.Coerce(int), vol.Range(min=MIN_QUOTA_SCAN_INTERVAL, max=86400)
            ),
            vol.Optional(
                CONF_REFRESH_COOLDOWN,
                default=defaults.get(CONF_REFRESH_COOLDOWN, DEFAULT_REFRESH_COOLDOWN),
            ): vol.All(vol.Coerce(int), vol.Range(min=MIN_REFRESH_COOLDOWN, max=86400)),
            vol.Optional(
                CONF_NEGATIVE_CACHE_SECONDS,
                default=defaults.get(
                    CONF_NEGATIVE_CACHE_SECONDS, DEFAULT_NEGATIVE_CACHE_SECONDS
                ),
            ): vol.All(vol.Coerce(int), vol.Range(min=300, max=86400)),
            vol.Optional(
                CONF_JITTER_SECONDS,
                default=defaults.get(CONF_JITTER_SECONDS, DEFAULT_JITTER_SECONDS),
            ): vol.All(vol.Coerce(int), vol.Range(min=0, max=MAX_JITTER_SECONDS)),
            vol.Optional(
                CONF_FALLBACK_PROVIDER,
                default=defaults.get(CONF_FALLBACK_PROVIDER, DEFAULT_FALLBACK_PROVIDER),
            ): str,
            vol.Optional(
                CONF_ALLOW_FREE_ACCOUNTS,
                default=defaults.get(CONF_ALLOW_FREE_ACCOUNTS, False),
            ): bool,
            vol.Optional(
                CONF_FREE_TIER_SCAN_INTERVAL,
                default=defaults.get(
                    CONF_FREE_TIER_SCAN_INTERVAL, DEFAULT_FREE_TIER_SCAN_INTERVAL
                ),
            ): vol.All(
                vol.Coerce(int), vol.Range(min=MIN_FREE_TIER_SCAN_INTERVAL, max=2592000)
            ),
            vol.Optional(
                CONF_MCP_ENABLED,
                default=bool(defaults.get(CONF_MCP_ENABLED, False)),
            ): bool,
            vol.Optional(
                CONF_MCP_API_TOKEN,
                default=str(defaults.get(CONF_MCP_API_TOKEN, "")),
            ): build_password_selector(),
            vol.Optional(
                CONF_MCP_READ_ONLY,
                default=bool(defaults.get(CONF_MCP_READ_ONLY, False)),
            ): bool,
            vol.Optional(
                CONF_SUPERVISOR_ENABLED,
                default=bool(
                    defaults.get(CONF_SUPERVISOR_ENABLED, DEFAULT_SUPERVISOR_ENABLED)
                ),
            ): bool,
            vol.Optional(
                CONF_SUPERVISOR_INTERVAL_SECONDS,
                default=int(
                    defaults.get(
                        CONF_SUPERVISOR_INTERVAL_SECONDS,
                        DEFAULT_SUPERVISOR_INTERVAL_SECONDS,
                    )
                ),
            ): vol.All(vol.Coerce(int), vol.Range(min=30, max=1800)),
            vol.Optional(CONF_AUTO_REPLY_ENABLED, default=bool(defaults.get(CONF_AUTO_REPLY_ENABLED, DEFAULT_AUTO_REPLY_ENABLED))): bool,
            vol.Optional(CONF_HERMES_MANAGED_AUTO_REPLY, default=bool(defaults.get(CONF_HERMES_MANAGED_AUTO_REPLY, DEFAULT_HERMES_MANAGED_AUTO_REPLY))): bool,
            vol.Optional(
                CONF_IDLE_AUTO_REPLY_MINUTES,
                default=int(
                    defaults.get(
                        CONF_IDLE_AUTO_REPLY_MINUTES, DEFAULT_IDLE_AUTO_REPLY_MINUTES
                    )
                ),
            ): vol.All(vol.Coerce(int), vol.Range(min=5, max=1440)),
            vol.Optional(
                CONF_OMNIROUTE_MODEL,
                default=str(
                    defaults.get(CONF_OMNIROUTE_MODEL) or DEFAULT_OMNIROUTE_MODEL
                ),
            ): str,
            vol.Optional(
                CONF_AUTO_COMPACT_ENABLED,
                default=bool(
                    defaults.get(
                        CONF_AUTO_COMPACT_ENABLED, DEFAULT_AUTO_COMPACT_ENABLED
                    )
                ),
            ): bool,
            vol.Optional(
                CONF_COMPACT_THRESHOLD_PCT,
                default=int(
                    defaults.get(
                        CONF_COMPACT_THRESHOLD_PCT, DEFAULT_COMPACT_THRESHOLD_PCT
                    )
                ),
            ): vol.All(vol.Coerce(int), vol.Range(min=40, max=95)),
            vol.Optional(
                CONF_AUTO_HEAL_ERRORS,
                default=bool(
                    defaults.get(CONF_AUTO_HEAL_ERRORS, DEFAULT_AUTO_HEAL_ERRORS)
                ),
            ): bool,
            vol.Optional(
                CONF_MAX_AUTO_RETRIES,
                default=int(
                    defaults.get(CONF_MAX_AUTO_RETRIES, DEFAULT_MAX_AUTO_RETRIES)
                ),
            ): vol.All(vol.Coerce(int), vol.Range(min=0, max=10)),
            vol.Optional(
                CONF_EXCLUDED_ACCOUNTS,
                default=str(defaults.get(CONF_EXCLUDED_ACCOUNTS) or ""),
            ): str,
            vol.Optional(
                CONF_PREFERRED_DOMAINS,
                default=str(defaults.get(CONF_PREFERRED_DOMAINS) or ""),
            ): str,
            vol.Optional(
                CONF_QUOTA_RESET_WATCHER_ENABLED,
                default=bool(
                    defaults.get(
                        CONF_QUOTA_RESET_WATCHER_ENABLED,
                        DEFAULT_QUOTA_RESET_WATCHER_ENABLED,
                    )
                ),
            ): bool,
            vol.Optional(
                CONF_QUOTA_RESET_INTERVAL_HOURS,
                default=int(
                    defaults.get(
                        CONF_QUOTA_RESET_INTERVAL_HOURS,
                        DEFAULT_QUOTA_RESET_INTERVAL_HOURS,
                    )
                ),
            ): vol.All(vol.Coerce(int), vol.Range(min=1, max=48)),
            vol.Optional(
                CONF_QUOTA_RESET_INCLUDE_FREE,
                default=bool(
                    defaults.get(
                        CONF_QUOTA_RESET_INCLUDE_FREE, DEFAULT_QUOTA_RESET_INCLUDE_FREE
                    )
                ),
            ): bool,
            vol.Optional(CONF_QUOTA_RESET_PROVIDER, default=str(defaults.get(CONF_QUOTA_RESET_PROVIDER) or DEFAULT_QUOTA_RESET_PROVIDER)): vol.In(["auto", "agyresets", "geminireset"]),
            vol.Optional(CONF_NODE_PRIORITY, default=str(defaults.get(CONF_NODE_PRIORITY) or DEFAULT_NODE_PRIORITY)): vol.In(["normal", "high"]),
            vol.Optional(CONF_AUTO_RESUME_COMPACT, default=bool(defaults.get(CONF_AUTO_RESUME_COMPACT, DEFAULT_AUTO_RESUME_COMPACT))): bool,
            vol.Optional(CONF_AUTO_RESUME_COMPACT_KB, default=int(defaults.get(CONF_AUTO_RESUME_COMPACT_KB, DEFAULT_AUTO_RESUME_COMPACT_KB))): vol.All(vol.Coerce(int), vol.Range(min=50, max=1000)),
            vol.Optional(CONF_TOS_RECHECK_ENABLED, default=bool(defaults.get(CONF_TOS_RECHECK_ENABLED, DEFAULT_TOS_RECHECK_ENABLED))): bool,
            **on_demand_options_schema_fields(defaults),
        }
    )


class AgyHeadlessOptionsFlow(BaseOptionsFlow):
    """Handle options updates (scan intervals, cooldowns, endpoints, and account login/logout)."""

    # __init__.py registers entry.add_update_listener; HA 2026.12 forbids combining it with automatic_reload=True.
    automatic_reload = False

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Show options menu: general settings, AI chat lifecycle, companion integrations sync, or account login/logout."""
        return self.async_show_menu(
            step_id="init",
            menu_options=["settings", "ai_chat", "integrations", "accounts"],
        )

    async def async_step_ai_chat(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configure native HA AI chat model, prompt, and auto-rotating 'Home Assistant Chats' project."""
        current = {**self.config_entry.data, **self.config_entry.options}
        if user_input is not None:
            merged = {**self.config_entry.options, **user_input}
            return self.async_create_entry(title="", data=merged)
        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_HA_CHAT_PROJECT_NAME,
                    default=str(
                        current.get(CONF_HA_CHAT_PROJECT_NAME)
                        or DEFAULT_HA_CHAT_PROJECT_NAME
                    ),
                ): str,
                vol.Optional(
                    CONF_HA_CHAT_MAX_KEEP,
                    default=int(
                        current.get(CONF_HA_CHAT_MAX_KEEP, DEFAULT_HA_CHAT_MAX_KEEP)
                    ),
                ): vol.All(vol.Coerce(int), vol.Range(min=1, max=20)),
                vol.Optional(
                    CONF_HA_CHAT_ROTATE_AFTER_MESSAGES,
                    default=int(
                        current.get(
                            CONF_HA_CHAT_ROTATE_AFTER_MESSAGES,
                            DEFAULT_HA_CHAT_ROTATE_AFTER_MESSAGES,
                        )
                    ),
                ): vol.All(vol.Coerce(int), vol.Range(min=2, max=500)),
                vol.Optional(
                    CONF_HA_CHAT_AUTO_CLEANUP,
                    default=bool(
                        current.get(
                            CONF_HA_CHAT_AUTO_CLEANUP, DEFAULT_HA_CHAT_AUTO_CLEANUP
                        )
                    ),
                ): bool,
                vol.Optional(
                    CONF_CHAT_MODEL, default=str(current.get(CONF_CHAT_MODEL) or "")
                ): str,
                vol.Optional(
                    CONF_SYSTEM_PROMPT,
                    default=str(
                        current.get(CONF_SYSTEM_PROMPT) or DEFAULT_SYSTEM_PROMPT
                    ),
                ): str,
            }
        )
        return self.async_show_form(step_id="ai_chat", data_schema=cast(Any, schema))

    async def async_step_integrations(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configure and auto-discover ha-mcphub & Paseo Add-on sync."""
        discovered = _discover_companion_integrations(self.hass)
        current = {**discovered, **self.config_entry.data, **self.config_entry.options}
        if user_input is not None:
            merged = {**self.config_entry.options, **user_input}
            return self.async_create_entry(title="", data=merged)
        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_AUTO_SYNC_INTEGRATIONS,
                    default=current.get(CONF_AUTO_SYNC_INTEGRATIONS, True),
                ): bool,
                vol.Optional(
                    CONF_MCPHUB_ENABLED, default=current.get(CONF_MCPHUB_ENABLED, False)
                ): bool,
                vol.Optional(
                    CONF_MCPHUB_URL, default=current.get(CONF_MCPHUB_URL, "")
                ): build_url_selector(),
                vol.Optional(
                    CONF_MCPHUB_API_KEY, default=current.get(CONF_MCPHUB_API_KEY, "")
                ): build_password_selector(),
                vol.Optional(
                    CONF_PASEO_ENABLED, default=current.get(CONF_PASEO_ENABLED, False)
                ): bool,
                vol.Optional(
                    CONF_PASEO_URL, default=current.get(CONF_PASEO_URL, "")
                ): build_url_selector(),
                vol.Optional(
                    CONF_PASEO_API_KEY, default=current.get(CONF_PASEO_API_KEY, "")
                ): build_password_selector(),
            }
        )
        return self.async_show_form(
            step_id="integrations",
            data_schema=cast(Any, schema),
            description_placeholders={
                "mcphub_detected": str(discovered[CONF_MCPHUB_URL] or "Not detected"),
                "paseo_detected": str(discovered[CONF_PASEO_URL] or "Not detected"),
            },
        )

    async def async_step_settings(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Manage intervals, cooldowns, endpoints, and free-tier settings."""
        if user_input is not None:
            return self.async_create_entry(title="", data=_clamp_settings(user_input))
        defaults = {**self.config_entry.data, **self.config_entry.options}
        return self.async_show_form(
            step_id="settings", data_schema=cast(Any, _options_schema(defaults))
        )

    async def async_step_accounts(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Sign in or log out Google accounts on this node with Web Terminal guidance."""
        errors: dict[str, str] = {}
        runtime = self.hass.data.get(DOMAIN, {}).get(self.config_entry.entry_id)
        cfg = {**self.config_entry.data, **self.config_entry.options}
        terminal_hint = _format_terminal_hint(cfg)
        if user_input is not None and runtime is not None:
            oauth_json = str(user_input.get("login_oauth_json") or "").strip()
            logout_acc = str(user_input.get("logout_account") or "").strip()
            try:
                if oauth_json:
                    await runtime.client.async_login_account(oauth_json)
                if logout_acc:
                    await runtime.client.async_logout_account(logout_acc)
                await runtime.quota_coordinator.async_force_refresh()
                return self.async_create_entry(
                    title="", data=dict(self.config_entry.options)
                )
            except InvalidAuthError:
                errors["base"] = "invalid_oauth_json" if oauth_json else "invalid_auth"
            except CannotConnectError:
                errors["base"] = "cannot_connect"

        accounts: list[str] = []
        active_account = "None"
        if runtime is not None:
            qdata = runtime.quota_coordinator.data or {}
            accounts = list(qdata.get("accounts") or [])
            active_account = str(qdata.get("active_account") or "None")
        return self.async_show_form(
            step_id="accounts",
            data_schema=cast(
                Any,
                vol.Schema(
                    {
                        vol.Optional("login_oauth_json", default=""): str,
                        vol.Optional("logout_account", default=""): vol.In(
                            ["", *accounts]
                        ),
                    }
                ),
            ),
            description_placeholders={
                "terminal_hint": terminal_hint,
                "active_account": active_account,
            },
            errors=errors,
        )
