#!/usr/bin/env python3
"""Clone sync application and PR discovery helpers for fleet_template_sync."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

import yaml

if __package__ == "scripts":
    from scripts.fleet_template_sync_ops import (
        TEMPLATE_LOCAL_DIR,
        _load_sync_manifest,
        _sync_hermes_repo_yml,
        _sync_scripts_and_files,
        _write_workflow_tracked,
        detect_repo_type,
        run_cmd,
        sanitize_no_personal_links,
    )
    from scripts.template_sync_lib import (
        TEMPLATE_REPO,
        TEMPLATE_VERSION,
        ChangeEntry,
        SyncChangeSet,
        collect_template_script_versions,
        ensure_renovate_v1_rule,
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
    from fleet_template_sync_ops import (  # type: ignore[import-not-found,no-redef]
        _load_sync_manifest,
        _sync_hermes_repo_yml,
        _sync_scripts_and_files,
        _write_workflow_tracked,
        detect_repo_type,
        run_cmd,
        sanitize_no_personal_links,
    )
    from template_sync_lib import (  # type: ignore[import-not-found,no-redef]
        TEMPLATE_REPO,
        TEMPLATE_VERSION,
        ChangeEntry,
        SyncChangeSet,
        collect_template_script_versions,
        ensure_renovate_v1_rule,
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

__version__ = "2.0.0"
log = logging.getLogger("fleet_template_sync")


def apply_sync_to_clone(
    clone_path: Path,
    repo_full_name: str,
    template_dir: Path | None = None,
) -> SyncChangeSet:
    """Apply template sync updates inside a checked-out repo and return SyncChangeSet."""
    tpl_dir = template_dir or TEMPLATE_LOCAL_DIR
    repo_name = repo_full_name.split("/")[-1]
    repo_type = detect_repo_type(repo_name, clone_path)
    changes = SyncChangeSet(repo_full_name=repo_full_name, repo_type=repo_type)

    github_dir = clone_path / ".github"
    workflows_dir = github_dir / "workflows"
    workflows_dir.mkdir(parents=True, exist_ok=True)
    (github_dir / "ISSUE_TEMPLATE").mkdir(parents=True, exist_ok=True)

    prev_manifest = _load_sync_manifest(github_dir)
    template_scripts = collect_template_script_versions(tpl_dir)

    _sync_hermes_repo_yml(github_dir, repo_full_name, repo_type, changes)
    _sync_scripts_and_files(
        clone_path, repo_full_name, repo_type, prev_manifest, template_scripts, changes
    )

    for obsolete in [
        "ci-orchestrator.yml",
        "issue-orchestrator.yml",
        "validate-integration.yaml",
        "validate-integration.yml",
        "validate.yaml",
        "validate.yml",
        "ci-pipeline.yml",
        "lint-and-test.yml",
        "scheduled-release.yml",
        "scheduled-release.yaml",
    ]:
        obs_path = workflows_dir / obsolete
        if obs_path.exists():
            obs_path.unlink()
            changes.workflows.append(
                ChangeEntry(
                    name=obsolete,
                    action="removed",
                    old_ver="legacy",
                    new_ver="—",
                    note="Removed obsolete pre-template workflow",
                )
            )

    if repo_type != "ha-addon":
        hermes_cfg: dict[str, Any] = {}
        hermes_yml = github_dir / "hermes-repo.yml"
        if hermes_yml.is_file():
            try:
                loaded = yaml.safe_load(hermes_yml.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    hermes_cfg = loaded
            except yaml.YAMLError as err:
                log.debug("Ignoring invalid YAML in %s: %s", hermes_yml, err)

        has_custom_ci = bool(hermes_cfg.get("custom_ci"))
        ci_path = workflows_dir / "ci.yml"
        if (
            not has_custom_ci
            and ci_path.is_file()
            and TEMPLATE_REPO
            not in ci_path.read_text(encoding="utf-8", errors="ignore")
        ):
            has_custom_ci = True
        if not has_custom_ci and repo_type != "ha-integration":
            for candidate in ["test.yml", "tests.yml", "build.yml", "pipeline.yml"]:
                c_path = workflows_dir / candidate
                if c_path.exists() and TEMPLATE_REPO not in c_path.read_text(
                    encoding="utf-8", errors="ignore"
                ):
                    has_custom_ci = True
                    break
        if not has_custom_ci:
            _write_workflow_tracked(
                workflows_dir, "ci.yml", get_caller_workflow_ci(repo_type), changes
            )

        has_custom_release = bool(hermes_cfg.get("custom_release"))
        rel_path = workflows_dir / "release.yml"
        if (
            not has_custom_release
            and rel_path.is_file()
            and TEMPLATE_REPO
            not in rel_path.read_text(encoding="utf-8", errors="ignore")
        ):
            has_custom_release = True
        if not has_custom_release:
            _write_workflow_tracked(
                workflows_dir,
                "release.yml",
                get_caller_workflow_release(),
                changes,
                note="Supports SemVer, CalVer, X.Y.Z.N hotfix, post_dev_bump & optional counterpart sync",
            )
        _write_workflow_tracked(
            workflows_dir,
            "dev-bump.yml",
            get_caller_workflow_dev_bump(),
            changes,
            note="Increments X.Y.(Z+1)-devN -> -dev(N+1) on merged code PRs",
        )
        _write_workflow_tracked(
            workflows_dir,
            "scheduled-beta.yml",
            get_caller_workflow_scheduled_beta(),
            changes,
            note="Intelligent weekly Beta release evaluator (7d cooldown + meaningful commits)",
        )

    _write_workflow_tracked(
        workflows_dir, "linter.yml", get_caller_workflow_linter(), changes
    )
    _write_workflow_tracked(
        workflows_dir, "issue-triage.yml", get_caller_workflow_issue_triage(), changes
    )
    _write_workflow_tracked(
        workflows_dir, "hermes-bot.yml", get_caller_workflow_bot(), changes
    )
    _write_workflow_tracked(
        workflows_dir,
        "openhands-resolver.yml",
        get_caller_workflow_openhands(),
        changes,
    )
    _write_workflow_tracked(
        workflows_dir, "pr-reviewer.yml", get_caller_workflow_pr_reviewer(), changes
    )
    _write_workflow_tracked(
        workflows_dir,
        "security-scanner.yml",
        get_caller_workflow_security_scanner(),
        changes,
    )
    _write_workflow_tracked(
        workflows_dir, "link-checker.yaml", get_caller_workflow_link_checker(), changes
    )
    _write_workflow_tracked(
        workflows_dir,
        "close-fixed-issues.yaml",
        get_caller_workflow_close_fixed_issues(),
        changes,
    )
    if (clone_path / "mkdocs.yml").is_file():
        _write_workflow_tracked(
            workflows_dir, "deploy_docs.yml", get_caller_workflow_deploy_docs(), changes
        )

    try:
        from scripts.render_readme import is_readme_managed, render_readme
    except ImportError:
        from render_readme import is_readme_managed, render_readme  # type: ignore[import-not-found,no-redef]

    if is_readme_managed(clone_path):
        readme_path = clone_path / "README.md"
        old_readme = (
            readme_path.read_text(encoding="utf-8", errors="ignore")
            if readme_path.is_file()
            else ""
        )
        new_readme = render_readme(clone_path)
        if old_readme != new_readme:
            readme_path.write_text(new_readme, encoding="utf-8", newline="\n")
            changes.configs.append(
                ChangeEntry(
                    name="README.md",
                    action="updated" if old_readme else "added",
                    note="Rendered standardized README from .github/hermes-repo.yml",
                )
            )

    ensure_renovate_v1_rule(clone_path, changes)

    for f in github_dir.rglob("*.y*ml"):
        try:
            txt = f.read_text(encoding="utf-8")
            sanitized = sanitize_no_personal_links(txt)
            if sanitized != txt:
                f.write_text(sanitized, encoding="utf-8")
        except OSError as err:
            log.debug("Skipping YAML sanitization for %s: %s", f, err)

    manifest_path = github_dir / "template-sync.json"
    if changes.has_changes() or not manifest_path.is_file():
        new_manifest = {
            "template_repo": TEMPLATE_REPO,
            "template_ref": TEMPLATE_VERSION,
            "sync_tool_version": __version__,
            "scripts": template_scripts,
        }
        manifest_txt = json.dumps(new_manifest, indent=2, sort_keys=True) + "\n"
        if (
            not manifest_path.is_file()
            or manifest_path.read_text(encoding="utf-8") != manifest_txt
        ):
            manifest_path.write_text(manifest_txt, encoding="utf-8")

    return changes


def _find_open_template_prs(repo_full_name: str) -> list[dict[str, Any]]:
    """Return open template-sync PRs on repo_full_name, newest first."""
    code, out, _ = run_cmd(
        [
            "gh",
            "pr",
            "list",
            "--repo",
            repo_full_name,
            "--state",
            "open",
            "--limit",
            "30",
            "--json",
            "number,title,headRefName,author",
        ]
    )
    if code != 0 or not out:
        return []
    try:
        prs = json.loads(out)
    except json.JSONDecodeError:
        return []
    matched: list[dict[str, Any]] = []
    for pr in prs:
        head = str(pr.get("headRefName") or "")
        title = str(pr.get("title") or "").lower()
        author = str((pr.get("author") or {}).get("login") or "").lower()
        is_bot = "faserf-hermes-agent" in author
        if head == "chore/standardize-hermes-template" or (
            is_bot
            and (
                "repo-template" in title
                or "standardize" in title
                or "template" in head.lower()
            )
        ):
            matched.append(pr)
    matched.sort(
        key=lambda p: (
            p.get("headRefName") == "chore/standardize-hermes-template",
            int(p.get("number") or 0),
        ),
        reverse=True,
    )
    return matched
