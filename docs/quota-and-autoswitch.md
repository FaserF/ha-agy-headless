# Quota, Auto-Switch, Family Grouping & ToS Detection

## Design Principles

- **Strict Percentage Scale in HA:** `client_quota.py` normalizes all quota values (`gemini_rem`, `gemini_weekly_rem`, `claude_rem`, `claude_weekly_rem`) to `0.0..100.0` (`quota_scale: "percent"`). `coordinator_switch.py`, `cache.py`, and `coordinator.py` respect `quota_scale` and never double-scale values `<= 1.0`.
- **Passive Zero-Token ToS Detection & Live Log Watcher:** Nodes never run `agy -p ok` or direct CloudCode probes. Instead, `run_agy_usage_json()` inspects `returncode`, `stderr`, and `ineligibleTiers`, and `tos_log_watcher.py` polls `cli-*.log` every 5s for `reason=tos_violation` and `HTTP 403 ... violation of Terms of Service`. Confirmed bans persist in `/data/tos_bans.json`, union-merge across cluster peers, and can never be overwritten by `agy usage --json` returning `100%`.
- **OmniRoute Custom Model Bridge (`quotaInfo` Patch):** `free-antigravity-proxy.mjs` (and SSoT `FaserF/repo-template/shared/model_bridge/patch_free_antigravity.mjs`) idempotently injects `quotaInfo: { remainingFraction: 1.0 }` into custom models served by `/v1internal:fetchAvailableModels` so Antigravity CLI 1.6.4+ and the Mobile App never show `Out of quota`.
- **Deadlock-Free Dual-Safe Auto-Switch:** Passive `GET /status` polls never reset `last_ha_control_ts`. Local node failover waits `60s` for an explicit `POST /switch` (or `X-Agy-Auto-Switch-Claim: true`) before pre-switch-probing the chosen candidate and switching.
- **Google Family Grouping:** Manual overrides live in `/data/family_groups.json` (synced across cluster peers by newest `updated_at`). Auto-grouping matches only identical `gemini_weekly_reset` timestamps (`<= 2s`). Orphan `family_*` stamps are cleared automatically, and shared quota/ToS state follows freshest-timestamp reconciliation.
- **Compact Telemetry & Cache Hygiene:** Usage preset labels are normalized to English, `cost_30d_usd` backfills from `usage_30d.cost_usd`, and `top_models`/`top_projects`/`subagent_stats` are trimmed on ingest to keep HA storage caches compact (`< 25 KB`) and avoid recorder attribute-size warnings.
- **Fresh Reset Clearing:** When a non-stale probe reports `None` for cleared reset timestamps (e.g. weekly quota exhausted with no 5h window) or `family_group`, `AccountPoolCache.merge_accounts()` clears obsolete values instead of retaining multi-day-old timestamps.

## Recommended HA Polling Intervals

- `health_scan_interval`: `60`–`600` seconds (local `/health`, zero external API calls).
- `quota_scan_interval`: `900` seconds / 15 min (reads the node's local cache, zero extra Google API calls).

## Autonomous Recovery & Telegram Escalation

Nodes monitor ACP/WebUI sessions, `tmux` sessions, and Scrum tasks every 60s via `recovery_engine.py`:
- **Silent auto-resume:** `429`/quota (with pre-switch-probed account switch), `5xx`/timeout/disconnect, and stalled turns (`> 15 min` without transcript output) retry automatically with backoff (`30s`, `120s`, `300s`, max 3 retries).
- **Immediate escalation:** Auth/ToS errors, destructive prompts, or exhausted retries emit `agy_headless_recovery_escalation` once per `incident_id`.
- **Manual action service:** Call `agy_headless.recovery_action` with `action: resume | switch | cancel` (wired cleanly to Telegram inline buttons).

```yaml
automation:
  - alias: "AGY Recovery Escalation (Telegram)"
    triggers:
      - trigger: event
        event_type: agy_headless_recovery_escalation
    actions:
      - action: telegram_bot.send_message
        data:
          message: >-
            AGY escalation on {{ trigger.event.data.node }}
            ({{ trigger.event.data.category }}, retries={{ trigger.event.data.retries }}):
            {{ trigger.event.data.summary }}
          inline_keyboard:
            - "Fortsetzen:/agy_rec_resume_{{ trigger.event.data.session_id }}"
            - "Account wechseln:/agy_rec_switch_{{ trigger.event.data.session_id }}"
            - "Abbrechen:/agy_rec_cancel_{{ trigger.event.data.session_id }}"
```
