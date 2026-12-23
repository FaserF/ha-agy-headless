#!/usr/bin/env python3
"""Fleet Template Synchronizer for @FaserF GitHub Repositories.

Standardizes workflows, issue triage, agent guidelines, and community health files
using FaserF/repo-template as the central source of truth, with per-script version
tracking and dynamic PR summaries.
"""

from __future__ import annotations

import argparse
import json
import logging
import os
import sys
import tempfile
from pathlib import Path

if __package__ == "scripts":
    from scripts.fleet_template_sync_apply import (
        _find_open_template_prs,
        apply_sync_to_clone,
    )
    from scripts.fleet_template_sync_ops import (
        BOT_APP_LINK,
        BOT_EMAIL,
        BOT_NAME,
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
        build_dynamic_pr_summary,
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
    from fleet_template_sync_apply import (  # type: ignore[import-not-found,no-redef]
        _find_open_template_prs,
        apply_sync_to_clone,
    )
    from fleet_template_sync_ops import (  # type: ignore[import-not-found,no-redef]
        BOT_APP_LINK,
        BOT_EMAIL,
        BOT_NAME,
        TEMPLATE_LOCAL_DIR,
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
        build_dynamic_pr_summary,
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

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s"
)
log = logging.getLogger("fleet_template_sync")

PILOT_REPOS = [
    "FaserF/ShieldDNS",
    "FaserF/hassio-addons",
    "FaserF/ha-openwrt",
    "FaserF/ha-whatsapp",
]

__all__ = [
    "BOT_APP_LINK",
    "BOT_EMAIL",
    "BOT_NAME",
    "PILOT_REPOS",
    "TEMPLATE_LOCAL_DIR",
    "_find_open_template_prs",
    "_load_sync_manifest",
    "_sync_hermes_repo_yml",
    "_sync_scripts_and_files",
    "_write_workflow_tracked",
    "apply_sync_to_clone",
    "detect_repo_type",
    "main",
    "run_cmd",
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
    "sanitize_no_personal_links",
    "sync_repository",
]


def sync_repository(repo_full_name: str, apply: bool = True) -> bool:
    """Clone, harmonize with FaserF/repo-template, and update existing PR via commit or open one."""
    log.info("Processing repository %s ...", repo_full_name)
    open_prs = _find_open_template_prs(repo_full_name)
    primary_pr = open_prs[0] if open_prs else None

    with tempfile.TemporaryDirectory() as tmp_dir:
        clone_path = Path(tmp_dir) / "repo"
        code, _, err = run_cmd(
            ["gh", "repo", "clone", repo_full_name, str(clone_path), "--", "--depth=1"]
        )
        if code != 0:
            log.error("Failed to clone %s: %s", repo_full_name, err)
            return False

        gh_token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
        if gh_token:
            run_cmd(
                [
                    "git",
                    "remote",
                    "set-url",
                    "origin",
                    f"https://x-access-token:{gh_token}@github.com/{repo_full_name}.git",
                ],
                cwd=clone_path,
            )

        branch_name = "chore/standardize-hermes-template"
        if primary_pr:
            branch_name = str(primary_pr["headRefName"])
            f_code, _, f_err = run_cmd(
                ["git", "fetch", "origin", branch_name, "--depth=1"], cwd=clone_path
            )
            if f_code == 0:
                run_cmd(
                    ["git", "checkout", "-B", branch_name, "FETCH_HEAD"], cwd=clone_path
                )
            else:
                log.warning(
                    "Could not fetch open PR branch %s on %s (%s); using default branch",
                    branch_name,
                    repo_full_name,
                    f_err,
                )
                primary_pr = None

        changes = apply_sync_to_clone(clone_path, repo_full_name)
        _, status_out, _ = run_cmd(["git", "status", "--porcelain"], cwd=clone_path)
        if not status_out.strip():
            log.info("No changes needed for %s (already aligned).", repo_full_name)
            return True

        pr_title, pr_body = build_dynamic_pr_summary(changes)
        if not apply:
            log.info(
                "[DRY-RUN] %s (%s) -> %s\n%s",
                repo_full_name,
                branch_name,
                pr_title,
                status_out,
            )
            return True

        if not primary_pr:
            run_cmd(["git", "checkout", "-b", branch_name], cwd=clone_path)
        run_cmd(["git", "config", "user.name", BOT_NAME], cwd=clone_path)
        run_cmd(["git", "config", "user.email", BOT_EMAIL], cwd=clone_path)
        run_cmd(["git", "add", "."], cwd=clone_path)
        run_cmd(["git", "commit", "-m", f"{pr_title}\n\n{pr_body}"], cwd=clone_path)

        push_cmd = ["git", "push", "-u", "origin", branch_name]
        code, _, push_err = run_cmd(push_cmd, cwd=clone_path)
        if code != 0:
            log.error("Failed to push branch to %s: %s", repo_full_name, push_err)
            return False

        if primary_pr:
            pr_num = str(primary_pr["number"])
            for dup in open_prs[1:]:
                run_cmd(
                    [
                        "gh",
                        "pr",
                        "close",
                        str(dup["number"]),
                        "--repo",
                        repo_full_name,
                        "--comment",
                        f"Superseded by #{pr_num}.",
                    ],
                    cwd=clone_path,
                )
            run_cmd(
                [
                    "gh",
                    "pr",
                    "edit",
                    pr_num,
                    "--repo",
                    repo_full_name,
                    "--title",
                    pr_title,
                    "--body",
                    pr_body,
                ],
                cwd=clone_path,
            )
            log.info(
                "Updated existing open PR #%s for %s via commit.",
                pr_num,
                repo_full_name,
            )
            return True

        code, pr_out, pr_err = run_cmd(
            [
                "gh",
                "pr",
                "create",
                "--repo",
                repo_full_name,
                "--head",
                branch_name,
                "--title",
                pr_title,
                "--body",
                pr_body,
            ],
            cwd=clone_path,
        )
        if code == 0:
            log.info("Successfully created PR for %s: %s", repo_full_name, pr_out)
            return True
        if "already exists" in pr_err.lower():
            run_cmd(
                [
                    "gh",
                    "pr",
                    "edit",
                    branch_name,
                    "--repo",
                    repo_full_name,
                    "--title",
                    pr_title,
                    "--body",
                    pr_body,
                ],
                cwd=clone_path,
            )
            log.info("Updated existing PR for %s with dynamic summary.", repo_full_name)
            return True

        log.warning("PR creation had error on %s: %s", repo_full_name, pr_err)
        return False


def main() -> None:
    parser = argparse.ArgumentParser(description="Fleet Template Synchronizer")
    parser.add_argument(
        "--version", action="version", version=f"%(prog)s {__version__}"
    )
    parser.add_argument(
        "--pilot", action="store_true", help="Run only on the 4 pilot repositories"
    )
    parser.add_argument(
        "--all", action="store_true", help="Run across all non-fork FaserF repositories"
    )
    parser.add_argument(
        "--repos",
        nargs="+",
        help="Specific repositories to sync (e.g. FaserF/ShieldDNS)",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Apply changes and open PRs (default is dry-run)",
    )
    args = parser.parse_args()

    targets: list[str] = []
    if args.pilot:
        targets = PILOT_REPOS
    elif args.repos:
        targets = [r for item in args.repos for r in item.split() if r.strip()]
    elif args.all:
        code, out, err = run_cmd(
            [
                "gh",
                "repo",
                "list",
                "FaserF",
                "--limit",
                "100",
                "--json",
                "nameWithOwner,isFork,isArchived",
            ]
        )
        if code != 0:
            log.error("Failed to list repos: %s", err)
            sys.exit(1)
        for r in json.loads(out):
            if (
                not r.get("isFork")
                and not r.get("isArchived")
                and r.get("nameWithOwner") != TEMPLATE_REPO
            ):
                targets.append(r["nameWithOwner"])
    else:
        log.info(
            "No targets specified. Use --pilot, --repos, or --all. (Defaulting to --pilot)"
        )
        targets = PILOT_REPOS

    log.info("Selected %d target repositories for synchronization.", len(targets))
    successes = sum(1 for t in targets if sync_repository(t, apply=args.apply))
    log.info(
        "Completed template sync: %d/%d repositories processed successfully.",
        successes,
        len(targets),
    )


if __name__ == "__main__":
    main()
