"""Tests for manifest, translations parity, and client normalization."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))


def test_manifest_and_hacs_valid() -> None:
    manifest = json.loads(
        (ROOT / "custom_components" / "agy_headless" / "manifest.json").read_text(
            encoding="utf-8"
        )
    )
    hacs = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
    assert manifest["domain"] == "agy_headless"
    assert manifest["config_flow"] is True
    assert "hassio" in manifest["after_dependencies"]
    assert hacs["name"] == "Antigravity Headless"
    assert hacs["zip_release"] is True
    assert hacs["filename"] == "agy_headless.zip"


def test_translations_parity() -> None:
    base = ROOT / "custom_components" / "agy_headless"
    strings = json.loads((base / "strings.json").read_text(encoding="utf-8"))
    en = json.loads((base / "translations" / "en.json").read_text(encoding="utf-8"))
    de = json.loads((base / "translations" / "de.json").read_text(encoding="utf-8"))

    assert set(strings["config"]["step"]["user"]["data"]) == set(
        en["config"]["step"]["user"]["data"]
    )
    assert set(strings["config"]["step"]["user"]["data"]) == set(
        de["config"]["step"]["user"]["data"]
    )
    assert set(strings["options"]["step"]["init"]["menu_options"]) == set(
        de["options"]["step"]["init"]["menu_options"]
    )
    assert set(strings["options"]["step"]["settings"]["data"]) == set(
        de["options"]["step"]["settings"]["data"]
    )
    assert set(strings["options"]["step"]["accounts"]["data"]) == set(
        de["options"]["step"]["accounts"]["data"]
    )
