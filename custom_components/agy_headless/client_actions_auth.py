"""Auth, session-rotation, and A2A RPC action mixin for AgyHeadlessClient."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any
from urllib.parse import quote


class AgyHeadlessAuthActionsMixin:
    """Cohesive auth (`agy-auth`), session hygiene, and A2A RPC actions."""

    if TYPE_CHECKING:
        async def _post_action(
            self, action: str, payload: dict[str, Any] | None = None, timeout: int = 30
        ) -> dict[str, Any]: ...
        async def async_scrum_request(
            self,
            method: str,
            path: str,
            payload: dict[str, Any] | None = None,
            timeout: int = 30,
        ) -> dict[str, Any]: ...

    async def async_rotate_account(
        self, *, force: bool = False, auto_resume: bool | None = None
    ) -> dict[str, Any]:
        """Rotate to an account with remaining 5-hour quota via agy-auth."""
        payload: dict[str, Any] = {"force": force}
        if auto_resume is not None:
            payload["auto_resume"] = auto_resume
        return await self._post_action(
            "api/accounts/rotate", payload=payload, timeout=45
        )

    async def async_set_account_alias(
        self, query: str, alias: str | None
    ) -> dict[str, Any]:
        """Set or clear an account alias via agy-auth."""
        return await self._post_action(
            "api/accounts/alias", payload={"query": query, "alias": alias}, timeout=20
        )

    async def async_clean_auth_storage(
        self, *, dry_run: bool = False
    ) -> dict[str, Any]:
        """Prune old agy-auth backups and orphan snapshots."""
        return await self._post_action(
            "api/accounts/clean", payload={"dry_run": dry_run}, timeout=30
        )

    async def async_export_accounts(
        self, *, queries: list[str] | None = None
    ) -> dict[str, Any]:
        """Export stored agy-auth accounts to plaintext JSON on the target node."""
        payload: dict[str, Any] = {"queries": queries} if queries else {}
        return await self._post_action(
            "api/accounts/export", payload=payload, timeout=45
        )

    async def async_compact_session(self, session_id: str) -> dict[str, Any]:
        """Compact a conversation session via POST api/sessions/{session_id}/compact."""
        sid = quote(str(session_id).strip(), safe="")
        return await self.async_scrum_request(
            "POST", f"api/sessions/{sid}/compact", payload={}, timeout=60
        )

    async def async_rotate_ha_chat(
        self, project: str, keep: int, reason: str = "manual"
    ) -> dict[str, Any]:
        """Rotate HA chat session via POST api/sessions/ha-chat/rotate."""
        return await self.async_scrum_request(
            "POST",
            "api/sessions/ha-chat/rotate",
            payload={"project": project, "keep": int(keep), "reason": reason},
            timeout=20,
        )

    async def async_prune_project_sessions(
        self, project: str, keep: int
    ) -> dict[str, Any]:
        """Prune older sessions within a single project."""
        proj = quote(str(project).strip(), safe="")
        return await self.async_scrum_request(
            "DELETE",
            f"api/sessions/project/{proj}/prune?keep={int(keep)}",
            timeout=20,
        )

    async def async_a2a_rpc(
        self,
        method: str,
        params: dict[str, Any] | None = None,
        timeout: int = 90,
    ) -> dict[str, Any]:
        """Send an A2A JSON-RPC 2.0 request to POST a2a."""
        return await self.async_scrum_request(
            "POST",
            "a2a",
            payload={
                "jsonrpc": "2.0",
                "id": 1,
                "method": method,
                "params": params or {},
            },
            timeout=timeout,
        )

    async def async_get_agent_card(self) -> dict[str, Any]:
        """Fetch node A2A agent card via GET .well-known/agent-card.json."""
        return await self.async_scrum_request(
            "GET", ".well-known/agent-card.json", timeout=15
        )
