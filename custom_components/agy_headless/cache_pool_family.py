"""Google Family group detection and quota/ToS reconciliation mixin."""

from __future__ import annotations

from typing import Any

from .cache_common import _NON_TOS_STATUSES, _parse_iso_ts, _to_percent


class AccountPoolFamilyMixin:
    """Mixin encapsulating family grouping and sibling propagation on AccountPoolCache."""

    _accounts: dict[str, dict[str, Any]]
    _recent_unbans: set[str]

    def _reconcile_families(self) -> None:
        """Propagate ToS bans and shared quota across detected Google Family groups."""
        quota_fields = (
            "gemini_rem",
            "gemini_weekly_rem",
            "claude_rem",
            "claude_weekly_rem",
            "gemini_reset",
            "claude_reset",
            "gemini_weekly_reset",
            "claude_weekly_reset",
        )
        groups = self.family_groups()
        grouped_emails = {em for members in groups.values() for em in members}
        for em, inf in self._accounts.items():
            if not isinstance(inf, dict) or em in grouped_emails:
                continue
            fg_old = inf.get("family_group")
            if isinstance(fg_old, str) and fg_old.startswith("family_"):
                inf["family_group"] = None
            if str(inf.get("tos_status") or "").lower() == "family_quota_exhausted":
                inf["tos_status"] = "ok"
            if str(inf.get("tos_status") or "").lower() == "family_tos_ban":
                inf["tos_status"] = "ok"
                inf["tos_healthy"] = True
                inf.pop("tos_source_account", None)

        for gid, members in groups.items():
            banned_source: tuple[str, str, float] | None = None
            freshest_info: dict[str, Any] | None = None
            freshest_ts = -1.0
            for em in members:
                if em not in self._accounts:
                    continue
                inf = self._accounts[em]
                if not isinstance(inf, dict):
                    continue
                ts = float(inf.get("last_checked") or 0)
                st = str(inf.get("tos_status") or "ok").strip().lower()
                if inf.get("tos_healthy") is False and st not in _NON_TOS_STATUSES:
                    if banned_source is None or ts > banned_source[2]:
                        banned_source = (em, st, ts)
                has_q = any(
                    inf.get(k) is not None
                    for k in (
                        "gemini_rem",
                        "claude_rem",
                        "gemini_weekly_rem",
                        "claude_weekly_rem",
                    )
                )
                if has_q and ts >= freshest_ts:
                    freshest_ts = ts
                    freshest_info = inf

            freshest_exhausted = (
                bool(freshest_info.get("quota_exhausted")) if freshest_info else False
            )
            unbans: set[str] = getattr(self, "_recent_unbans", set())
            active_ban = (
                banned_source is not None
                and (
                    banned_source[2] >= freshest_ts
                    or str((freshest_info or {}).get("tos_status") or "").lower()
                    != "unbanned"
                )
                and not (unbans and banned_source[0].lower() in unbans)
            )
            if unbans and not active_ban and any(m.lower() in unbans for m in members):
                for m in members:
                    minf = self._accounts.get(m)
                    if isinstance(minf, dict) and (
                        str(minf.get("tos_status") or "").lower() == "family_tos_ban"
                        or m.lower() in unbans
                    ):
                        minf.update(
                            {
                                "tos_healthy": True,
                                "tos_status": "unbanned",
                                "tos_source_account": None,
                                "quota_exhausted": freshest_exhausted,
                            }
                        )
            for em in members:
                if em not in self._accounts:
                    continue
                inf = self._accounts[em]
                if not isinstance(inf, dict):
                    continue
                inf["family_group"] = gid
                if freshest_info is not None:
                    cur_ts = float(inf.get("last_checked") or 0)
                    copied_quota = False
                    for qk in quota_fields:
                        fval = freshest_info.get(qk)
                        if fval is not None and (
                            cur_ts < freshest_ts or inf.get(qk) is None
                        ):
                            inf[qk] = fval
                            copied_quota = True
                    if copied_quota and freshest_info.get("quota_scale") is not None:
                        inf["quota_scale"] = freshest_info.get("quota_scale")
                if freshest_exhausted and not active_ban:
                    inf["quota_exhausted"] = True
                    inf["eligible"] = False
                    g_pct = _to_percent(inf.get("gemini_rem"), inf.get("quota_scale"))
                    if g_pct is None or g_pct > 5.0:
                        inf["gemini_rem"] = 0.0
                    if str(inf.get("tos_status") or "ok").lower() == "ok":
                        inf["tos_status"] = "family_quota_exhausted"
                elif (
                    freshest_info is not None
                    and not freshest_exhausted
                    and not active_ban
                ):
                    inf["quota_exhausted"] = False
                    if (
                        str(inf.get("tos_status") or "").lower()
                        == "family_quota_exhausted"
                    ):
                        inf["tos_status"] = "ok"
                if active_ban and banned_source is not None:
                    src_em, src_st, _ = banned_source
                    inf["tos_healthy"] = False
                    inf["eligible"] = False
                    if em != src_em:
                        inf["tos_source_account"] = src_em
                        if str(inf.get("tos_status") or "ok").lower() in (
                            "ok",
                            "family_quota_exhausted",
                            "unbanned",
                        ):
                            inf["tos_status"] = "family_tos_ban"
                    else:
                        inf["tos_status"] = src_st
        unbans_attr = getattr(self, "_recent_unbans", None)
        if unbans_attr:
            unbans_attr.clear()

    def family_groups(self) -> dict[str, list[str]]:
        """Infer Google Family Sharing groups from explicit ID or matching reset timestamps."""
        explicit_groups: dict[str, list[str]] = {}
        buckets: list[tuple[float, list[str]]] = []
        for email in sorted(self._accounts):
            info = self._accounts[email]
            fg = info.get("family_group")
            if isinstance(fg, str) and fg.strip() and not fg.startswith("family_"):
                explicit_groups.setdefault(fg.strip(), []).append(email)
                continue
            rst = _parse_iso_ts(info.get("gemini_weekly_reset")) or _parse_iso_ts(
                info.get("claude_weekly_reset")
            )
            if rst is None:
                continue
            matched = False
            for bucket_ts, members in buckets:
                if abs(bucket_ts - rst) <= 2.0:
                    members.append(email)
                    matched = True
                    break
            if not matched:
                buckets.append((rst, [email]))
        groups: dict[str, list[str]] = {
            gid: m for gid, m in explicit_groups.items() if len(m) > 1
        }
        idx = 1
        for _, members in buckets:
            if len(members) > 1:
                while f"family_{idx}" in groups:
                    idx += 1
                groups[f"family_{idx}"] = members
                idx += 1
        return groups

    def family_siblings(self, email: str) -> set[str]:
        """Return other account emails inferred to share a Google Family quota with email."""
        target = str(email or "").strip().lower()
        if not target:
            return set()
        for members in self.family_groups().values():
            lowered = {m.lower() for m in members}
            if target in lowered:
                return {m for m in members if m.lower() != target}
        return set()
