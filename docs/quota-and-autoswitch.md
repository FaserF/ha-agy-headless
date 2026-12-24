# Quota, Auto-Switch, Family Grouping & ToS Detection

## Design Principles

- **Strict Percentage Scale in HA:** `client_quota.py` normalizes all quota values (`gemini_rem`, `gemini_weekly_rem`, `claude_rem`, `claude_weekly_rem`) to `0.0..100.0` (`quota_scale: "percent"`). `coordinator_switch.py`, `cache.py`, and `coordinator.py` respect `quota_scale` and never double-scale values `<= 1.0`.
- **Passive Zero-Token ToS Detection:** Nodes never run `agy -p ok` or direct CloudCode probes. Instead, `run_agy_usage_json()` inspects `returncode`, `stderr`, and `ineligibleTiers` via `detect_cli_tos_error()`.
- **Deadlock-Free Dual-Safe Auto-Switch:** Passive `GET /status` polls never reset `last_ha_control_ts`. Local node failover waits `60s` for an explicit `POST /switch` (or `X-Agy-Auto-Switch-Claim: true`) before pre-switch-probing the chosen candidate and switching.
- **Google Family Grouping:** Manual overrides live in `/data/family_groups.json` (synced across cluster peers by newest `updated_at`). Auto-grouping matches only identical `gemini_weekly_reset` timestamps (`<= 2s`). Orphan `family_*` stamps are cleared automatically, and shared quota/ToS state follows freshest-timestamp reconciliation.
- **Compact Telemetry & Cache Hygiene:** Usage preset labels are normalized to English, `cost_30d_usd` backfills from `usage_30d.cost_usd`, and `top_models`/`top_projects`/`subagent_stats` are trimmed on ingest to keep HA storage caches compact (`< 25 KB`) and avoid recorder attribute-size warnings.
- **Fresh Reset Clearing:** When a non-stale probe reports `None` for cleared reset timestamps (e.g. weekly quota exhausted with no 5h window) or `family_group`, `AccountPoolCache.merge_accounts()` clears obsolete values instead of retaining multi-day-old timestamps.

## Recommended HA Polling Intervals

- `health_scan_interval`: `60`–`600` seconds (local `/health`, zero external API calls).
- `quota_scan_interval`: `900` seconds / 15 min (reads the node's local cache, zero extra Google API calls).
