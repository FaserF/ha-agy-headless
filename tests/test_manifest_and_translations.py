"""Tests for manifest, translations parity, and client normalization."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))


def _flatten_keys(obj: dict[str, object], prefix: str = "") -> set[str]:
    out: set[str] = set()
    for key, val in obj.items():
        full = f"{prefix}.{key}" if prefix else key
        if isinstance(val, dict):
            out |= _flatten_keys(val, full)
        else:
            out.add(full)
    return out


def test_manifest_and_hacs_valid() -> None:
    manifest = json.loads(
        (ROOT / "custom_components" / "agy_headless" / "manifest.json").read_text(
            encoding="utf-8"
        )
    )
    hacs = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
    assert manifest["domain"] == "agy_headless"
    assert manifest["config_flow"] is True
    assert manifest["integration_type"] == "hub"
    assert manifest["quality_scale"] == "silver"
    assert "hassio" in manifest["after_dependencies"]
    assert hacs["name"] == "Antigravity Headless"
    assert hacs["zip_release"] is True
    assert hacs["filename"] == "agy_headless.zip"


def test_translations_parity() -> None:
    base = ROOT / "custom_components" / "agy_headless"
    strings = json.loads((base / "strings.json").read_text(encoding="utf-8"))
    en = json.loads((base / "translations" / "en.json").read_text(encoding="utf-8"))
    de = json.loads((base / "translations" / "de.json").read_text(encoding="utf-8"))

    strings_keys = _flatten_keys(strings)
    assert strings_keys == _flatten_keys(en)
    assert strings_keys == _flatten_keys(de)

    for label, payload in (("strings", strings), ("en", en), ("de", de)):
        for section in ("config", "options"):
            for step_name, step_body in payload[section]["step"].items():
                data_keys = set(step_body.get("data", {}))
                if not data_keys:
                    continue
                dd_keys = set(step_body.get("data_description", {}))
                missing = data_keys - dd_keys
                assert not missing, (
                    f"{label} {section}.step.{step_name} missing data_description: "
                    f"{sorted(missing)}"
                )

    assert "reconfigure" in strings["config"]["step"]
    assert "ai_chat" in strings["options"]["step"]["init"]["menu_options"]
    assert "ai_chat" in strings["options"]["step"]
