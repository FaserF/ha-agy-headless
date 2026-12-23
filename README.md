<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=03a9f4&height=200&section=header&text=Antigravity%20Headless&fontSize=44&fontColor=ffffff&fontAlignY=40&desc=Universal%20Home%20Assistant%20integration%20for%20Antigravity%20Headless%20add-on%20and%20remote%20instances&descAlignY=68&descSize=18" alt="Antigravity Headless Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# Antigravity Headless

<!-- ha-marketplace:exclude-start -->
[![CI](https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml/badge.svg)](https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml)
[![Downloads (Current release)](https://img.shields.io/github/downloads/FaserF/ha-agy-headless/latest/agy_headless.zip?label=Downloads%20(Current%20release)&style=flat-square)](https://github.com/FaserF/ha-agy-headless/releases)
[![GitHub Release](https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square)](https://github.com/FaserF/ha-agy-headless/releases)
[![License](https://img.shields.io/github/license/FaserF/ha-agy-headless.svg?style=flat-square)](LICENSE)
[![Home Assistant Marketplace (fka HACS)](https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-agy-headless&category=integration)
[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=agy_headless)
[![Documentation](https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square)](https://faserf.github.io/ha-agy-headless/)
<!-- ha-marketplace:exclude-end -->

Universal Home Assistant integration for Antigravity Headless add-on and remote instances

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://faserf.github.io/ha-agy-headless/) | [✨ Features](#-features) | [📦 Installation](#-installation) | [🐛 Issues](https://github.com/FaserF/ha-agy-headless/issues) |
| [🏠 All HA Projects](https://fabiseitz.de/ha) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:docs-start -->
## 📖 Documentation & Guides

> Browse the interactive documentation UI at **[https://faserf.github.io/ha-agy-headless/](https://faserf.github.io/ha-agy-headless/)** — featuring full-text search, dark/light mode, configuration guides, and FAQ.

[🛡️ Security](https://faserf.github.io/ha-agy-headless/security/) · [📄 Android17 Avf](https://faserf.github.io/ha-agy-headless/android17-avf/)
<!-- readme:docs-end -->

<!-- readme:custom-start -->
> Monitor, manage, and automate headless **Google Antigravity CLI (`agy`)** instances directly inside Home Assistant — supporting the **Home Assistant App (Add-on)**, **Standalone Docker**, and **Remote Nodes**.
>
> **Works seamlessly with the [Antigravity Headless Home Assistant App](https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless) OR the [Standalone Docker Image (`antigravity-headless`)](https://github.com/FaserF/hassio-addons/pkgs/container/antigravity-headless).**

---

| Component                | Version                                                                                                                                                                                                                                                                                                           | Status     |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |
| **App (Stable)**         | [![App Version](https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2FFaserF%2Fhassio-addons%2Fmaster%2Fantigravity-headless%2Fconfig.yaml&query=%24.version&label=App&style=flat-square&color=blue)](https://github.com/FaserF/hassio-addons/tree/master/antigravity-headless) | engine     |
| **Integration (Stable)** | [![Integration Stable](https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square&label=Stable)](https://github.com/FaserF/ha-agy-headless/releases)                                                                                                                                      | interface  |
| **Integration (Beta)**   | [![Integration Beta](https://img.shields.io/github/v/release/FaserF/ha-agy-headless?include_prereleases&style=flat-square&label=Beta&color=orange)](https://github.com/FaserF/ha-agy-headless/releases)                                                                                                          | testing    |
| **Activity**             | [![Last Commit](https://img.shields.io/github/last-commit/FaserF/ha-agy-headless?style=flat-square&label=Last%20Update)](https://github.com/FaserF/ha-agy-headless/commits/main)                                                                                                                                |            |

---

> [!CAUTION]
> **Terms of Service & Rate-Limit Notice**
>
> This integration is designed with strict ToS-safe defaults: local-only health checks, 100% local SQLite/transcript telemetry via [`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin), 3-hour quota polling (60 min enforced floor), 24-hour GitHub API caching with ETag/rate-limit backoff, and instant local log-based quota exhaustion detection.
>
> Avoid aggressive manual polling or automated multi-account rotation that violates Google's **[Terms of Service](https://policies.google.com/terms)**. Use at your own risk.

---

<!-- ha-marketplace:exclude-start -->
## 📥 Installation

### Home Assistant Marketplace (fka HACS) (Recommended)

1. Click the button above or add `https://github.com/FaserF/ha-agy-headless` (Category: **Integration**) as a custom repository in HACS.
2. Install **Antigravity Headless** and restart Home Assistant.
3. For the Home Assistant App, Supervisor autodiscovery configures **Antigravity Home Assistant App** automatically.

### Manual Installation

1. Download `agy_headless.zip` from [GitHub Releases](https://github.com/FaserF/ha-agy-headless/releases).
2. Extract into `config/custom_components/agy_headless/`.
3. Restart Home Assistant.

---
<!-- ha-marketplace:exclude-end -->

## 🌟 Features

- **🔍 Zero-Config App Discovery**: Automatically discovers the **Antigravity Home Assistant App** via Supervisor without using deprecated `SUPERVISOR_TOKEN` calls.
- **🐳 Standalone Docker & Remote Nodes**: Monitor and control Docker containers (`:8091` + `:7681` Web Terminal) or remote HTTP/JSON endpoints.
- **📱 Native Android 17+ (AVF Debian) Nodes**: Zero-Docker bare-metal installer (`agy-headless-android.sh`), socket-activated Web UI/`ttyd` (0 MB idle), ADB-compatible onboarding (`adb-onboard.sh`), NAT-free Reverse-WS (`/api/agy_headless/ws/node`), `sleeping_idle` standby, `agy-ctl join/backup/wake`, and `agy_headless.wake_node` — see [docs/android17-avf.md](docs/android17-avf.md).
- **📊 `blx10/AGY-Context-Plugin` Telemetry**: When installed in the container, exposes **Context Usage (%)**, **Prompt Cache Hit Rate (%)**, **Efficiency Score**, **Quota Burn-Rate ETA**, and **Estimated Cost (Today / 30d USD)** — 100% locally from SQLite and transcripts with zero extra LLM or API calls.
- **⚡ Instant Local Quota Exhaustion Detection**: Detects `429` / `RESOURCE_EXHAUSTED` from local transcripts and `tmux` logs immediately without waiting for the 3-hour quota probe or spamming `agy` CLI/APIs.
- **🔐 Hybrid Google Account Management**: Guided Web Terminal sign-in banner (`agy` wizard), OAuth JSON import, 1-click logout, account selector (`select`), and fleet-wide `AccountPoolCache` sharing.
- **🔄 Transparent CLI Updates**: Tracks `Antigravity CLI` updates with official [Antigravity CLI Changelog](https://antigravity.google/docs/changelog/?tab=cli) links, 24h-cached GitHub release notes, and clear notice when managed by the Home Assistant App.

---

## 🔐 Google Sign-In & Account Management

### Home Assistant App (Preferred)

1. Open **Settings → Devices & Services → Antigravity Home Assistant App → Configure → Manage Google Accounts**.
2. Open the **Antigravity** Web Terminal in your Home Assistant sidebar (Ingress). If no account is signed in yet, the terminal automatically shows a sign-in banner — press **Enter** to walk through `agy`'s interactive Google login.
3. Alternatively, paste an existing `antigravity-oauth-token` JSON directly in the integration options or log out accounts with 1 click.

### Standalone Docker

1. Open the container Web Terminal on `:7681` (or run `docker exec -it antigravity-remote agy-attach`) to walk through `agy`'s interactive login.
2. Add the node in Home Assistant via **Settings → Devices & Services → Add Integration → Antigravity Headless** (`instance_type: remote`, `status_url: http://<host>:8091/status`).

---

## 📊 Entities, Services & Events

### Sensors & Binary Sensors

| Entity | Unit / Class | Description |
| :--- | :--- | :--- |
| `Active Account` | — | Active Google email (`subscription`, `accounts`, `accounts_count`, `shared_cache_hit`) |
| `Gemini Quota` / `Claude Quota` | `%` | Remaining 5h quota pool |
| `Gemini Reset (5h)` / `Claude Reset (5h)` | Timestamp | Next 5h quota reset time |
| `Healthy Accounts` | Count | Healthy accounts in shared pool (`accounts_summary`) |
| `Next Account Ready` | Timestamp | Earliest reset among exhausted accounts |
| `Active Agents` | Count | Running `agy` agent processes (`running`, `reachable`, `remote_control_active`) |
| `Backoff State` / `Last Probe` | — / Timestamp | Current backoff state & last quota probe timestamp |
| `Context Usage` *(Plugin)* | `%` | Active context window usage (`tokens_used`, `context_limit`, `active_conversations`) |
| `Prompt Cache Hit Rate` *(Plugin)* | `%` | Session prompt cache efficiency |
| `Efficiency Score` *(Plugin)* | `0–100` | Context efficiency score |
| `Quota Burn-Rate ETA` *(Plugin)* | — | Estimated time until quota depletion |
| `Estimated Cost (Today)` *(Plugin)* | `USD` | API-equivalent daily cost (`cost_30d_usd`, `cost_session_quota_pct`, `accounts_usage`) |
| `ToS Healthy` / `Quota Exhausted` | Binary | Instant ToS health & quota exhaustion problem state |
| `Unfinished Tasks` | Binary | Interrupted/unfinished conversation detected locally (`count`, `conversation_id`, `age_minutes`, `reason`) |

### Controls & Update

| Entity | Type | Description |
| :--- | :--- | :--- |
| `Account` | `select` | Switch active Google account manually |
| `Switch Account` | `button` | Cycle/switch to next healthy Google account |
| `Auto Switch` | `switch` | Toggle automatic failover on exhaustion/ToS alert |
| `Auto Resume` | `switch` | Toggle 24/7 local watchdog & auto-resume on account switch |
| `Resume Interrupted Task` | `button` | Manually resume the latest interrupted conversation |
| `Refresh Status` | `button` | Cooldown-guarded health & quota refresh |
| `Restart Instance` | `button` | Restart the HA App or remote `agy --remote-control` session |
| `Antigravity CLI` | `update` | CLI version tracking, 24h-cached release notes & manual update |

### Services

- `agy_headless.refresh_quota` (`entry_id`, `force`)
- `agy_headless.restart_instance` (`entry_id`)
- `agy_headless.handoff_to_paseo` (`entry_id`, `reason`, `target_node`)
- `agy_headless.resume_task` (`entry_id`, `conversation_id`, `prompt`)

---

## 🤖 Home Assistant Telegram Automation Examples

All events (`agy_headless_tos_alert`, `agy_headless_quota_exhausted`, `agy_headless_account_switched`, `agy_headless_account_reactivated`, `agy_headless_handoff_triggered`) include `node_name`, `subscription`, `gemini_rem`, `gemini_reset`, `healthy_accounts`, `total_accounts`, `next_available_account`, `next_account_ready`, and `remote_control_url`.

<details>
<summary>1. ToS / Verification Alert → Telegram</summary>

```yaml
alias: "Antigravity: ToS & Verification Alert"
mode: single
max_exceeded: silent
trigger:
  - platform: event
    event_type: agy_headless_tos_alert
condition:
  - condition: template
    value_template: >
      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() > 900 }}
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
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
mode: single
max_exceeded: silent
trigger:
  - platform: event
    event_type:
      - agy_headless_quota_exhausted
      - agy_headless_handoff_triggered
condition:
  - condition: template
    value_template: >
      {{ (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() > 900 }}
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "🔄 Antigravity Quota / Fallback"
      message: |
        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default(trigger.event.data.entry_id) }}
        👤 Account: {{ trigger.event.data.active_account | default("unknown", true) }}
        📊 Pool: {{ trigger.event.data.healthy_accounts | default("?") }}/{{ trigger.event.data.total_accounts | default("?") }} healthy
        {% set nr = trigger.event.data.next_account_ready %}
        {% set nr_ts = (nr | float(0)) if (nr is number) else as_timestamp(nr, 0) %}
        {% if trigger.event.data.next_available_account %}⏳ Next Ready: {{ trigger.event.data.next_available_account }} ({{ nr_ts | timestamp_custom('%d.%m %H:%M', true) if nr_ts > 0 else 'unknown' }}){% endif %}
        🤖 Fallback: {{ trigger.event.data.target_node | default("omniroute", true) }}
```

</details>

<details>
<summary>3. Account Switched / Reactivated → Telegram</summary>

```yaml
alias: "Antigravity: Account Switched or Reactivated"
mode: single
max_exceeded: silent
trigger:
  - platform: event
    event_type:
      - agy_headless_account_switched
      - agy_headless_account_reactivated
condition:
  - condition: template
    value_template: >
      {% set frm = (trigger.event.data.from_email | default('', true)) | trim | lower %}
      {% set to_em = (trigger.event.data.to_email | default(trigger.event.data.email, true) | default('', true)) | trim | lower %}
      {{ to_em != '' and frm != to_em }}
  - condition: template
    value_template: >
      {% set is_manual = (trigger.event.data.reason | default('', true)) in ['manual_button', 'manual_select'] %}
      {{ is_manual or (now() - (state_attr(this.entity_id, 'last_triggered') | default(as_datetime(0), true))).total_seconds() > 300 }}
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "✅ Antigravity Account Switched"
      message: |
        {% set gr = trigger.event.data.gemini_rem | float(-1) %}
        {% set gp = (gr * 100 if 0 <= gr <= 1 else gr) | round(0) | int if gr >= 0 else '?' %}
        {% set rst = trigger.event.data.gemini_reset %}
        {% set rst_ts = (rst | float(0)) if (rst is number) else as_timestamp(rst, 0) %}
        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.node, true) | default("pool") }}
        🔁 Switch: {{ trigger.event.data.from_email | default("-") }} → {{ trigger.event.data.to_email | default(trigger.event.data.email) }}
        💳 Plan: {{ trigger.event.data.subscription | default("unknown", true) }}
        📊 Gemini: {{ gp }}% | Pool: {{ trigger.event.data.healthy_accounts | default("?") }}/{{ trigger.event.data.total_accounts | default("?") }}
        {% if rst_ts > 0 %}⏳ Reset: {{ rst_ts | timestamp_custom('%d.%m %H:%M', true) }}{% endif %}
        📝 Reason: {{ trigger.event.data.reason | default("ok", true) }}
        {% if trigger.event.data.remote_control_url %}🔗 Open: {{ trigger.event.data.remote_control_url }}{% endif %}
```

</details>

<details>
<summary>4. Telegram Bot Commands & Inline Callbacks (/agy_status, /agy_switch, /agy_refresh)</summary>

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
  - platform: event
    event_type: telegram_command
    event_data:
      command: /agy_resume
  - platform: event
    event_type: telegram_callback
    event_data:
      data: /agy_switch_node1
  - platform: event
    event_type: telegram_callback
    event_data:
      data: /agy_refresh
  - platform: event
    event_type: telegram_callback
    event_data:
      data: /agy_status
  - platform: event
    event_type: telegram_callback
    event_data:
      data: /agy_resume
action:
  - variables:
      cmd: "{{ trigger.event.data.command | default(trigger.event.data.data, true) | default('') }}"
  - if:
      - condition: template
        value_template: "{{ trigger.event.event_type == 'telegram_callback' }}"
    then:
      - service: telegram_bot.answer_callback_query
        data:
          callback_query_id: "{{ trigger.event.data.id }}"
  - choose:
      - conditions:
          - condition: template
            value_template: "{{ cmd == '/agy_refresh' }}"
        sequence:
          - service: agy_headless.refresh_quota
            data:
              force: true
      - conditions:
          - condition: template
            value_template: "{{ cmd == '/agy_status' }}"
        sequence:
          - service: telegram_bot.send_message
            data:
              chat_id: !secret telegram_chat_id
              parse_mode: html
              message: |
                📊 Antigravity Fleet Status
                • Node 1: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)
              inline_keyboard:
                - "Switch Node 1:/agy_switch_node1, Refresh:/agy_refresh"
      - conditions:
          - condition: template
            value_template: "{{ cmd == '/agy_resume' }}"
        sequence:
          - service: agy_headless.resume_task
      - conditions:
          - condition: template
            value_template: "{{ cmd in ['/agy_switch_node1', '/agy_switch'] }}"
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

<details>
<summary>5. Unfinished Task Reminder → Telegram (with Resume & Switch Buttons)</summary>

```yaml
alias: "Antigravity: Unfinished Task Reminder"
mode: queued
trigger:
  - platform: event
    event_type: agy_headless_unfinished_task
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "⏸️ Unfinished Antigravity Task Detected"
      message: |
        🖥️ Node: {{ trigger.event.data.node_name | default("node") }}
        🆔 Task: {{ trigger.event.data.unfinished_task_id }}
        ⏱️ Age: {{ trigger.event.data.unfinished_task_age_minutes | default("?") }} min
        📝 Reason: {{ trigger.event.data.unfinished_task_reason | default("interrupted") }}
      inline_keyboard:
        - "Resume Now:/agy_resume, Switch Account:/agy_switch"
```

</details>

<details>
<summary>6. Auto-Resume Confirmation → Telegram</summary>

```yaml
alias: "Antigravity: Task Auto-Resumed"
mode: queued
trigger:
  - platform: event
    event_type: agy_headless_task_resumed
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "▶️ Antigravity Task Resumed"
      message: |
        🖥️ Node: {{ trigger.event.data.node_name | default(trigger.event.data.entry_id) }}
        🆔 Task: {{ trigger.event.data.last_resumed_task_id | default(trigger.event.data.conversation_id) }}
```

</details>

<details>
<summary>7. Stalled Task Escalation (> 30 min) → Telegram</summary>

```yaml
alias: "Antigravity: Stalled Task Escalation (> 30m)"
mode: single
trigger:
  - platform: state
    entity_id: binary_sensor.antigravity_home_assistant_app_unfinished_tasks
    to: "on"
    for:
      minutes: 30
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "🚨 Antigravity Task Still Unfinished (> 30m)"
      message: |
        🆔 Task: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'conversation_id') }}
        📝 Reason: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'reason') }}
```

</details>

<details>
<summary>8. Daily Cost, Context & Unfinished Tasks Digest → Telegram</summary>

```yaml
alias: "Antigravity: Daily Digest"
trigger:
  - platform: time
    at: "20:00:00"
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "📈 Antigravity Daily Digest"
      message: |
        💰 Today Cost: ${{ states('sensor.antigravity_home_assistant_app_estimated_cost_today') }}
        🧠 Context Usage: {{ states('sensor.antigravity_home_assistant_app_context_usage') }}%
        ⚡ Efficiency Score: {{ states('sensor.antigravity_home_assistant_app_efficiency_score') }}
        ⏸️ Unfinished Tasks: {{ state_attr('binary_sensor.antigravity_home_assistant_app_unfinished_tasks', 'count') | default(0) }}
```

</details>

<details>
<summary>9. First Account Quota Recovered After > 6h Outage → Telegram</summary>

Notifies you on Telegram as soon as the **first** account has Gemini quota again, **only if** all accounts were at 0% Gemini quota for **more than 6 hours** beforehand.

```yaml
alias: "Antigravity: First Account Quota Recovered (> 6h Outage)"
description: "Send a Telegram alert when the first Antigravity account regains Gemini quota after > 6 hours with zero healthy accounts."
mode: single
max_exceeded: silent
trigger:
  - platform: numeric_state
    entity_id: sensor.antigravity_headless_healthy_accounts
    above: 0
condition:
  - condition: template
    value_template: >
      {% set prev = trigger.from_state %}
      {% if prev is none %}
        false
      {% else %}
        {% set was_empty = prev.state | int(-1) == 0 %}
        {% set outage_s = (now() - prev.last_changed).total_seconds() %}
        {{ was_empty and outage_s >= 21600 }}
      {% endif %}
action:
  - service: telegram_bot.send_message
    data:
      chat_id: !secret telegram_chat_id
      parse_mode: html
      title: "🟢 Antigravity Quota Back Online"
      message: |
        {% set outage_h = ((now() - trigger.from_state.last_changed).total_seconds() / 3600) | round(1) %}
        ✅ First account has Gemini quota again after <b>{{ outage_h }} h</b> outage!
        👤 Active: {{ states('sensor.antigravity_headless_active_account') }} ({{ states('sensor.antigravity_headless_gemini_quota') }}%)
        📊 Healthy Pool: {{ states('sensor.antigravity_headless_healthy_accounts') }}
      inline_keyboard:
        - "📊 Status:/agy_status, 🔄 Refresh:/agy_refresh"
```

</details>

---

## 🙏 Credits & Acknowledgments

- **[`blx10/AGY-Context-Plugin`](https://github.com/blx10/AGY-Context-Plugin)** — 100% local SQLite & transcript telemetry engine (context window breakdown, prompt cache hit rate, efficiency score, burn-rate ETA, and API-equivalent cost tracking).
- **[`laijsg1/Hachimi`](https://github.com/laijsg1/Hachimi)** — Architecture inspiration for scoped background task threads, event collapsing, zero-token heartbeat pre-checks, failure diagnostics, and session context checkpoints.
- **[`ahmetdotsh/agy-context`](https://github.com/ahmetdotsh/agy-context)** — Original Antigravity context inspection plugin.
- **[`yottabit42/antigravity_headless`](https://github.com/yottabit42/antigravity_headless)** — Foundational headless Antigravity container concept.
- **[`tsl0922/ttyd`](https://github.com/tsl0922/ttyd)** — Web Terminal powering Home Assistant Ingress and Standalone Docker sign-in.
- **[`morhimi/ha-antigravity-app`](https://github.com/morhimi/ha-antigravity-app)** — Inspiration and reference for ephemeral `/api/generate`, `github_token` validation, orphan summary pruning, and Home Assistant harness optimizations.
- **Google Antigravity (`agy`)** — Official Antigravity CLI.
<!-- readme:custom-end -->

<!-- readme:install-start -->
<!-- ha-marketplace:exclude-start -->
## 📦 Installation

### Home Assistant Marketplace (fka HACS) (Recommended)

1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.
2. Search for **ha-agy-headless** (or add `https://github.com/FaserF/ha-agy-headless` as a custom repository).
3. Download the integration and restart Home Assistant.
4. Add the integration via **Settings → Devices & Services → Add Integration** (`agy_headless`).

> 💡 **Browse all FaserF Home Assistant integrations & add-ons:** [https://fabiseitz.de/ha](https://fabiseitz.de/ha)

<!-- ha-marketplace:exclude-end -->
<!-- readme:install-end -->

<!-- readme:support-start -->
## ❤️ Support This Project

> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;
[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/FaserF)

</div>

More sponsorship options: [https://github.com/sponsors/FaserF](https://github.com/sponsors/FaserF)
<!-- readme:support-end -->

<!-- readme:footer-start -->
## 🤖 Autonomous Agent Commands

Interact with `faserf-hermes-agent[bot]` in issues and pull requests:

- `@faserf-hermes-agent review` — Request an on-demand automated code review.
- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.
- `@faserf-hermes-agent help` — Display supported commands and capabilities.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/FaserF/ha-agy-headless/issues).

## 📄 License

Distributed under the [MIT License](LICENSE).
<!-- readme:footer-end -->
