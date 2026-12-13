# Antigravity Headless for Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)

Universal Home Assistant integration (`agy_headless`) for monitoring and controlling **Antigravity Headless** (`yottabit42/antigravity_headless`) instances — including automatic discovery of the `FaserF/hassio-addons` `antigravity-headless` add-on and remote Docker/headless nodes (Oracle VM, Dell Precision Worker, etc.).

## Features

- **Add-on Autodiscovery (`hassio`)**: Automatically detects `antigravity-headless` on Home Assistant OS via Supervisor API.
- **Universal Remote Support**: Monitor any remote headless instance via HTTP/JSON status endpoint (e.g., Oracle VM, Dell Worker, Jarvis Hub).
- **ToS-Safe Conservative Polling & Caching**:
  - Local health check: **10 min** default (0 external Google API calls).
  - Quota & ToS probe: **3 hours** default (**60 min** enforced minimum floor).
  - Manual Refresh button/service: **15 min** enforced cooldown.
  - Persistent disk cache + negative caching on HTTP 429 / errors + random jitter.
  - Never invokes `agy` CLI in a poll loop.
- **Full Config & Options Flow**: Configure instance type, endpoints, tokens, all scan intervals, cooldowns, jitter, and fallback provider directly in the UI.
- **Home Assistant Events & Services**: All Telegram alerts and emergency Paseo handoffs are driven natively by HA automations instead of server-side Telegram scripts.

## Entities & Services

- **Sensors**: `Active Account`, `Gemini Quota (%)`, `Claude Quota (%)`, `Gemini Reset`, `Claude Reset`, `ToS Status`, `Backoff State`, `Last Probe`, `Version`.
- **Binary Sensors**: `Running`, `Reachable`, `ToS Healthy`, `Quota Exhausted`.
- **Buttons**: `Refresh Status` (cooldown-protected), `Restart Instance`.
- **Services**:
  - `agy_headless.refresh_quota` (`entry_id`, `force`)
  - `agy_headless.restart_instance` (`entry_id`)
  - `agy_headless.handoff_to_paseo` (`entry_id`, `reason`, `target_node`)

## Home Assistant Telegram Automation Examples

All server/container events (`agy_headless_tos_alert`, `agy_headless_quota_exhausted`, `agy_headless_account_switched`, `agy_headless_account_reactivated`, `agy_headless_handoff_triggered`) fire on the HA event bus.

<details>
<summary>1. ToS / Verification Alert -> Telegram</summary>

```yaml
alias: "Antigravity: ToS & Verification Alert"
mode: queued
trigger:
  - platform: event
    event_type: agy_headless_tos_alert
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      title: "⚠️ Antigravity ToS / Verification Alert"
      message: >
        Node: {{ trigger.event.data.node | default(trigger.event.data.entry_id) }}
        Account: {{ trigger.event.data.email | default(trigger.event.data.active_account, true) | default("unknown") }}
        Subscription: {{ trigger.event.data.subscription | default("unknown") }}
        Reason: {{ trigger.event.data.reason | default("tos_violation") }}
        {% if trigger.event.data.validation_url %}Verify: {{ trigger.event.data.validation_url }}{% endif %}
```

</details>

<details>
<summary>2. Quota Exhausted & Next Ready / Paseo Handoff -> Telegram</summary>

```yaml
alias: "Antigravity: Quota Exhausted & Next Ready / Paseo Handoff"
mode: queued
trigger:
  - platform: event
    event_type:
      - agy_headless_quota_exhausted
      - agy_headless_handoff_triggered
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      title: "🔄 Antigravity Quota / Handoff"
      message: >
        Event: {{ trigger.event.event_type }}
        Node: {{ trigger.event.data.node | default(trigger.event.data.entry_id) }}
        Account: {{ trigger.event.data.active_account | default("unknown") }}
        Healthy Pool: {{ trigger.event.data.healthy_accounts | default("?") }}/{{ trigger.event.data.total_accounts | default("?") }}
        Next Ready: {{ trigger.event.data.next_available_account | default("none") }} @ {{ trigger.event.data.next_account_ready | default("unknown") }}
        Target Paseo: {{ trigger.event.data.target_node | default("omniroute") }}
```

</details>

<details>
<summary>3. Account Switched / Reactivated -> Telegram</summary>

```yaml
alias: "Antigravity: Account Switched / Reactivated"
mode: queued
trigger:
  - platform: event
    event_type:
      - agy_headless_account_switched
      - agy_headless_account_reactivated
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      title: "✅ Antigravity Account Update"
      message: >
        Event: {{ trigger.event.event_type }}
        Node: {{ trigger.event.data.node | default(trigger.event.data.entry_id) | default("pool") }}
        From: {{ trigger.event.data.from_email | default("-") }} -> To: {{ trigger.event.data.to_email | default(trigger.event.data.email) }}
        Reason: {{ trigger.event.data.reason | default("ok") }}
```

</details>
