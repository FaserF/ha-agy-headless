# Antigravity Headless for Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)

Universal Home Assistant integration (`agy_headless`) for monitoring and controlling **Antigravity Headless** instances — supporting the `FaserF/hassio-addons` **Home Assistant Add-on**, the **Standalone Docker** image (`ghcr.io/faserf/antigravity-headless:latest`), and optional custom HTTP/JSON endpoints.

## Features

- **Add-on Autodiscovery (`hassio`)**: Automatically detects `antigravity-headless` on Home Assistant OS via Supervisor Discovery (`:8091/status`).
- **Standalone Docker & Remote Support**: Monitor and control standalone Docker containers (`ghcr.io/faserf/antigravity-headless`) or remote nodes via HTTP/JSON.
- **Shared Fleet-Wide Account Pool Cache**: All `agy_headless` entries in Home Assistant share one persistent `AccountPoolCache`. If one node already reported fresh quota/ToS data for an account within `quota_scan_interval`, other nodes reuse it with **0 extra API/CLI requests**.
- **ToS-Safe Conservative Polling & Caching**:
  - Local health check: **10 min** default (0 external Google API calls).
  - Quota & ToS probe: **3 hours** default (**60 min** enforced minimum floor).
  - Manual Refresh button/service: **15 min** enforced cooldown.
  - Persistent disk cache + negative caching on HTTP 429 / errors + random jitter.
- **Multi-Account Auto-Switch & Control**:
  - `Auto Switch` (`switch.<node>_auto_switch`, enabled by default when `> 1` account is configured) automatically rotates off exhausted or ToS-banned accounts onto the highest-quota healthy paid/Pro backup (configurable `allow_free_accounts` option, default `false`, plus `free_tier_scan_interval`, default `7d`).
  - `Account` selector (`select.<node>_account`) and `Switch Account` button (`button.<node>_switch_account`) for manual switching.
  - Built-in **Visit** button (`configuration_url`) per device opening Google `AccountChooser` directly for the active account.
  - `Antigravity CLI` update entity (`update.<node>_antigravity_cli`) with official changelog link and one-click CLI update.

## Setup

1. **HA Add-on**: Install `Antigravity Headless` from `FaserF/hassio-addons`. Supervisor autodiscovery configures the integration automatically.
2. **Standalone Docker / Remote Node**:
   - Run `ghcr.io/faserf/antigravity-headless:latest` (exposes `:8091` `/health`, `/status`, `/switch`, `/restart`, `/update-cli`) or `Jarvis Hub` (`/api/agy/status/<node>`).
   - Add an entry in **Settings → Devices & Services → Add Integration → Antigravity Headless** with `instance_type: remote` and your `status_url` (plus optional Bearer `api_token`).

## Entities & Services

- **Sensors**: `Active Account` (attributes: `subscription`, `accounts`, `accounts_count`, `shared_cache_hit`), `Gemini Quota (%)`, `Claude Quota (%)`, `Gemini Reset (5h)`, `Claude Reset (5h)`, `Gemini Weekly Reset`, `Claude Weekly Reset`, `Healthy Accounts` (attribute: `accounts_summary`), `Next Account Ready` (attribute: `next_available_account`), `Active Agents`, `ToS Status`, `Backoff State`, `Last Probe`, `Version`.
- **Binary Sensors**: `Running`, `Reachable`, `ToS Healthy`, `Quota Exhausted`.
- **Controls**: `Auto Switch` (switch), `Account` (select), `Switch Account` (button), `Refresh Status` (button), `Restart Instance` (button), `Antigravity CLI` (update).
- **Services**:
  - `agy_headless.refresh_quota` (`entry_id`, `force`)
  - `agy_headless.restart_instance` (`entry_id`)
  - `agy_headless.handoff_to_paseo` (`entry_id`, `reason`, `target_node`)

## Home Assistant Telegram Automation Examples

All events (`agy_headless_tos_alert`, `agy_headless_quota_exhausted`, `agy_headless_account_switched`, `agy_headless_account_reactivated`, `agy_headless_handoff_triggered`) include `node_name`, `subscription`, `gemini_rem`, `gemini_reset`, `healthy_accounts`, `total_accounts`, `next_available_account`, `next_account_ready`, and `remote_control_url`.

<details>
<summary>1. ToS / Verification Alert → Telegram</summary>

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
      message: |
        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}
        👤 Account: {{ trigger.event.data.email | default(trigger.event.data.active_account, true) | default("unknown") }}
        💳 Plan: {{ trigger.event.data.subscription | default("unknown", true) }}
        ❗ Reason: {{ trigger.event.data.reason | default("tos_violation", true) }}
        {% if trigger.event.data.validation_url %}🔗 Verify: {{ trigger.event.data.validation_url }}{% endif %}
```

</details>

<details>
<summary>2. Quota Exhausted & Next Ready / Paseo Handoff → Telegram</summary>

```yaml
alias: "Antigravity: Quota Exhausted & Paseo Handoff"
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
      title: "🔄 Antigravity Quota / Fallback"
      message: |
        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}
        👤 Account: {{ trigger.event.data.active_account | default("unknown", true) }}
        📊 Pool: {{ trigger.event.data.healthy_accounts | default("?") }}/{{ trigger.event.data.total_accounts | default("?") }} healthy
        {% if trigger.event.data.next_available_account %}⏳ Next Ready: {{ trigger.event.data.next_available_account }} ({{ trigger.event.data.next_account_ready | as_timestamp | timestamp_custom('%d.%m %H:%M', true) if trigger.event.data.next_account_ready else 'unknown' }}){% endif %}
        🤖 Fallback: {{ trigger.event.data.target_node | default("omniroute", true) }}
```

</details>

<details>
<summary>3. Account Switched / Reactivated → Telegram</summary>

```yaml
alias: "Antigravity: Account Switched or Reactivated"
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
      title: "✅ Antigravity Account Switched"
      message: |
        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default("pool") }}
        🔁 Switch: {{ trigger.event.data.from_email | default("-") }} → {{ trigger.event.data.to_email | default(trigger.event.data.email) }}
        💳 Plan: {{ trigger.event.data.subscription | default("unknown", true) }}
        📊 Gemini: {{ trigger.event.data.gemini_rem | default("?") }}% | Pool: {{ trigger.event.data.healthy_accounts | default("?") }}/{{ trigger.event.data.total_accounts | default("?") }}
        {% if trigger.event.data.gemini_reset %}⏳ Reset: {{ trigger.event.data.gemini_reset | as_timestamp | timestamp_custom('%d.%m %H:%M', true) }}{% endif %}
        📝 Reason: {{ trigger.event.data.reason | default("ok", true) }}
        {% if trigger.event.data.remote_control_url %}🔗 Open: {{ trigger.event.data.remote_control_url }}{% endif %}
```

</details>

<details>
<summary>4. Telegram Bot Commands (/agy_status, /agy_switch, /agy_refresh) & Inline Buttons</summary>

```yaml
alias: "Antigravity: Telegram Commands"
mode: queued
trigger:
  - platform: event
    event_type: telegram_command
    event_data:
      command: /agy_switch_node1
  - platform: event
    event_type: telegram_command
    event_data:
      command: /agy_switch
  - platform: event
    event_type: telegram_command
    event_data:
      command: /agy_refresh
  - platform: event
    event_type: telegram_command
    event_data:
      command: /agy_status
action:
  - choose:
      - conditions:
          - condition: template
            value_template: "{{ trigger.event.data.command == '/agy_refresh' }}"
        sequence:
          - service: agy_headless.refresh_quota
            data:
              force: true
      - conditions:
          - condition: template
            value_template: "{{ trigger.event.data.command == '/agy_status' }}"
        sequence:
          - service: telegram_bot.send_message
            data:
              chat_id: !secret telegram_chat_id
              message: |
                📊 Antigravity Fleet Status
                • Node 1: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)
              data:
                inline_keyboard:
                  - "Switch Node 1:/agy_switch_node1, Refresh:/agy_refresh"
      - conditions:
          - condition: template
            value_template: "{{ trigger.event.data.command in ['/agy_switch_node1', '/agy_switch'] }}"
        sequence:
          - variables:
              hint: "{{ (trigger.event.data.args | default([], true) | first | default('') | lower) }}"
              matched: "{{ state_attr('select.antigravity_headless_account', 'options') | default([], true) | select('search', hint) | list | first | default('') if hint else '' }}"
          - if:
              - condition: template
                value_template: "{{ matched | length > 0 }}"
            then:
              - service: select.select_option
                target:
                  entity_id: select.antigravity_headless_account
                data:
                  option: "{{ matched }}"
            else:
              - service: button.press
                target:
                  entity_id: button.antigravity_headless_switch_account
```

</details>
