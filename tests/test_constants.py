"""Tests for interval clamping and conservative defaults."""

from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "agy_headless"


def test_conservative_constants() -> None:
    spec = importlib.util.spec_from_file_location("const", ROOT / "const.py")
    assert spec and spec.loader
    const = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(const)

    assert const.DEFAULT_HEALTH_SCAN_INTERVAL == 600
    assert const.DEFAULT_QUOTA_SCAN_INTERVAL == 10800
    assert const.MIN_QUOTA_SCAN_INTERVAL == 3600
    assert const.DEFAULT_REFRESH_COOLDOWN == 900
    assert const.MIN_REFRESH_COOLDOWN == 300
