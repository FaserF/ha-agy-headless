"""Tests for Antigravity CLI version detection, shared update checks, and install."""

from __future__ import annotations

import asyncio
import importlib.machinery
import importlib.util
import sys
import types
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

PKG_DIR = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def _ensure_ha_stubs() -> None:
    """Install minimal Home Assistant module stubs when HA is not installed locally."""
    if "homeassistant" in sys.modules:
        coord_mod = sys.modules.get("homeassistant.helpers.update_coordinator")
        coord_cls = getattr(coord_mod, "CoordinatorEntity", None)
        if coord_cls is not None and not hasattr(coord_cls, "async_added_to_hass"):

            async def _noop_added(self: object) -> None:
                return None

            coord_cls.async_added_to_hass = _noop_added
        return

    def _pkg(name: str) -> types.ModuleType:
        mod = types.ModuleType(name)
        mod.__path__ = []
        mod.__spec__ = importlib.machinery.ModuleSpec(name, None, is_package=True)
        sys.modules[name] = mod
        return mod

    _pkg("homeassistant")
    _pkg("homeassistant.components")
    _pkg("homeassistant.components.update")
    _pkg("homeassistant.config_entries")
    _pkg("homeassistant.const")
    _pkg("homeassistant.core")
    _pkg("homeassistant.exceptions")
    _pkg("homeassistant.helpers")
    _pkg("homeassistant.helpers.entity_platform")
    _pkg("homeassistant.helpers.update_coordinator")

    class HomeAssistantError(Exception):
        pass

    sys.modules["homeassistant.exceptions"].HomeAssistantError = HomeAssistantError  # type: ignore[attr-defined]

    upd = sys.modules["homeassistant.components.update"]

    class UpdateEntity:
        _attr_in_progress: bool = False

        async def async_added_to_hass(self) -> None:
            return None

        async def async_update(self) -> None:
            return None

        def async_write_ha_state(self) -> None:
            return None

    class UpdateEntityFeature:
        INSTALL = 1
        RELEASE_NOTES = 2
        PROGRESS = 4

    upd.UpdateEntity = UpdateEntity  # type: ignore[attr-defined]
    upd.UpdateEntityFeature = UpdateEntityFeature  # type: ignore[attr-defined]
    sys.modules["homeassistant.config_entries"].ConfigEntry = MagicMock  # type: ignore[attr-defined]
    sys.modules["homeassistant.core"].HomeAssistant = MagicMock  # type: ignore[attr-defined]
    sys.modules["homeassistant.helpers.entity_platform"].AddEntitiesCallback = MagicMock  # type: ignore[attr-defined]

    coord_mod = sys.modules["homeassistant.helpers.update_coordinator"]

    class CoordinatorEntity:
        def __init__(self, coordinator: object) -> None:
            self.coordinator = coordinator

        async def async_added_to_hass(self) -> None:
            return None

        async def async_update(self) -> None:
            return None

        @classmethod
        def __class_getitem__(cls, _item: object) -> type[CoordinatorEntity]:
            return cls

    class DataUpdateCoordinator:
        @classmethod
        def __class_getitem__(cls, _item: object) -> type[DataUpdateCoordinator]:
            return cls

    class UpdateFailed(Exception):
        pass

    coord_mod.CoordinatorEntity = CoordinatorEntity  # type: ignore[attr-defined]
    coord_mod.DataUpdateCoordinator = DataUpdateCoordinator  # type: ignore[attr-defined]
    coord_mod.UpdateFailed = UpdateFailed  # type: ignore[attr-defined]
    sys.modules["homeassistant.helpers.issue_registry"] = _pkg(
        "homeassistant.helpers.issue_registry"
    )
    sys.modules["homeassistant.helpers.storage"] = _pkg("homeassistant.helpers.storage")
    sys.modules["homeassistant.helpers.storage"].Store = MagicMock  # type: ignore[attr-defined]


def _load_pkg_module(mod_name: str, filename: str) -> types.ModuleType:
    _ensure_ha_stubs()
    if "custom_components" not in sys.modules:
        cc = types.ModuleType("custom_components")
        cc.__path__ = [str(PKG_DIR.parent)]
        sys.modules["custom_components"] = cc
    if "custom_components.agy_headless" not in sys.modules:
        pkg = types.ModuleType("custom_components.agy_headless")
        pkg.__path__ = [str(PKG_DIR)]
        sys.modules["custom_components.agy_headless"] = pkg
    full_name = f"custom_components.agy_headless.{mod_name}"
    if full_name in sys.modules:
        return sys.modules[full_name]
    spec = importlib.util.spec_from_file_location(full_name, PKG_DIR / filename)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[full_name] = mod
    spec.loader.exec_module(mod)
    return mod


@pytest.mark.asyncio
async def test_addon_health_never_falls_back_to_addon_version() -> None:
    """Installed CLI version must not fall back to Supervisor add-on version (e.g. 1.1.0)."""
    _load_pkg_module("const", "const.py")
    _load_pkg_module("exceptions", "exceptions.py")
    client_mod = _load_pkg_module("client", "client.py")

    client = client_mod.AgyHeadlessClient(
        session=MagicMock(),
        instance_type=client_mod.INSTANCE_TYPE_ADDON,
        addon_slug="antigravity-headless",
    )
    client._hassio_addon_info = AsyncMock(
        return_value={
            "hostname": "local-antigravity-headless",
            "state": "started",
            "version": "1.1.0",
        }
    )
    client._get_json = AsyncMock(return_value={"running": True, "reachable": True})

    health = await client.async_get_health()
    assert health["version"] is None


@pytest.mark.asyncio
async def test_shared_github_check_runs_once_across_three_nodes() -> None:
    """Three concurrent update entities must perform only one manifest + GitHub check."""
    const_mod = _load_pkg_module("const", "const.py")
    _load_pkg_module("exceptions", "exceptions.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    _load_pkg_module("client", "client.py")
    _load_pkg_module("coordinator", "coordinator.py")
    update_mod = _load_pkg_module("update", "update.py")

    shared_cache = cache_mod.GitHubReleaseCache()
    shared_lock = asyncio.Lock()

    manifest_calls = 0
    gh_calls = 0

    async def _fake_manifest(_url: str) -> dict[str, str]:
        nonlocal manifest_calls
        manifest_calls += 1
        await asyncio.sleep(0.01)
        return {"version": "1.5.31"}

    async def _fake_gh(
        _url: str, etag: str | None = None
    ) -> tuple[str, str, str, None]:
        nonlocal gh_calls
        gh_calls += 1
        await asyncio.sleep(0.01)
        return "## Release 1.5.31", "1.5.31", '"etag-1"', None

    entities = []
    for idx, inst_type in enumerate(
        (
            const_mod.INSTANCE_TYPE_ADDON,
            const_mod.INSTANCE_TYPE_REMOTE,
            const_mod.INSTANCE_TYPE_REMOTE,
        )
    ):
        client = MagicMock()
        client.async_get_latest_cli_version = AsyncMock(side_effect=_fake_manifest)
        client.async_get_github_release_notes = AsyncMock(side_effect=_fake_gh)
        coord = MagicMock()
        coord.data = {"version": "1.5.30"}
        runtime = types.SimpleNamespace(
            client=client,
            health_coordinator=coord,
            quota_coordinator=MagicMock(),
            device_info={"identifiers": {("agy_headless", f"e{idx}")}},
            instance_type=inst_type,
            github_cache=shared_cache,
            save_github_cache_cb=AsyncMock(),
            github_lock=shared_lock,
        )
        entities.append(update_mod.AgyCliUpdateEntity(runtime, f"e{idx}"))

    await asyncio.gather(*(ent._async_refresh_release_metadata() for ent in entities))

    assert manifest_calls == 1
    assert gh_calls == 1
    assert all(ent.latest_version == "1.5.31" for ent in entities)


@pytest.mark.asyncio
async def test_update_cli_raises_when_ok_false() -> None:
    """async_update_cli must raise CannotConnectError when backend returns ok=False."""
    const_mod = _load_pkg_module("const", "const.py")
    _load_pkg_module("exceptions", "exceptions.py")
    actions_mod = _load_pkg_module("client_actions", "client_actions.py")
    client_mod = _load_pkg_module("client", "client.py")

    client = client_mod.AgyHeadlessClient(
        session=MagicMock(),
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        status_url="http://worker.example.com:7681/status",
    )
    client._post_action = AsyncMock(
        return_value={"ok": False, "error": "installer_failed"}
    )

    with pytest.raises(actions_mod.CannotConnectError, match="installer_failed"):
        await client.async_update_cli()


@pytest.mark.asyncio
async def test_update_entity_install_progress_and_mismatch_error() -> None:
    """async_install must toggle in_progress and raise HomeAssistantError if version did not update."""
    const_mod = _load_pkg_module("const", "const.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    update_mod = _load_pkg_module("update", "update.py")

    shared_cache = cache_mod.GitHubReleaseCache({"latest_version": "1.5.31"})
    client = MagicMock()
    client.async_update_cli = AsyncMock(return_value=None)
    coord = MagicMock()
    coord.data = {"version": "1.5.30"}
    coord.async_refresh = AsyncMock(return_value=None)
    runtime = types.SimpleNamespace(
        client=client,
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "dell")}},
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        github_cache=shared_cache,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyCliUpdateEntity(runtime, "dell")

    with (
        patch("asyncio.sleep", AsyncMock()),
        pytest.raises(update_mod.HomeAssistantError, match="still 1.5.30"),
    ):
        await ent.async_install(None, False)
    assert ent._attr_in_progress is False


@pytest.mark.asyncio
async def test_update_entity_install_succeeds_with_reported_version() -> None:
    """async_install must accept cli_version reported by update-cli even if health poll lags."""
    const_mod = _load_pkg_module("const", "const.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    update_mod = _load_pkg_module("update", "update.py")

    shared_cache = cache_mod.GitHubReleaseCache({"latest_version": "1.6.0"})
    client = MagicMock()
    client.async_update_cli = AsyncMock(
        return_value={"ok": True, "cli_version": "1.6.0"}
    )
    coord = MagicMock()
    coord.data = {"version": "1.5.32"}
    coord.async_refresh = AsyncMock(return_value=None)
    runtime = types.SimpleNamespace(
        client=client,
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "dell")}},
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        github_cache=shared_cache,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyCliUpdateEntity(runtime, "dell")
    ent.hass = None

    await ent.async_install(None, False)
    assert ent.installed_version == "1.6.0"
    assert ent._attr_in_progress is False


@pytest.mark.asyncio
async def test_update_entity_installed_version_fallback_when_missing() -> None:
    """installed_version must fall back to '0.0.0' when unreported (no unknown entities)."""
    const_mod = _load_pkg_module("const", "const.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    update_mod = _load_pkg_module("update", "update.py")

    shared_cache = cache_mod.GitHubReleaseCache({"latest_version": "1.6.1"})
    coord = MagicMock()
    coord.data = {"version": None}
    runtime = types.SimpleNamespace(
        client=MagicMock(),
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "ha")}},
        instance_type=const_mod.INSTANCE_TYPE_ADDON,
        github_cache=shared_cache,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyCliUpdateEntity(runtime, "ha")
    assert ent.installed_version == "0.0.0"
    assert ent.latest_version == "1.6.1"


@pytest.mark.asyncio
async def test_update_entity_release_summary_uses_shared_cache() -> None:
    """release_summary must prefer shared github_cache.release_notes over empty per-entity state."""
    const_mod = _load_pkg_module("const", "const.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    update_mod = _load_pkg_module("update", "update.py")

    shared_cache = cache_mod.GitHubReleaseCache(
        {
            "latest_version": "1.6.1",
            "release_notes": "Shared release note summary.\n\nDetails...",
        }
    )
    coord = MagicMock()
    coord.data = {"version": "1.5.32"}
    runtime = types.SimpleNamespace(
        client=MagicMock(),
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "dell")}},
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        github_cache=shared_cache,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyCliUpdateEntity(runtime, "dell")
    assert ent._release_notes is None
    assert ent.release_summary == "Shared release note summary."


@pytest.mark.asyncio
async def test_update_entity_async_added_to_hass_is_non_blocking() -> None:
    """async_added_to_hass must hydrate from cache immediately and schedule refresh in background."""
    const_mod = _load_pkg_module("const", "const.py")
    cache_mod = _load_pkg_module("cache", "cache.py")
    update_mod = _load_pkg_module("update", "update.py")

    shared_cache = cache_mod.GitHubReleaseCache(
        {"latest_version": "1.6.1", "release_notes": "Cached notes"}
    )
    coord = MagicMock()
    coord.data = {"version": "1.5.32"}
    runtime = types.SimpleNamespace(
        client=MagicMock(),
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "oracle")}},
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        github_cache=shared_cache,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyCliUpdateEntity(runtime, "oracle")
    scheduled: list[object] = []

    def _schedule(coro: object, *, name: str = "") -> MagicMock:
        scheduled.append((coro, name))
        if hasattr(coro, "close"):
            coro.close()
        return MagicMock()

    ent.hass = types.SimpleNamespace(async_create_background_task=_schedule)
    ent._async_refresh_release_metadata = AsyncMock()

    await ent.async_added_to_hass()
    assert ent._latest_version == "1.6.1"
    assert ent._release_notes == "Cached notes"
    assert len(scheduled) == 1
    ent._async_refresh_release_metadata.assert_not_awaited()


@pytest.mark.asyncio
async def test_headless_update_entity_only_for_non_addon() -> None:
    """Only remote/Docker instances register AgyHeadlessUpdateEntity."""
    const_mod = _load_pkg_module("const", "const.py")
    update_mod = _load_pkg_module("update", "update.py")

    def _make_runtime(inst_type: str) -> types.SimpleNamespace:
        coord = MagicMock()
        coord.data = {"version": "1.3.1", "cli_version": "1.6.1"}
        client = MagicMock()
        client.async_get_latest_headless_version = AsyncMock(return_value="1.3.4")
        return types.SimpleNamespace(
            client=client,
            health_coordinator=coord,
            quota_coordinator=MagicMock(),
            device_info={"identifiers": {("agy_headless", inst_type)}},
            instance_type=inst_type,
            github_cache=None,
            save_github_cache_cb=None,
            github_lock=asyncio.Lock(),
        )

    import tempfile

    addon_added: list[object] = []
    addon_hass = types.SimpleNamespace(
        config=types.SimpleNamespace(
            path=lambda *p: str(Path(tempfile.gettempdir()).joinpath(*p))
        ),
        data={
            const_mod.DOMAIN: {"e_addon": _make_runtime(const_mod.INSTANCE_TYPE_ADDON)}
        },
    )
    addon_entry = types.SimpleNamespace(entry_id="e_addon")
    await update_mod.async_setup_entry(addon_hass, addon_entry, addon_added.extend)
    assert [type(e).__name__ for e in addon_added] == [
        "AgyCliUpdateEntity",
        "AgyOsUpdateEntity",
        "FaserFIntegrationSelfUpdateEntity",
    ]

    remote_added: list[object] = []
    remote_rt = _make_runtime(const_mod.INSTANCE_TYPE_REMOTE)
    remote_hass = types.SimpleNamespace(
        config=types.SimpleNamespace(
            path=lambda *p: str(Path(tempfile.gettempdir()).joinpath(*p))
        ),
        data={const_mod.DOMAIN: {"e_remote": remote_rt}},
    )
    remote_entry = types.SimpleNamespace(entry_id="e_remote")
    await update_mod.async_setup_entry(remote_hass, remote_entry, remote_added.extend)
    assert [type(e).__name__ for e in remote_added] == [
        "AgyCliUpdateEntity",
        "AgyHeadlessUpdateEntity",
        "AgyOsUpdateEntity",
        "FaserFIntegrationSelfUpdateEntity",
    ]

    headless_ent = remote_added[1]
    assert headless_ent.installed_version == "1.3.1"
    assert headless_ent.extra_state_attributes["image"] == const_mod.AGY_HEADLESS_IMAGE
    assert headless_ent.extra_state_attributes["managed_by_addon"] is False

    notes = await headless_ent.async_release_notes()
    assert headless_ent.latest_version == "1.3.4"
    assert "docker compose pull && docker compose up -d" in notes
    assert "1.3.4" in notes
    assert "1.3.1" in (headless_ent.release_summary or "") or "1.3.4" in (
        headless_ent.release_summary or ""
    )


@pytest.mark.asyncio
async def test_client_parse_latest_headless_version() -> None:
    """Client extracts version string from upstream config.yaml."""
    _load_pkg_module("const", "const.py")
    _load_pkg_module("exceptions", "exceptions.py")
    client_mod = _load_pkg_module("client", "client.py")

    class _FakeResp:
        status = 200

        async def text(self) -> str:
            return '---\nname: "Antigravity Headless"\nversion: "1.3.4"\n'

        async def __aenter__(self) -> _FakeResp:
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

    fake_session = types.SimpleNamespace(get=lambda *_a, **_k: _FakeResp())
    client = client_mod.AgyHeadlessClient(
        session=fake_session, instance_type="remote", status_url="http://example:7681"
    )
    assert (
        await client.async_get_latest_headless_version("https://example/config.yaml")
        == "1.3.4"
    )


def test_headless_update_prefers_app_version_over_cli_version() -> None:
    """AgyHeadlessUpdateEntity must read app_version, not CLI version."""
    const_mod = _load_pkg_module("const", "const.py")
    update_mod = _load_pkg_module("update", "update.py")

    coord = MagicMock()
    coord.data = {
        "app_version": "1.4.0",
        "cli_version": "1.6.4",
        "version": "1.6.4",
    }
    runtime = types.SimpleNamespace(
        client=MagicMock(),
        health_coordinator=coord,
        quota_coordinator=MagicMock(),
        device_info={"identifiers": {("agy_headless", "dell")}},
        instance_type=const_mod.INSTANCE_TYPE_REMOTE,
        github_cache=None,
        save_github_cache_cb=None,
        github_lock=asyncio.Lock(),
    )
    ent = update_mod.AgyHeadlessUpdateEntity(runtime, "dell")
    assert ent.installed_version == "1.4.0"
