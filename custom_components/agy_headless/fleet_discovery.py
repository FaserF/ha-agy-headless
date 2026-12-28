"""HA-native fleet discovery helpers for Cevlon Hub Board and HA Sentinel deep links."""

from __future__ import annotations

from urllib.parse import quote, urlsplit, urlunsplit

from homeassistant.core import HomeAssistant


def sanitize_http_url(raw: str) -> str | None:
    """Return a clean http/https base URL with userinfo, query, and fragment stripped."""
    text = str(raw or "").strip().rstrip("/")
    if not text:
        return None
    parsed = urlsplit(text)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return None
    netloc = parsed.hostname
    if ":" in netloc and not netloc.startswith("["):
        netloc = f"[{netloc}]"
    if parsed.port:
        netloc = f"{netloc}:{parsed.port}"
    return urlunsplit((parsed.scheme, netloc, parsed.path.rstrip("/"), "", ""))


def build_cevlon_scrum_deep_link(base_url: str | None, issue_key: str) -> str | None:
    """Build a sanitized deep link to a Cevlon Hub Scrum card (`#/scrum/{KEY}`)."""
    clean = sanitize_http_url(base_url or "")
    key = quote(str(issue_key or "").strip().upper(), safe="-")
    if not clean or not key:
        return None
    return f"{clean}/#/scrum/{key}"


def build_sentinel_issue_deep_link(panel_url: str | None, issue_key: str) -> str | None:
    """Build a sanitized deep link to an HA Sentinel panel issue (`?issue={KEY}`)."""
    if not panel_url or not str(panel_url).startswith("/"):
        return None
    key = quote(str(issue_key or "").strip().upper(), safe="-")
    if not key:
        return None
    return f"{panel_url.rstrip('/')}?issue={key}"


async def async_get_fleet_links(hass: HomeAssistant) -> dict[str, str | None]:
    """Resolve Cevlon Board and HA Sentinel panel links via HA native config entries."""
    cevlon_board_url: str | None = None
    ha_sentinel_url: str | None = None
    entries_fn = getattr(getattr(hass, "config_entries", None), "async_entries", None)
    if not callable(entries_fn):
        return {"cevlon_board_url": None, "ha_sentinel_url": None}

    for entry in entries_fn("cevlon"):
        data = {**(getattr(entry, "data", {}) or {}), **(getattr(entry, "options", {}) or {})}
        for key in ("scrum_hub_url", "hub_url", "public_url", "url"):
            candidate = sanitize_http_url(str(data.get(key) or ""))
            if candidate:
                cevlon_board_url = candidate
                break
        if cevlon_board_url:
            break
        host = str(data.get("host") or "").strip()
        if host:
            scheme = str(data.get("scheme") or "http").lower()
            port = str(data.get("port") or "").strip()
            suffix = f":{port}" if port and port not in ("80", "443") else ""
            cevlon_board_url = sanitize_http_url(f"{scheme}://{host}{suffix}")
            if cevlon_board_url:
                break

    sentinel_entries = list(entries_fn("ha_sentinel"))
    if sentinel_entries:
        sdata = {
            **(getattr(sentinel_entries[0], "data", {}) or {}),
            **(getattr(sentinel_entries[0], "options", {}) or {}),
        }
        custom = str(sdata.get("panel_url") or "").strip().rstrip("/")
        ha_sentinel_url = custom if custom.startswith("/") else "/ha-sentinel"

    return {
        "cevlon_board_url": cevlon_board_url,
        "ha_sentinel_url": ha_sentinel_url,
    }
