#!/usr/bin/env python3
"""Helpers for dynamic Fleet Template Sync PRs, workflow callers, and script versioning."""

from __future__ import annotations

import hashlib
import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

__version__ = "1.3.5"

TEMPLATE_REPO = "FaserF/repo-template"
TEMPLATE_VERSION = "v1"

PAIRED_SYNC_CONFIGS: dict[str, dict[str, Any]] = {
    "FaserF/ha-whatsapp": {
        "enabled": True,
        "counterpart_repo": "FaserF/hassio-addons",
        "counterpart_type": "ha-addon",
        "counterpart_app": "whatsapp",
    },
    "FaserF/ha-traderepublic": {
        "enabled": True,
        "counterpart_repo": "FaserF/hassio-addons",
        "counterpart_type": "ha-addon",
        "counterpart_app": "traderepublic",
    },
    "FaserF/EntraMirror": {
        "enabled": True,
        "counterpart_repo": "FaserF/hassio-addons",
        "counterpart_type": "ha-addon",
        "counterpart_app": "EntraMirror",
        "sync_mode": "bump",
        "bump_level": "patch",
    },
    "FaserF/AegisBot": {
        "enabled": True,
        "counterpart_repo": "FaserF/hassio-addons",
        "counterpart_type": "ha-addon",
        "counterpart_app": "AegisBot",
        "sync_mode": "bump",
        "bump_level": "patch",
    },
}

CALVER_REPOS = {"FaserF/ha-db_infoscreen", "FaserF/ha-rewe"}


@dataclass
class ChangeEntry:
    """Represents a single tracked file/script/workflow change for PR notes."""

    name: str
    action: str  # added, updated, removed, centralized
    old_ver: str = "—"
    new_ver: str = "—"
    note: str = ""


@dataclass
class SyncChangeSet:
    """Aggregated changes detected during a repository template sync."""

    repo_full_name: str
    repo_type: str
    workflows: list[ChangeEntry] = field(default_factory=list)
    scripts: list[ChangeEntry] = field(default_factory=list)
    configs: list[ChangeEntry] = field(default_factory=list)

    def has_changes(self) -> bool:
        return bool(self.workflows or self.scripts or self.configs)


def extract_script_version(text: str) -> str:
    """Extract __version__ = '...' from a Python script."""
    m = re.search(r"""^__version__\s*=\s*["']([^"']+)["']""", text, re.MULTILINE)
    return m.group(1) if m else "legacy"


def file_sha12(text: str) -> str:
    """Short stable digest for detecting workflow content changes."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def collect_template_script_versions(template_dir: Path) -> dict[str, str]:
    """Return mapping of template script filenames to their __version__ strings."""
    scripts_dir = template_dir / "scripts"
    if not scripts_dir.is_dir():
        return {}
    versions: dict[str, str] = {}
    for p in sorted(scripts_dir.glob("*.py")):
        if p.name in ("fleet_template_sync.py", "template_sync_lib.py"):
            continue
        versions[p.name] = extract_script_version(p.read_text(encoding="utf-8"))
    return versions


def extract_workflow_ref(text: str) -> str:
    """Extract referenced template version/tag from a caller workflow YAML."""
    m = re.search(
        r"FaserF/repo-template/\.github/workflows/[^@\s]+@([^\s#]+)(?:\s*#\s*(v[\w.-]+))?",
        text,
    )
    if not m:
        return "custom/legacy"
    ref, comment_ver = m.group(1), m.group(2)
    return comment_ver or ref


if __package__ == "scripts":
    from scripts.template_sync_workflows import (
        get_caller_workflow_bot,
        get_caller_workflow_ci,
        get_caller_workflow_close_fixed_issues,
        get_caller_workflow_deploy_docs,
        get_caller_workflow_dev_bump,
        get_caller_workflow_issue_triage,
        get_caller_workflow_link_checker,
        get_caller_workflow_linter,
        get_caller_workflow_openhands,
        get_caller_workflow_pr_reviewer,
        get_caller_workflow_release,
        get_caller_workflow_scheduled_beta,
        get_caller_workflow_security_scanner,
    )
else:
    from template_sync_workflows import (  # type: ignore[import-not-found,no-redef]
        get_caller_workflow_bot,
        get_caller_workflow_ci,
        get_caller_workflow_close_fixed_issues,
        get_caller_workflow_deploy_docs,
        get_caller_workflow_dev_bump,
        get_caller_workflow_issue_triage,
        get_caller_workflow_link_checker,
        get_caller_workflow_linter,
        get_caller_workflow_openhands,
        get_caller_workflow_pr_reviewer,
        get_caller_workflow_release,
        get_caller_workflow_scheduled_beta,
        get_caller_workflow_security_scanner,
    )

__all__ = [
    "CALVER_REPOS",
    "PAIRED_SYNC_CONFIGS",
    "TEMPLATE_REPO",
    "TEMPLATE_VERSION",
    "ChangeEntry",
    "SyncChangeSet",
    "build_dynamic_pr_summary",
    "collect_template_script_versions",
    "ensure_renovate_v1_rule",
    "extract_script_version",
    "extract_workflow_ref",
    "file_sha12",
    "get_caller_workflow_bot",
    "get_caller_workflow_ci",
    "get_caller_workflow_close_fixed_issues",
    "get_caller_workflow_deploy_docs",
    "get_caller_workflow_dev_bump",
    "get_caller_workflow_issue_triage",
    "get_caller_workflow_link_checker",
    "get_caller_workflow_linter",
    "get_caller_workflow_openhands",
    "get_caller_workflow_pr_reviewer",
    "get_caller_workflow_release",
    "get_caller_workflow_scheduled_beta",
    "get_caller_workflow_security_scanner",
]


def build_dynamic_pr_summary(changes: SyncChangeSet) -> tuple[str, str]:
    """Generate a tailored PR title and body describing exact file and version diffs."""
    parts: list[str] = []
    if changes.workflows:
        parts.append(f"{len(changes.workflows)} workflow(s)")
    if changes.scripts:
        parts.append(f"{len(changes.scripts)} script(s)")
    if changes.configs:
        parts.append(f"{len(changes.configs)} config/template(s)")
    scope = ", ".join(parts) if parts else "baseline alignment"
    title = f"chore(ci): sync repo-template ({scope})"

    lines: list[str] = [
        "## 🤖 Dynamic Fleet Template Sync",
        "",
        f"Synchronized `{changes.repo_full_name}` (`{changes.repo_type}`) with [`{TEMPLATE_REPO}`](https://github.com/{TEMPLATE_REPO}) (`@{TEMPLATE_VERSION}`).",
        "",
    ]

    if changes.workflows:
        lines.extend(
            [
                "### 🔄 Workflows",
                "",
                "| Workflow | Action | Previous | Target | Notes |",
                "|---|---|---|---|---|",
            ]
        )
        for item in changes.workflows:
            lines.append(
                f"| `{item.name}` | {item.action} | `{item.old_ver}` | `{item.new_ver}` | {item.note or '—'} |"
            )
        lines.append("")

    if changes.scripts:
        lines.extend(
            [
                "### 🧩 Template Scripts",
                "",
                "| Script | Action | Previous | New Version | Notes |",
                "|---|---|---|---|---|",
            ]
        )
        for item in changes.scripts:
            lines.append(
                f"| `{item.name}` | {item.action} | `{item.old_ver}` | `{item.new_ver}` | {item.note or '—'} |"
            )
        lines.append("")

    if changes.configs:
        lines.extend(["### ⚙️ Configuration & Community Templates", ""])
        for item in changes.configs:
            ver_info = (
                f" (`{item.old_ver}` → `{item.new_ver}`)"
                if item.old_ver != "—" or item.new_ver != "—"
                else ""
            )
            note_info = f" — {item.note}" if item.note else ""
            lines.append(
                f"- **{item.action.capitalize()}** `{item.name}`{ver_info}{note_info}"
            )
        lines.append("")

    lines.append(
        "> *Generated autonomously by [faserf-hermes-agent[bot]](https://github.com/apps/faserf-hermes-agent) via `fleet_template_sync.py`.*"
    )
    return title, "\n".join(lines) + "\n"


def ensure_renovate_v1_rule(clone_path: Path, changes: SyncChangeSet) -> None:
    """Ensure existing renovate.json keeps FaserF/repo-template on major tag v1."""
    v1_rules = [
        {
            "description": "Never pin digests for FaserF/repo-template; keep on floating v1",
            "matchManagers": ["github-actions"],
            "matchPackageNames": [r"/^FaserF\/repo-template/"],
            "pinDigests": False,
        },
        {
            "description": "Only allow major updates for FaserF/repo-template (stay on v1)",
            "matchManagers": ["github-actions"],
            "matchPackageNames": [r"/^FaserF\/repo-template/"],
            "matchUpdateTypes": ["minor", "patch", "pin", "digest"],
            "enabled": False,
        },
    ]
    for rel in (".github/renovate.json", "renovate.json"):
        rpath = clone_path / rel
        if not rpath.is_file():
            continue
        try:
            cfg = json.loads(rpath.read_text(encoding="utf-8"))
        except OSError, json.JSONDecodeError:
            continue
        if not isinstance(cfg, dict) or not isinstance(
            cfg.setdefault("packageRules", []), list
        ):
            continue
        if any(
            "repo-template" in str(r.get("matchPackageNames", ""))
            for r in cfg["packageRules"]
            if isinstance(r, dict)
        ):
            continue
        cfg["packageRules"].extend(v1_rules)
        rpath.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
        changes.configs.append(
            ChangeEntry(
                name=rel,
                action="updated",
                note="Pin FaserF/repo-template to major v1 in Renovate",
            )
        )
