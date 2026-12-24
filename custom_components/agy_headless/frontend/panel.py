"""Embedded sidebar panel registration for Antigravity Headless."""

from __future__ import annotations

import hashlib
import inspect
import logging
from pathlib import Path
from typing import TYPE_CHECKING, Any, Final

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import callback

from ..const import DOMAIN

_LOGGER = logging.getLogger(__name__)

if TYPE_CHECKING:
    from homeassistant.core import CALLBACK_TYPE, HomeAssistant

STATIC_PATH: Final = Path(__file__).resolve().parent.parent / "static"
STATIC_URL: Final = f"/{DOMAIN}_static"
PANEL_URL_PATH: Final = "agy-headless"
PANEL_TITLE: Final = "Antigravity"
PANEL_ICON: Final = "mdi:rocket-launch"
PANEL_ELEMENT: Final = "agy-headless-panel"
PANEL_ENTRY: Final = "agy-headless-panel.js"


def _panel_cache_key() -> str | None:
    entry = STATIC_PATH / "panel" / PANEL_ENTRY
    if not entry.is_file():
        return None
    return hashlib.sha256(entry.read_bytes()).hexdigest()[:16]


async def async_setup_panel(
    hass: HomeAssistant,
    *,
    entry_id: str | None = None,
    show_in_sidebar: bool = True,
) -> CALLBACK_TYPE:
    """Register static path and embedded Lit 3 custom panel (HA 2026.12+ native).

    Reference-counted across config entries so reloading or unloading a single
    instance never removes the sidebar tab while other instances remain loaded.
    """
    domain_data = hass.data.setdefault(DOMAIN, {})
    if not hass.data.get(f"{DOMAIN}_static_registered") and hasattr(hass, "http"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(STATIC_PATH), cache_headers=True)]
        )
        hass.data[f"{DOMAIN}_static_registered"] = True

    cache_key = await hass.async_add_executor_job(_panel_cache_key)
    if cache_key is None:

        @callback
        def _noop() -> None:
            return None

        return _noop

    from homeassistant.components import frontend, panel_custom

    panel_entries: set[str] = domain_data.setdefault("_panel_entries", set())
    token = entry_id if entry_id is not None else f"__anon_{len(panel_entries)}"
    panel_entries.add(token)

    panels = hass.data.get("frontend_panels", {})
    registered_key = domain_data.get("_panel_cache_key")
    already_registered = PANEL_URL_PATH in panels and registered_key == cache_key

    if not already_registered:
        module_url = f"{STATIC_URL}/panel/{PANEL_ENTRY}?v={cache_key}"
        kwargs: dict[str, Any] = {
            "webcomponent_name": PANEL_ELEMENT,
            "frontend_url_path": PANEL_URL_PATH,
            "sidebar_title": PANEL_TITLE if show_in_sidebar else None,
            "sidebar_icon": PANEL_ICON if show_in_sidebar else None,
            "module_url": module_url,
            "embed_iframe": False,
            "require_admin": False,
            "config_panel_domain": DOMAIN,
            "handle_safe_area": True,
            "show_in_sidebar": show_in_sidebar,
        }
        try:
            sig = inspect.signature(panel_custom.async_register_panel)
            if not any(
                p.kind == inspect.Parameter.VAR_KEYWORD for p in sig.parameters.values()
            ):
                kwargs = {k: v for k, v in kwargs.items() if k in sig.parameters}
        except (TypeError, ValueError) as err:
            _LOGGER.debug("Could not inspect async_register_panel signature: %s", err)

        if PANEL_URL_PATH in panels:
            frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)

        await panel_custom.async_register_panel(hass, **kwargs)
        domain_data["_panel_cache_key"] = cache_key

    @callback
    def _async_remove() -> None:
        entries: set[str] = hass.data.get(DOMAIN, {}).get("_panel_entries", set())
        entries.discard(token)
        if not entries:
            hass.data.get(DOMAIN, {}).pop("_panel_cache_key", None)
            frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)

    return _async_remove
