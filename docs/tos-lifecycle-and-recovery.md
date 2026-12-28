# ToS Lifecycle, Appeal Links & Auto-Recovery

Antigravity Headless detects Google Terms of Service (`tos_violation`) bans passively without burning tokens, notifies you with a direct appeal/verification link, re-checks banned accounts on a gentle exponential schedule, and restores accounts automatically across cluster peers and Google Family siblings once cleared.

See also: [Quota & Auto-Switch Overview](quota-and-autoswitch.md) · [Smart Switching & Node Priorities](smart-switching-and-priorities.md) · [Live Refresh & UI](live-refresh-and-ui.md).

## Passive Detection & Appeal URL Capture

Detection runs through three zero-token paths:

1. **Live Log Watcher (`tos_log_watcher.py`):** Polls `cli-*.log` every 5s for `reason=tos_violation` and `HTTP 403 ... violation of Terms of Service`.
2. **CLI Probe Inspection (`detect_cli_tos_error`):** Inspects `agy usage --json` `returncode`, `stderr`, and `ineligibleTiers` without sending `agy -p ok`.
3. **Bounded CloudCode 403 Capture:** Captures up to 4 KB of error detail to extract structured appeal/verification URLs into `tos_appeal_url` (falling back to the Google AccountChooser URL when no specific link is returned).

Confirmed bans are persisted in `/data/tos_bans.json`, union-merged across cluster peers, and cannot be silently overwritten by a stale `agy usage --json` response returning `100%`.

## Exponential Auto Re-Check (`6h → 12h → 24h`)

When `tos_recheck_enabled: true` (default), banned accounts are re-checked automatically using bounded exponential backoff so Google is never hammered:

1. First automatic re-check after **6 hours**.
2. Second re-check after **12 hours**.
3. Subsequent re-checks every **24 hours**.

### Manual Re-Check

Trigger an immediate re-check at any time:

- **Panel UI:** Click **Check ToS** in the **Accounts** tab.
- **WebSocket API:** Send `agy_headless/recheck_tos`.
- **Home Assistant Service:** Call `agy_headless.recheck_tos`.
- **Add-on REST API:** `POST /api/accounts/tos/recheck` (supports `manual_unban` when you have manually confirmed recovery in the browser).

## Unban Clearing & Family Sibling Cascade

When a re-check confirms an account is usable again:

- `tos_status: "unbanned"` is written and reconciled in `AccountPoolCache.merge_accounts()`, explicitly clearing obsolete `tos_appeal_url`, ban flags, and reason details.
- **Google Family Sibling Cascade:** If the ban originated from a shared Google Family group (`tos_source_account`), clearing the source account cascades cleanly to linked family siblings sharing the same group.
- **Repair Issues Cleared:** Associated Home Assistant repair issues covering ToS ban statuses are resolved automatically.

## Events & Payload Reference

| Event Type | Trigger | Key Payload Fields |
| :--- | :--- | :--- |
| `agy_headless_tos_alert` | Active account transitions unhealthy (`coordinator.py`) or `last_auth_issue` reports a ToS/verification issue (`coordinator_health.py`) | `node_name`, `account` / `active_account`, `status` / `tos_status`, `tos_reason_detail`, `appeal_url` |
| `agy_headless_account_reactivated` | Previously banned account returns healthy or `last_auth_issue.status == "unbanned"` | `node_name`, `account` / `active_account`, `status` / `tos_status`, `appeal_url` |

## Telegram Notification Automation Examples

```yaml
automation:
  - alias: "AGY ToS Ban Alert (Telegram)"
    triggers:
      - trigger: event
        event_type: agy_headless_tos_alert
    actions:
      - action: telegram_bot.send_message
        data:
          title: "AGY ToS Alert"
          message: >-
            Account {{ trigger.event.data.account | default(trigger.event.data.active_account) }}
            on {{ trigger.event.data.node_name | default('node') }}
            reported {{ trigger.event.data.status | default(trigger.event.data.tos_status | default('tos_violation')) }}.
            Appeal / Verify: {{ trigger.event.data.appeal_url | default(trigger.event.data.tos_appeal_url | default('')) }}

  - alias: "AGY Account Reactivated (Telegram)"
    triggers:
      - trigger: event
        event_type: agy_headless_account_reactivated
    actions:
      - action: telegram_bot.send_message
        data:
          title: "AGY Account Available Again"
          message: >-
            Account {{ trigger.event.data.account | default(trigger.event.data.active_account) }}
            is active again on {{ trigger.event.data.node_name | default('node') }}
            and returned to the switching pool.
```
