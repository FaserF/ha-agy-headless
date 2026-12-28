# Quota, Auto-Switch, Family Grouping & ToS Detection

<!-- companion:start -->
> **Companion Home Assistant App (Add-on):** [`antigravity-headless`](https://faserf.github.io/hassio-addons/store/antigravity-headless/) in `FaserF/hassio-addons` ([Docs](https://faserf.github.io/hassio-addons/docs/addons/antigravity-headless/) · [YAML Configurator](https://faserf.github.io/hassio-addons/demo/?addon=antigravity-headless) · [Issues](https://github.com/FaserF/hassio-addons/issues?q=antigravity-headless)). Auto-installed into `/homeassistant/custom_components` when `auto_install_integration: true`.
<!-- companion:end -->

## Feature Guides

- **[Smart Switching & Node Priorities](smart-switching-and-priorities.md)** — `node_priority: high | normal`, started-7d-first ranking, 5h tie-break, soft-avoid Ultra, Google Family anti-collision, TTL claim leases, and dead-token exclusion.
- **[ToS Lifecycle & Recovery](tos-lifecycle-and-recovery.md)** — passive ToS detection, `tos_appeal_url` capture, `6h → 12h → 24h` auto re-check, manual `Check ToS`, unban cascade, and Telegram notification YAML.
- **[Auto-Resume & Smart `/compact`](auto-resume-and-compact.md)** — verified `cwd`-aware auto-resume, bounded retry, `agy_headless_resume_failed` event, and threshold-gated smart `/compact`.
- **[Live Refresh, WebSocket API & Busy UI](live-refresh-and-ui.md)** — `Refresh`, `Force Quota`, `Refresh All`, `subscribe_state`, service reference, and `@faserf/ha-ui` progress UX.

## Design Principles

- **Strict Percentage Scale in HA:** `client_quota.py` normalizes all quota values (`gemini_rem`, `gemini_weekly_rem`, `claude_rem`, `claude_weekly_rem`) to `0.0..100.0` (`quota_scale: "percent"`). `coordinator_switch.py`, `cache.py`, and `coordinator.py` respect `quota_scale` and never double-scale values `<= 1.0`.
- **Weekly Exhaustion Parity:** Accounts with `gemini_weekly_rem <= 5.0%` are treated as exhausted for both local and HA-coordinated switching, matching the conservative idle low-quota threshold.
- **Conservative Anti-Churn Thresholds:**
  - `5.0%` remaining quota threshold for idle low-quota auto-switching.
  - `900s` (15 min) global switch cooldown per node.
  - `1800s` (30 min) recent-account exclusion window to prevent ping-ponging.
- **Started-7d-First & Priority-Aware Ranking:** Accounts with an active 7-day window (soonest reset first) are consumed before unstarted pools, with 5h reset tie-breaks and per-node priority rules (`high` vs `normal`). See [Smart Switching & Node Priorities](smart-switching-and-priorities.md).
- **Passive Zero-Token ToS Detection & Live Log Watcher:** Nodes never run `agy -p ok`. Instead, `run_agy_usage_json()` inspects `returncode`, `stderr`, and `ineligibleTiers`, and `tos_log_watcher.py` polls `cli-*.log` every 5s for `reason=tos_violation` and `HTTP 403 ... violation of Terms of Service`. Confirmed bans persist in `/data/tos_bans.json`, union-merge across cluster peers, and schedule exponential `6h → 12h → 24h` re-checks. See [ToS Lifecycle & Recovery](tos-lifecycle-and-recovery.md).
- **Single-Emit Guaranteed `agy_headless_account_switched`:** Every verified switch — including the first switch on a node, `A → B → A` cycles, and manual panel switches — emits exactly one normalized `agy_headless_account_switched` bus event containing `switch_score_reason`, `fleet_accounts`, `resumed_session_ids`, `failed_session_ids`, and `compacted_session_ids`.
- **OmniRoute Custom Model Bridge (`quotaInfo` Patch):** `free-antigravity-proxy.mjs` (and SSoT `FaserF/repo-template/shared/model_bridge/patch_free_antigravity.mjs`) idempotently injects `quotaInfo: { remainingFraction: 1.0 }` into custom models served by `/v1internal:fetchAvailableModels` so Antigravity CLI 1.6.4+ and the Mobile App never show `Out of quota`.
- **Deadlock-Free Dual-Safe Auto-Switch:** Passive `GET /status` polls never reset `last_ha_control_ts`. Local node failover waits `60s` for an explicit `POST /switch` (or `X-Agy-Auto-Switch-Claim: true`) before pre-switch-probing the chosen candidate and switching.
- **Google Family Grouping:** Manual overrides live in `/data/family_groups.json` (synced across cluster peers by newest `updated_at`). Auto-grouping matches only identical `gemini_weekly_reset` timestamps (`<= 2s`). Orphan `family_*` stamps are cleared automatically, and shared quota/ToS state follows freshest-timestamp reconciliation.
- **Compact Telemetry & Cache Hygiene:** Usage preset labels are normalized to English, `cost_30d_usd` backfills from `usage_30d.cost_usd`, and `top_models`/`top_projects`/`subagent_stats` are trimmed on ingest to keep HA storage caches compact (`< 25 KB`) and avoid recorder attribute-size warnings.
- **Fresh Reset Clearing:** When a non-stale probe reports `None` for cleared reset timestamps (e.g. weekly quota exhausted with no 5h window), `family_group`, or `tos_status: "unbanned"`, `AccountPoolCache.merge_accounts()` clears obsolete values instead of retaining stale stamps.

## Recommended HA Polling Intervals

- `health_scan_interval`: `60`–`600` seconds (local `/health` & log-watcher poll, zero external API calls).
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
            - "Resume:/agy_rec_resume_{{ trigger.event.data.session_id }}"
            - "Switch Account:/agy_rec_switch_{{ trigger.event.data.session_id }}"
            - "Cancel:/agy_rec_cancel_{{ trigger.event.data.session_id }}"
```
