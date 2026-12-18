"""Tests for reusable release workflow cross-repo sync steps."""

from __future__ import annotations

import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent


class ChangelogAndSyncTests(unittest.TestCase):
    """Test reusable release workflow cross-repo sync configuration."""

    def test_reusable_release_has_cross_repo_sync_token_steps(self) -> None:
        reusable_path = REPO_ROOT / ".github" / "workflows" / "reusable-release.yml"
        if not reusable_path.is_file():
            self.skipTest("reusable-release.yml is hosted in FaserF/repo-template")
        wf_txt = reusable_path.read_text(encoding="utf-8")
        self.assertIn("id: sync-target", wf_txt)
        self.assertIn("id: sync-token", wf_txt)
        self.assertIn("owner: ${{ steps.sync-target.outputs.owner }}", wf_txt)
        self.assertIn("repositories: ${{ steps.sync-target.outputs.repo }}", wf_txt)
        self.assertIn("steps.sync-token.outputs.token", wf_txt)


if __name__ == "__main__":
    unittest.main()
