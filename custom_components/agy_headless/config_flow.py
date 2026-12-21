"""Config flow and options flow for Antigravity Headless."""

from __future__ import annotations

from typing import Any, cast

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.config_entries import ConfigFlowResult
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.service_info.hassio import HassioServiceInfo

from .client import AgyHeadlessClient
from .config_flow_base import (
    BaseConfigFlow,
    BaseOptionsFlow,
    build_password_selector,
    build_url_selector,
    discover_companion_entries,
)
from .const import (
    CONF_ADDON_SLUG,
    CONF_ALLOW_FREE_ACCOUNTS,
    CONF_API_TOKEN,
    CONF_AUTO_SYNC_INTEGRATIONS,
    CONF_CHAT_MODEL,
    CONF_ENABLE_QUOTA_PROBE,
    CONF_FALLBACK_PROVIDER,
    CONF_FREE_TIER_SCAN_INTERVAL,
    CONF_HA_CHAT_AUTO_CLEANUP,
    CONF_HA_CHAT_MAX_KEEP,
    CONF_HA_CHAT_PROJECT_NAME,
    CONF_HA_CHAT_ROTATE_AFTER_MESSAGES,
    CONF_HEALTH_SCAN_INTERVAL,
    CONF_INSTANCE_TYPE,
    CONF_JITTER_SECONDS,
    CONF_MCPHUB_API_KEY,
    CONF_MCPHUB_ENABLED,
    CONF_MCPHUB_URL,
    CONF_NEGATIVE_CACHE_SECONDS,
    CONF_PASEO_API_KEY,
    CONF_PASEO_ENABLED,
    CONF_PASEO_URL,
    CONF_QUOTA_SCAN_INTERVAL,
    CONF_REFRESH_COOLDOWN,
    CONF_STATUS_URL,
    CONF_SYSTEM_PROMPT,
    DEFAULT_ADDON_NAME,
    DEFAULT_ADDON_SLUG,
    DEFAULT_FALLBACK_PROVIDER,
    DEFAULT_FREE_TIER_SCAN_INTERVAL,
    DEFAULT_HA_CHAT_AUTO_CLEANUP,
    DEFAULT_HA_CHAT_MAX_KEEP,
    DEFAULT_HA_CHAT_PROJECT_NAME,
    DEFAULT_HA_CHAT_ROTATE_AFTER_MESSAGES,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
    DEFAULT_SYSTEM_PROMPT,
    DOMAIN,
    INSTANCE_TYPE_ADDON,
    INSTANCE_TYPE_REMOTE,
    MAX_JITTER_SECONDS,
    MIN_FREE_TIER_SCAN_INTERVAL,
    MIN_HEALTH_SCAN_INTERVAL,
    MIN_QUOTA_SCAN_INTERVAL,
    MIN_REFRESH_COOLDOWN,
)
from .exceptions import CannotConnectError, InvalidAuthError


def _format_terminal_hint(cfg: dict[str, Any]) -> str:
    """Return user-friendly Web Terminal / CLI login instructions for this instance."""
    if cfg.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_ADDON) == INSTANCE_TYPE_ADDON:
        return (
            "Open the **Antigravity** panel in the Home Assistant sidebar (Ingress Web Terminal). "
            "If no Google account is signed in, press Enter in the terminal to start the `agy` login wizard."
        )
    status_url = str(cfg.get(CONF_STATUS_URL) or "").strip()
    if status_url:
        term_url = status_url.split("/status", 1)[0]
        return f"Open Web Terminal at {term_url} or run `docker exec -it antigravity-remote agy`."
    return "Open the container Web Terminal (`:7681`) or run `docker exec -it antigravity-remote agy`."


def _discover_companion_integrations(hass: Any) -> dict[str, Any]:
    """Auto-discover configured ha-mcphub and ha-paseo entries via centralized config_flow_base."""
    companions = discover_companion_entries(
        hass,
        {"mcphub": ("api_url", "api_key"), "paseo": ("url", "api_key")},
    )
    mcphub = companions.get("mcphub", {})
    paseo = companions.get("paseo", {})
    return {
        CONF_MCPHUB_ENABLED: bool(mcphub.get("api_url")),
        CONF_MCPHUB_URL: str(mcphub.get("api_url") or "").strip().rstrip("/"),
        CONF_MCPHUB_API_KEY: str(mcphub.get("api_key") or "").strip(),
        CONF_PASEO_ENABLED: bool(paseo.get("url")),
        CONF_PASEO_URL: str(paseo.get("url") or "").strip().rstrip("/"),
        CONF_PASEO_API_KEY: str(paseo.get("api_key") or "").strip(),
    }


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
        }
    )


class AgyHeadlessConfigFlow(BaseConfigFlow, domain=DOMAIN):
    """Handle a config flow for Antigravity Headless."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle manual setup for add-on or remote headless instance."""
        errors: dict[str, str] = {}
        if user_input is not None:
            clean = _clamp_settings(user_input)
            client = AgyHeadlessClient(
                session=async_get_clientsession(self.hass),
                instance_type=clean.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_REMOTE),
                addon_slug=clean.get(CONF_ADDON_SLUG, DEFAULT_ADDON_SLUG),
                status_url=clean.get(CONF_STATUS_URL, ""),
                api_token=clean.get(CONF_API_TOKEN, ""),
                fallback_provider=clean.get(
                    CONF_FALLBACK_PROVIDER, DEFAULT_FALLBACK_PROVIDER
                ),
                hass=self.hass,
            )
            try:
                await client.async_get_health()
            except InvalidAuthError:
                errors["base"] = "invalid_auth"
            except CannotConnectError:
                errors["base"] = "cannot_connect"
            else:
                unique_id = (
                    clean.get(CONF_ADDON_SLUG)
                    if clean[CONF_INSTANCE_TYPE] == INSTANCE_TYPE_ADDON
                    else clean.get(CONF_STATUS_URL) or clean[CONF_NAME]
                )
                await self.async_set_unique_id(str(unique_id))
                self._abort_if_unique_id_configured()
                return await self.async_finish_with_privacy(
                    title=clean[CONF_NAME], data=clean
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default="Antigravity Headless"): str,
                vol.Required(CONF_INSTANCE_TYPE, default=INSTANCE_TYPE_REMOTE): vol.In(
                    [INSTANCE_TYPE_ADDON, INSTANCE_TYPE_REMOTE]
                ),
                vol.Optional(CONF_ADDON_SLUG, default=DEFAULT_ADDON_SLUG): str,
                vol.Optional(CONF_STATUS_URL, default=""): str,
                vol.Optional(CONF_API_TOKEN, default=""): str,
                vol.Optional(CONF_ENABLE_QUOTA_PROBE, default=True): bool,
                vol.Optional(
                    CONF_HEALTH_SCAN_INTERVAL, default=DEFAULT_HEALTH_SCAN_INTERVAL
                ): vol.All(
                    vol.Coerce(int), vol.Range(min=MIN_HEALTH_SCAN_INTERVAL, max=86400)
                ),
                vol.Optional(
                    CONF_QUOTA_SCAN_INTERVAL, default=DEFAULT_QUOTA_SCAN_INTERVAL
                ): vol.All(
                    vol.Coerce(int), vol.Range(min=MIN_QUOTA_SCAN_INTERVAL, max=86400)
                ),
                vol.Optional(
                    CONF_REFRESH_COOLDOWN, default=DEFAULT_REFRESH_COOLDOWN
                ): vol.All(
                    vol.Coerce(int), vol.Range(min=MIN_REFRESH_COOLDOWN, max=86400)
                ),
                vol.Optional(
                    CONF_NEGATIVE_CACHE_SECONDS, default=DEFAULT_NEGATIVE_CACHE_SECONDS
                ): vol.All(vol.Coerce(int), vol.Range(min=300, max=86400)),
                vol.Optional(
                    CONF_JITTER_SECONDS, default=DEFAULT_JITTER_SECONDS
                ): vol.All(vol.Coerce(int), vol.Range(min=0, max=MAX_JITTER_SECONDS)),
                vol.Optional(
                    CONF_FALLBACK_PROVIDER, default=DEFAULT_FALLBACK_PROVIDER
                ): str,
                vol.Optional(CONF_ALLOW_FREE_ACCOUNTS, default=False): bool,
                vol.Optional(
                    CONF_FREE_TIER_SCAN_INTERVAL,
                    default=DEFAULT_FREE_TIER_SCAN_INTERVAL,
                ): vol.All(
                    vol.Coerce(int),
                    vol.Range(min=MIN_FREE_TIER_SCAN_INTERVAL, max=2592000),
                ),
            }
        )
        return self.async_show_form(
            step_id="user", data_schema=cast(Any, schema), errors=errors
        )

    async def async_step_hassio(
        self, discovery_info: HassioServiceInfo
    ) -> ConfigFlowResult:
        """Handle Supervisor add-on autodiscovery for antigravity-headless."""
        cfg = discovery_info.config if isinstance(discovery_info.config, dict) else {}
        slug = str(
            cfg.get("slug") or getattr(discovery_info, "slug", DEFAULT_ADDON_SLUG)
        )
        host = str(cfg.get("host") or "").strip()
        status_url = str(
            cfg.get("status_url") or (f"http://{host}:7681/status" if host else "")
        ).strip()
        await self.async_set_unique_id(slug)
        self._abort_if_unique_id_configured()
        return await self.async_finish_with_privacy(
            title=DEFAULT_ADDON_NAME,
            data=_clamp_settings(
                {
                    CONF_NAME: DEFAULT_ADDON_NAME,
                    CONF_INSTANCE_TYPE: INSTANCE_TYPE_ADDON,
                    CONF_ADDON_SLUG: slug,
                    CONF_STATUS_URL: status_url,
                }
            ),
        )

    async def async_step_discovery(
        self, discovery_info: dict[str, Any]
    ) -> ConfigFlowResult:
        """Handle generic Supervisor discovery payload."""
        slug = str(discovery_info.get("slug") or DEFAULT_ADDON_SLUG)
        host = str(discovery_info.get("host") or "").strip()
        status_url = str(
            discovery_info.get("status_url")
            or (f"http://{host}:7681/status" if host else "")
        ).strip()
        await self.async_set_unique_id(slug)
        self._abort_if_unique_id_configured()
        return await self.async_finish_with_privacy(
            title=DEFAULT_ADDON_NAME,
            data=_clamp_settings(
                {
                    CONF_NAME: DEFAULT_ADDON_NAME,
                    CONF_INSTANCE_TYPE: INSTANCE_TYPE_ADDON,
                    CONF_ADDON_SLUG: slug,
                    CONF_STATUS_URL: status_url,
                }
            ),
        )

    async def async_step_reauth(self, entry_data: dict[str, Any]) -> ConfigFlowResult:
        """Handle HA re-authentication trigger."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Update API token or OAuth JSON during HA reauth flow with Web Terminal guidance."""
        errors: dict[str, str] = {}
        reauth_entry = self._get_reauth_entry()
        cfg = {**reauth_entry.data, **reauth_entry.options}
        terminal_hint = _format_terminal_hint(cfg)
        if user_input is not None:
            new_token = str(user_input.get(CONF_API_TOKEN) or "").strip()
            oauth_json = str(user_input.get("oauth_json") or "").strip()
            if new_token:
                cfg[CONF_API_TOKEN] = new_token
            client = AgyHeadlessClient(
                session=async_get_clientsession(self.hass),
                instance_type=cfg.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_REMOTE),
                addon_slug=cfg.get(CONF_ADDON_SLUG, DEFAULT_ADDON_SLUG),
                status_url=cfg.get(CONF_STATUS_URL, ""),
                api_token=cfg.get(CONF_API_TOKEN, ""),
                fallback_provider=cfg.get(
                    CONF_FALLBACK_PROVIDER, DEFAULT_FALLBACK_PROVIDER
                ),
                hass=self.hass,
            )
            try:
                if oauth_json:
                    await client.async_login_account(oauth_json)
                await client.async_get_health()
            except InvalidAuthError:
                errors["base"] = "invalid_oauth_json" if oauth_json else "invalid_auth"
            except CannotConnectError:
                errors["base"] = "cannot_connect"
            else:
                return self.async_update_reload_and_abort(
                    reauth_entry, data_updates=cfg
                )

        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=cast(
                Any,
                vol.Schema(
                    {
                        vol.Optional(CONF_API_TOKEN, default=""): str,
                        vol.Optional("oauth_json", default=""): str,
                    }
                ),
            ),
            description_placeholders={"terminal_hint": terminal_hint},
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> AgyHeadlessOptionsFlow:
        """Return the options flow."""
        return AgyHeadlessOptionsFlow()


class AgyHeadlessOptionsFlow(BaseOptionsFlow):
    """Handle options updates (scan intervals, cooldowns, endpoints, and account login/logout)."""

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
                "mcphub_detected": discovered[CONF_MCPHUB_URL] or "Not detected",
                "paseo_detected": discovered[CONF_PASEO_URL] or "Not detected",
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
