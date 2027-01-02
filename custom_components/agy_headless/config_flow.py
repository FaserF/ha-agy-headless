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
    discover_companion_entries,
)
from .const import (
    CONF_ADDON_SLUG,
    CONF_ALLOW_FREE_ACCOUNTS,
    CONF_API_TOKEN,
    CONF_CLUSTER_ENABLED,
    CONF_ENABLE_QUOTA_PROBE,
    CONF_FALLBACK_PROVIDER,
    CONF_FREE_TIER_SCAN_INTERVAL,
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
    DEFAULT_ADDON_NAME,
    DEFAULT_ADDON_SLUG,
    DEFAULT_FALLBACK_PROVIDER,
    DEFAULT_FREE_TIER_SCAN_INTERVAL,
    DEFAULT_HEALTH_SCAN_INTERVAL,
    DEFAULT_JITTER_SECONDS,
    DEFAULT_NEGATIVE_CACHE_SECONDS,
    DEFAULT_QUOTA_SCAN_INTERVAL,
    DEFAULT_REFRESH_COOLDOWN,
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


from .config_flow_options import (  # noqa: E402
    AgyHeadlessOptionsFlow,
    _clamp_settings,
    _options_schema,
)


class AgyHeadlessConfigFlow(BaseConfigFlow, domain=DOMAIN):
    """Handle a config flow for Antigravity Headless."""

    VERSION = 2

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

    async def async_step_zeroconf(self, discovery_info: Any) -> ConfigFlowResult:
        """Auto-discover Antigravity Headless nodes on the LAN via mDNS (`_agy-headless._tcp.local.`)."""
        host = str(getattr(discovery_info, "host", "") or "").strip()
        port = int(getattr(discovery_info, "port", 7681) or 7681)
        props = getattr(discovery_info, "properties", None) or {}
        raw_node = str(props.get("node") or "").strip()
        node_id = (raw_node or host).strip()
        remote_name = str(
            props.get("remote_name") or node_id or "Antigravity Node"
        ).strip()
        runtime = str(props.get("runtime") or "remote").strip()
        unique_id = f"zeroconf_{raw_node}".lower() if raw_node else f"zeroconf_{host}".lower()
        await self.async_set_unique_id(unique_id)
        self._abort_if_unique_id_configured(
            updates={CONF_STATUS_URL: f"http://{host}:{port}/status"}
        )
        self._zeroconf_data = {
            CONF_NAME: remote_name,
            CONF_INSTANCE_TYPE: INSTANCE_TYPE_REMOTE,
            CONF_ADDON_SLUG: DEFAULT_ADDON_SLUG,
            CONF_STATUS_URL: f"http://{host}:{port}/status",
            CONF_CLUSTER_ENABLED: False,
            "runtime": runtime,
        }
        self.context["title_placeholders"] = {"name": remote_name}
        return await self.async_step_zeroconf_confirm()

    async def async_step_zeroconf_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm auto-discovered LAN/Android node (cluster disabled by default)."""
        data = dict(getattr(self, "_zeroconf_data", {}))
        name = str(data.get(CONF_NAME) or "Antigravity Node")
        if user_input is not None:
            data[CONF_NAME] = str(user_input.get(CONF_NAME) or name).strip() or name
            data[CONF_CLUSTER_ENABLED] = bool(
                user_input.get(CONF_CLUSTER_ENABLED, False)
            )
            data.pop("runtime", None)
            from .config_flow_options import _clamp_settings

            data = _clamp_settings(data)
            return self.async_create_entry(title=data[CONF_NAME], data=data)
        return self.async_show_form(
            step_id="zeroconf_confirm",
            data_schema=cast(
                Any,
                vol.Schema(
                    {
                        vol.Optional(CONF_NAME, default=name): str,
                        vol.Optional(CONF_CLUSTER_ENABLED, default=False): bool,
                    }
                ),
            ),
            description_placeholders={
                "name": name,
                "url": str(data.get(CONF_STATUS_URL) or ""),
            },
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
                updates: dict[str, Any] = {}
                if new_token:
                    updates[CONF_API_TOKEN] = new_token
                    if CONF_API_TOKEN in (reauth_entry.options or {}):
                        cleaned_opts = {
                            k: v for k, v in reauth_entry.options.items() if k != CONF_API_TOKEN
                        }
                        self.hass.config_entries.async_update_entry(
                            reauth_entry, options=cleaned_opts
                        )
                return self.async_update_reload_and_abort(
                    reauth_entry, data_updates=updates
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

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Allow updating connection endpoint and token without removing the entry."""
        errors: dict[str, str] = {}
        reconfigure_entry = self._get_reconfigure_entry()
        current = {**reconfigure_entry.data, **reconfigure_entry.options}
        if user_input is not None:
            candidate = {**current, **user_input}
            instance_type = str(
                candidate.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_REMOTE)
            )
            addon_slug = str(candidate.get(CONF_ADDON_SLUG, DEFAULT_ADDON_SLUG)).strip()
            status_url = str(candidate.get(CONF_STATUS_URL, "")).strip()
            api_token = str(candidate.get(CONF_API_TOKEN, "")).strip()
            client = AgyHeadlessClient(
                session=async_get_clientsession(self.hass),
                instance_type=instance_type,
                addon_slug=addon_slug,
                status_url=status_url,
                api_token=api_token,
                fallback_provider=str(
                    candidate.get(CONF_FALLBACK_PROVIDER, DEFAULT_FALLBACK_PROVIDER)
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
                updates: dict[str, Any] = {
                    CONF_INSTANCE_TYPE: instance_type,
                    CONF_ADDON_SLUG: addon_slug,
                    CONF_STATUS_URL: status_url,
                    CONF_API_TOKEN: api_token,
                }
                existing_opts: dict[str, Any] = dict(reconfigure_entry.options or {})
                shadowed = set(updates.keys()) & set(existing_opts.keys())
                if shadowed:
                    self.hass.config_entries.async_update_entry(
                        reconfigure_entry,
                        options={k: v for k, v in existing_opts.items() if k not in shadowed},
                    )
                return self.async_update_reload_and_abort(
                    reconfigure_entry, data_updates=updates
                )

        schema = vol.Schema(
            {
                vol.Required(
                    CONF_INSTANCE_TYPE,
                    default=str(current.get(CONF_INSTANCE_TYPE, INSTANCE_TYPE_REMOTE)),
                ): vol.In([INSTANCE_TYPE_ADDON, INSTANCE_TYPE_REMOTE]),
                vol.Optional(
                    CONF_ADDON_SLUG,
                    default=str(current.get(CONF_ADDON_SLUG, DEFAULT_ADDON_SLUG)),
                ): str,
                vol.Optional(
                    CONF_STATUS_URL, default=str(current.get(CONF_STATUS_URL, ""))
                ): str,
                vol.Optional(
                    CONF_API_TOKEN, default=str(current.get(CONF_API_TOKEN, ""))
                ): str,
            }
        )
        return self.async_show_form(
            step_id="reconfigure", data_schema=cast(Any, schema), errors=errors
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> AgyHeadlessOptionsFlow:
        """Return the options flow."""
        return AgyHeadlessOptionsFlow()


__all__ = [
    "AgyHeadlessConfigFlow",
    "AgyHeadlessOptionsFlow",
    "_clamp_settings",
    "_discover_companion_integrations",
    "_format_terminal_hint",
    "_options_schema",
]
