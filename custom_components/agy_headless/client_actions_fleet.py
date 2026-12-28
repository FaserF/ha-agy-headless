"""Fleet GitHub Sync and Runner Ops client mixin for AgyHeadlessClient."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any


class AgyHeadlessFleetOpsMixin:
    """HTTP helpers for /api/fleet-ops/* endpoints on Antigravity Headless."""

    if TYPE_CHECKING:
        async def async_scrum_request(
            self,
            method: str,
            path: str,
            payload: dict[str, Any] | None = None,
            timeout: int = 30,
        ) -> dict[str, Any]: ...

    async def async_get_fleet_ops_status(self) -> dict[str, Any]:
        """Fetch combined Fleet GitHub Sync and Runner Ops status (best-effort)."""
        try:
            res = await self.async_scrum_request("GET", "api/fleet-ops/status", timeout=15)
            return res if isinstance(res, dict) else {}
        except Exception:
            return {}

    async def async_trigger_fleet_github_sync(
        self, *, dry_run: bool = False, repo: str = ""
    ) -> dict[str, Any]:
        """Trigger Infisical -> GitHub reconciliation via POST api/fleet-ops/github-sync."""
        qs = f"?dry_run={'true' if dry_run else 'false'}"
        if repo:
            qs += f"&repo={repo}"
        return await self.async_scrum_request(
            "POST", f"api/fleet-ops/github-sync{qs}", payload={}, timeout=120
        )

    async def async_trigger_runner_reconcile(
        self, *, dry_run: bool = False, repo: str = ""
    ) -> dict[str, Any]:
        """Trigger ephemeral runner reconciliation via POST api/fleet-ops/runners/reconcile."""
        qs = f"?dry_run={'true' if dry_run else 'false'}"
        if repo:
            qs += f"&repo={repo}"
        return await self.async_scrum_request(
            "POST", f"api/fleet-ops/runners/reconcile{qs}", payload={}, timeout=60
        )
