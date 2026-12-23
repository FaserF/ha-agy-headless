# mypy: disable-error-code="attr-defined,unused-ignore,arg-type,return-value,no-redef"
"""Auto-mode Privacy onboarding mixin for BaseConfigFlow."""

from __future__ import annotations

from typing import Any

try:
    from homeassistant import config_entries
except ImportError:  # Standalone / test environments without Home Assistant installed
    config_entries = None  # type: ignore[assignment]

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol

if __package__:
    from . import config_flow_helpers as _cf_helpers
else:
    import sys as _sys

    _cf_helpers = _sys.modules["config_flow_helpers"]


def _get_intro() -> Any:
    """Return the config_flow_introspection module lazily."""
    if __package__:
        from . import config_flow_introspection as mod
    else:
        import sys

        mod = sys.modules["config_flow_introspection"]
    return mod


CONF_PRIVACY_ACCEPTED = _cf_helpers.CONF_PRIVACY_ACCEPTED
build_boolean_selector = _cf_helpers.build_boolean_selector
build_privacy_summary = _cf_helpers.build_privacy_summary


class PrivacyFlowMixin:
    """Reusable privacy disclosure and confirmation step mixin."""

    _PRIVACY_PENDING_KEY = "_privacy_pending_data"
    _PRIVACY_TITLE_KEY = "_privacy_pending_title"
    _PRIVACY_OPTIONS_KEY = "_privacy_pending_options"

    def with_privacy_checkbox(
        self, schema: vol.Schema, default: bool = False
    ) -> vol.Schema:
        """Append the mandatory privacy acknowledgement checkbox to a single-step schema."""
        if not (self.PRIVACY_STEP_ENABLED and self.PRIVACY_REQUIRE_ACKNOWLEDGE):
            return schema
        key = vol.Required(_cf_helpers.CONF_PRIVACY_ACCEPTED, default=default)
        return schema.extend({key: _cf_helpers.build_boolean_selector()})

    def _should_prompt_privacy_step(self) -> bool:
        mode = str(getattr(self, "PRIVACY_MODE", "auto")).lower()
        if not self.PRIVACY_STEP_ENABLED or mode in ("off", "banner_only"):
            return False
        if mode == "required":
            return True
        iot = str(
            _cf_helpers._read_manifest(self._package_dir()).get("iot_class") or ""
        ).lower()
        return not (iot.startswith("local") or iot == "calculated")

    def _create_with_optional(
        self, title: str, data: dict[str, Any], options: dict[str, Any] | None
    ) -> config_entries.ConfigFlowResult:
        kw: dict[str, Any] = {"title": title, "data": data}
        if options is not None:
            kw["options"] = options
        return self.async_create_entry(**kw)

    async def async_finish_with_privacy(
        self,
        title: str,
        data: dict[str, Any],
        *,
        options: dict[str, Any] | None = None,
        inline_accepted: bool | None = None,
        **summary_kw: Any,
    ) -> config_entries.ConfigFlowResult:
        """Create the config entry or route through the dynamic privacy step."""
        clean = {
            k: v for k, v in data.items() if k != _cf_helpers.CONF_PRIVACY_ACCEPTED
        }
        src = (getattr(self, "context", None) or {}).get("source")
        is_import = src == getattr(config_entries, "SOURCE_IMPORT", "import")
        if (
            not self._should_prompt_privacy_step()
            or inline_accepted is True
            or is_import
        ):
            return self._create_with_optional(title, clean, options)
        self._privacy_pending = {
            "title": title,
            "data": clean,
            "options": options,
            **summary_kw,
        }
        return await self.async_step_privacy()

    async def async_step_privacy(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Display runtime-introspected data-processing summary and consent."""
        pending = getattr(self, "_privacy_pending", None) or {}
        errors: dict[str, str] = {}
        if user_input is not None:
            if self.PRIVACY_REQUIRE_ACKNOWLEDGE and not bool(
                user_input.get(_cf_helpers.CONF_PRIVACY_ACCEPTED, False)
            ):
                errors["base"] = "privacy_required"
            else:
                return self._create_with_optional(
                    pending.get("title") or "Integration",
                    pending.get("data") or {},
                    pending.get("options"),
                )
        placeholders = _cf_helpers.build_privacy_summary(
            self._package_dir(),
            pending.get("data") or {},
            extra_hosts=pending.get("extra_hosts"),
            scan_interval_seconds=pending.get("scan_interval_seconds"),
            data_scope=pending.get("data_scope"),
            lang=self._flow_language(),
        )
        req_key = vol.Required(_cf_helpers.CONF_PRIVACY_ACCEPTED, default=False)
        schema = (
            vol.Schema({req_key: _cf_helpers.build_boolean_selector()})
            if self.PRIVACY_REQUIRE_ACKNOWLEDGE
            else vol.Schema({})
        )
        return self.async_show_form(
            step_id="privacy",
            data_schema=schema,
            errors=errors,
            description_placeholders=placeholders,
        )
