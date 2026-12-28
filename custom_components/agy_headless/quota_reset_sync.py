"""Synchronized cluster-wide Gemini 100% quota jump reset detector."""

from __future__ import annotations

import math
import time
from datetime import UTC, datetime
from typing import Any

from .cache_common import _to_percent
from .const import (
    DEFAULT_QUOTA_RESET_SYNC_COOLDOWN_SECONDS,
    DEFAULT_QUOTA_RESET_SYNC_MIN_ACCOUNTS,
    DEFAULT_QUOTA_RESET_SYNC_MIN_FRACTION,
    DEFAULT_QUOTA_RESET_SYNC_MIN_JUMP_PCT,
    DEFAULT_QUOTA_RESET_SYNC_WINDOW_MINUTES,
)


class SyncResetDetector:
    """Detect when multiple healthy accounts jump to ~100% Gemini quota close together."""

    def __init__(
        self,
        *,
        window_minutes: int = DEFAULT_QUOTA_RESET_SYNC_WINDOW_MINUTES,
        min_accounts: int = DEFAULT_QUOTA_RESET_SYNC_MIN_ACCOUNTS,
        min_fraction: float = DEFAULT_QUOTA_RESET_SYNC_MIN_FRACTION,
        min_jump_pct: float = DEFAULT_QUOTA_RESET_SYNC_MIN_JUMP_PCT,
        cooldown_seconds: float = DEFAULT_QUOTA_RESET_SYNC_COOLDOWN_SECONDS,
    ) -> None:
        self.window_minutes = max(5, int(window_minutes))
        self.min_accounts = max(2, int(min_accounts))
        self.min_fraction = max(0.1, min(1.0, float(min_fraction)))
        self.min_jump_pct = max(5.0, float(min_jump_pct))
        self.cooldown_seconds = max(300.0, float(cooldown_seconds))
        self._prev_gemini: dict[str, float] = {}
        self._recent_jumps: dict[str, tuple[float, float]] = {}
        self.last_alert_ts: float = 0.0

    def mark_alert(self, ts: float | None = None) -> None:
        """Record an alert timestamp to suppress duplicate sync-reset notifications."""
        now = time.time() if ts is None else float(ts)
        if now > self.last_alert_ts:
            self.last_alert_ts = now
        self._recent_jumps.clear()

    def load_state(self, state: dict[str, Any]) -> None:
        """Restore persisted alert timestamp and recent jump history."""
        ts = state.get("last_sync_alert_ts") or state.get("last_api_alert_ts")
        if isinstance(ts, (int, float)) and not isinstance(ts, bool):
            self.last_alert_ts = max(self.last_alert_ts, float(ts))
        jumps = state.get("recent_jumps")
        if isinstance(jumps, dict):
            for em, val in jumps.items():
                if (
                    isinstance(val, (list, tuple))
                    and len(val) == 2
                    and isinstance(val[0], (int, float))
                    and isinstance(val[1], (int, float))
                ):
                    self._recent_jumps[str(em).lower()] = (float(val[0]), float(val[1]))

    def export_state(self) -> dict[str, Any]:
        """Return JSON-serializable detector state."""
        return {
            "last_sync_alert_ts": self.last_alert_ts,
            "recent_jumps": {em: [ts, prev] for em, (ts, prev) in self._recent_jumps.items()},
        }

    def observe(
        self,
        incoming_quotas: dict[str, dict[str, Any]],
        prev_pool_snapshot: dict[str, dict[str, Any]],
        *,
        now: float | None = None,
    ) -> dict[str, Any] | None:
        """Inspect incoming account quotas; return event payload on synchronized 100% reset."""
        cur = time.time() if now is None else float(now)
        window_sec = self.window_minutes * 60.0
        self._recent_jumps = {
            em: val for em, val in self._recent_jumps.items() if (cur - val[0]) <= window_sec
        }
        eligible_emails: set[str] = set()
        for source in (prev_pool_snapshot, incoming_quotas):
            for em, inf in source.items():
                if isinstance(inf, dict) and inf.get("tos_healthy", True) is not False:
                    eligible_emails.add(str(em).strip().lower())

        for raw_em, info in incoming_quotas.items():
            if not raw_em or not isinstance(info, dict):
                continue
            em = str(raw_em).strip().lower()
            prev = prev_pool_snapshot.get(raw_em) or prev_pool_snapshot.get(em) or {}
            if info.get("tos_healthy") is False or prev.get("tos_healthy") is False:
                continue
            cur_pct = _to_percent(info.get("gemini_rem"), info.get("quota_scale", "percent"))
            if cur_pct is None:
                continue
            prev_pct = self._prev_gemini.get(em)
            if prev_pct is None:
                prev_pct = _to_percent(prev.get("gemini_rem"), prev.get("quota_scale", "percent"))
            prev_exhausted = bool(prev.get("quota_exhausted", False))
            if cur_pct >= 99.0 and (
                prev_exhausted
                or (prev_pct is not None and (cur_pct - prev_pct) >= self.min_jump_pct)
            ):
                self._recent_jumps[em] = (cur, float(prev_pct if prev_pct is not None else 0.0))
            self._prev_gemini[em] = cur_pct

        eligible_cnt = len(eligible_emails)
        threshold = (
            max(self.min_accounts, math.ceil(eligible_cnt * self.min_fraction))
            if eligible_cnt >= self.min_accounts
            else self.min_accounts
        )
        if len(self._recent_jumps) < threshold:
            return None
        if self.last_alert_ts and (cur - self.last_alert_ts) < self.cooldown_seconds:
            return None

        jumped = sorted(self._recent_jumps.keys())
        self.last_alert_ts = cur
        self._recent_jumps.clear()
        iso = datetime.fromtimestamp(cur, tz=UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
        return {
            "reset_id": f"sync-{int(cur)}",
            "detection_source": "cluster_sync_100",
            "provider": "cluster_sync",
            "provider_url": "",
            "title": "Gemini quota reset detected (cluster sync)",
            "summary": (
                f"{len(jumped)}/{eligible_cnt} accounts jumped to ~100% Gemini quota "
                f"within {self.window_minutes}m."
            ),
            "announced_at": iso,
            "trigger": "synchronized_100_jump",
            "models": ["gemini"],
            "plans": "cluster-wide",
            "source_url": "",
            "source_author": "",
            "source_post_id": f"sync-{int(cur)}",
            "echo_sources": [],
            "accounts_jumped": jumped,
            "eligible_accounts": eligible_cnt,
            "window_minutes": self.window_minutes,
            "credits": "Detected locally via cluster quota synchronization",
        }
