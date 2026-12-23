#!/usr/bin/env python3
"""Caller workflow generators for Fleet Template Sync."""

from __future__ import annotations

TEMPLATE_REPO = "FaserF/repo-template"
TEMPLATE_VERSION = "v1"


def get_caller_workflow_ci(repo_type: str) -> str:
    return f"""name: CI

on:
  push:
    branches: [main, master]
    paths-ignore:
      - "docs/**"
      - "*.md"
      - ".github/ISSUE_TEMPLATE/**"
  pull_request:
    branches: [main, master]
    paths-ignore:
      - "docs/**"
      - "*.md"
      - ".github/ISSUE_TEMPLATE/**"
  workflow_dispatch:

permissions:
  contents: write
  pull-requests: write

jobs:
  ci:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-ci.yml@{TEMPLATE_VERSION}
    with:
      project_type: "{repo_type}"
    secrets: inherit
"""


def get_caller_workflow_linter() -> str:
    return f"""name: Linter

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

permissions:
  contents: read

jobs:
  lint:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-linter.yml@{TEMPLATE_VERSION}
"""


def get_caller_workflow_issue_triage() -> str:
    return f"""name: Issue Triage

on:
  issues:
    types: [opened]

permissions:
  contents: read
  issues: write
  pull-requests: write

jobs:
  triage:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-issue-triage.yml@{TEMPLATE_VERSION}
    with:
      auto_openhands: true
    secrets: inherit
"""


def get_caller_workflow_bot() -> str:
    return f"""name: Hermes Interactive Bot

on:
  issue_comment:
    types: [created, edited]
  pull_request_review_comment:
    types: [created, edited]
  pull_request_review:
    types: [submitted, edited]
  issues:
    types: [edited]
  pull_request:
    types: [edited]

permissions:
  contents: read
  pull-requests: write
  issues: write
  actions: write

jobs:
  bot:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-hermes-bot.yml@{TEMPLATE_VERSION}
    secrets: inherit
"""


def get_caller_workflow_openhands() -> str:
    return f"""name: OpenHands Issue Resolver

on:
  issues:
    types: [labeled]
  pull_request:
    types: [labeled]
  workflow_run:
    workflows: ["CI", "Linter"]
    types: [completed]
  workflow_dispatch:
    inputs:
      target_number:
        description: "Issue or Pull Request number to resolve"
        required: true
        type: string

permissions:
  contents: write
  pull-requests: write
  issues: write
  actions: read

jobs:
  resolve:
    if: |
      github.event_name == 'workflow_dispatch' ||
      (github.event_name == 'workflow_run' && github.event.workflow_run.conclusion == 'failure' && (github.event.workflow_run.event == 'pull_request' || github.event.workflow_run.head_branch == github.event.repository.default_branch) && !startsWith(github.event.workflow_run.head_branch, 'openhands/')) ||
      (github.event.label.name == 'openhands:ready' && (github.event.issue == null || (!contains(github.event.issue.title, 'Dependency Dashboard') && !contains(github.event.issue.title, 'Renovate') && !contains(github.event.issue.title, 'Dependabot'))))
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-openhands-resolver.yml@{TEMPLATE_VERSION}
    with:
      target_number: ${{{{ github.event.inputs.target_number || '' }}}}
    secrets: inherit
"""


def get_caller_workflow_release() -> str:
    return f"""name: Release

on:
  push:
    tags:
      - "v*"
  workflow_dispatch:
    inputs:
      channel:
        description: "Release channel (stable, rc, beta, nightly)"
        required: true
        default: "stable"
        type: choice
        options:
          - stable
          - rc
          - beta
          - nightly
      bump_level:
        description: "Version increment level (patch, minor, major, hotfix)"
        required: true
        default: "patch"
        type: choice
        options:
          - patch
          - minor
          - major
          - hotfix
      version_override:
        description: "Force explicit version (e.g. 1.2.3 or 2026.11.0b1; overrides auto bump)"
        required: false
        default: ""
        type: string
      sync_counterpart:
        description: "Trigger paired counterpart release sync (when enabled)"
        required: false
        default: true
        type: boolean
      re_release:
        description: "Re-release / update existing tag & GitHub release without bumping version"
        required: false
        default: false
        type: boolean
      prerelease:
        description: "Prerelease override (auto, true, false)"
        required: false
        default: "auto"
        type: choice
        options:
          - auto
          - "true"
          - "false"
      draft:
        description: "Create as draft release"
        required: false
        default: false
        type: boolean
      custom_message:
        description: "Optional highlight note prepended to release changelog"
        required: false
        default: ""
        type: string
      post_dev_bump:
        description: "Post-release -dev0 bump ('auto', 'true', 'false')"
        required: false
        default: "auto"
        type: choice
        options:
          - auto
          - "true"
          - "false"

permissions:
  contents: write

jobs:
  release:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-release.yml@{TEMPLATE_VERSION}
    with:
      tag_name: ${{{{ github.event_name == 'push' && github.ref_name || '' }}}}
      channel: ${{{{ github.event_name == 'workflow_dispatch' && inputs.channel || 'stable' }}}}
      bump_level: ${{{{ github.event_name == 'workflow_dispatch' && inputs.bump_level || 'patch' }}}}
      version_override: ${{{{ github.event_name == 'workflow_dispatch' && inputs.version_override || '' }}}}
      sync_counterpart: ${{{{ github.event_name != 'workflow_dispatch' || inputs.sync_counterpart != false }}}}
      re_release: ${{{{ github.event_name == 'workflow_dispatch' && inputs.re_release || false }}}}
      prerelease: ${{{{ github.event_name == 'workflow_dispatch' && inputs.prerelease || 'auto' }}}}
      draft: ${{{{ github.event_name == 'workflow_dispatch' && inputs.draft || false }}}}
      custom_message: ${{{{ github.event_name == 'workflow_dispatch' && inputs.custom_message || '' }}}}
      post_dev_bump: ${{{{ github.event_name == 'workflow_dispatch' && inputs.post_dev_bump || 'auto' }}}}
    secrets: inherit
"""


def get_caller_workflow_dev_bump() -> str:
    return f"""name: Dev Version Bump

on:
  pull_request:
    types: [closed]
    branches: [main, master]

permissions:
  contents: write

jobs:
  dev-bump:
    if: github.event.pull_request.merged == true
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-dev-bump.yml@{TEMPLATE_VERSION}
    secrets: inherit
"""


def get_caller_workflow_scheduled_beta() -> str:
    return f"""name: Scheduled Weekly Beta Release

on:
  schedule:
    - cron: "0 5 * * 1"  # Every Monday at 05:00 UTC
  workflow_dispatch:
    inputs:
      force:
        description: "Force beta release regardless of cooldown/commit threshold"
        required: false
        default: false
        type: boolean

permissions:
  contents: write
  pull-requests: read

concurrency:
  group: scheduled-beta-${{{{ github.ref }}}}
  cancel-in-progress: false

jobs:
  scheduled-beta:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-scheduled-beta.yml@{TEMPLATE_VERSION}
    with:
      force: ${{{{ github.event.inputs.force || false }}}}
    secrets: inherit
"""


def get_caller_workflow_pr_reviewer() -> str:
    return f"""name: PR Reviewer

on:
  pull_request:
    types: [opened, synchronize, reopened, review_requested]

permissions:
  contents: write
  pull-requests: write
  issues: write

jobs:
  review:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-pr-reviewer.yml@{TEMPLATE_VERSION}
    secrets: inherit
"""


def get_caller_workflow_security_scanner() -> str:
    return f"""name: Security Scanner

on:
  schedule:
    - cron: "0 3 * * *"
  workflow_dispatch:

concurrency:
  group: ${{{{ github.workflow }}}}-${{{{ github.ref }}}}
  cancel-in-progress: true

permissions:
  contents: write
  pull-requests: write
  issues: write

jobs:
  security-scan:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-security-scanner.yml@{TEMPLATE_VERSION}
    secrets: inherit
"""


def get_caller_workflow_link_checker() -> str:
    return f"""name: Link Checker

on:
  push:
    branches: [main, master]
    paths:
      - "**/*.md"
      - ".github/workflows/link-checker.yaml"
  pull_request:
    branches: [main, master]
    paths:
      - "**/*.md"
  workflow_dispatch:

permissions:
  contents: read

jobs:
  link-checker:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-link-checker.yml@{TEMPLATE_VERSION}
"""


def get_caller_workflow_close_fixed_issues() -> str:
    return f"""name: Auto-Close Fixed Issues

on:
  schedule:
    - cron: "0 4 * * *"
  workflow_dispatch:

permissions:
  issues: write

jobs:
  close-fixed:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-close-fixed-issues.yml@{TEMPLATE_VERSION}
    secrets: inherit
"""


def get_caller_workflow_deploy_docs() -> str:
    return f"""name: Deploy Docs

on:
  push:
    branches: [main, master]
    paths:
      - "docs/**"
      - "mkdocs.yml"
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    uses: {TEMPLATE_REPO}/.github/workflows/reusable-deploy-docs.yml@{TEMPLATE_VERSION}
"""
