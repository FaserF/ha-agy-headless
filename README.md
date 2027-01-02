<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://opengraph.githubassets.com/1/FaserF/ha-agy-headless" alt="Antigravity Headless Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# Antigravity Headless

<!-- ha-marketplace:exclude-start -->
[![CI](https://img.shields.io/github/actions/workflow/status/FaserF/ha-agy-headless/ci.yml?label=CI&style=flat-square)](https://github.com/FaserF/ha-agy-headless/actions/workflows/ci.yml)
[![Downloads](https://img.shields.io/github/downloads/FaserF/ha-agy-headless/latest/agy_headless.zip?label=Downloads&style=flat-square)](https://github.com/FaserF/ha-agy-headless/releases)
[![GitHub Release](https://img.shields.io/github/v/release/FaserF/ha-agy-headless?style=flat-square)](https://github.com/FaserF/ha-agy-headless/releases)
[![License](https://img.shields.io/github/license/FaserF/ha-agy-headless?style=flat-square)](LICENSE)
[![Home Assistant Marketplace](https://img.shields.io/badge/HA-Marketplace-blue?style=flat-square)](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-agy-headless&category=integration)
[![Add to Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=agy_headless)
[![Documentation](https://img.shields.io/badge/docs-Documentation-blue?style=flat-square)](https://faserf.github.io/ha-agy-headless/)
<!-- ha-marketplace:exclude-end -->

Universal Home Assistant integration for Antigravity Headless add-on and remote instances

## 🧭 Quick Links

[📖 Docs](https://faserf.github.io/ha-agy-headless/) · [🚀 Quickstart](#-quickstart) · [📦 Installation](#-installation) · [🐛 Issues](https://github.com/FaserF/ha-agy-headless/issues) · [🏠 All HA Projects](https://faserf.github.io/hassio-addons/store/) · [🤝 Contributing](#-contributing) · [❤️ Support](#-support-this-project) · [📄 License](#-license)
<!-- readme:header-end -->

<!-- readme:docs-start -->
## 📖 Website, Live Demo & Documentation

> Explore the documentation at **[https://faserf.github.io/ha-agy-headless/](https://faserf.github.io/ha-agy-headless/)** — configuration guides, usage examples, and troubleshooting.

[🛡️ Security](https://faserf.github.io/ha-agy-headless/security/) · [📄 Android17 Avf](https://faserf.github.io/ha-agy-headless/android17-avf/) · [📄 Auto-Resume & Compact](https://faserf.github.io/ha-agy-headless/auto-resume-and-compact/) · [📄 Live Refresh & UI](https://faserf.github.io/ha-agy-headless/live-refresh-and-ui/) · [📄 MCP](https://faserf.github.io/ha-agy-headless/mcp/) · [📄 Quota & Autoswitch](https://faserf.github.io/ha-agy-headless/quota-and-autoswitch/) · [📄 Smart Switching & Priorities](https://faserf.github.io/ha-agy-headless/smart-switching-and-priorities/) · [📄 ToS Lifecycle & Recovery](https://faserf.github.io/ha-agy-headless/tos-lifecycle-and-recovery/)
<!-- readme:docs-end -->

<!-- readme:auto-start -->

## 🏗️ Overview

Universal Home Assistant integration for Antigravity Headless add-on and remote instances

- **Home Assistant Domain:** `agy_headless` (`local_polling`)

## 📋 Prerequisites

- Home Assistant `2026.12.0+`
- HACS / Home Assistant Marketplace (recommended) or manual copy

## 🚀 Quickstart

1. Install via **Home Assistant Marketplace** or copy `custom_components/agy_headless` into your HA `/config/custom_components/`.
2. Restart Home Assistant.
3. Go to **Settings → Devices & Services → Add Integration** and select **Antigravity Headless**.

## ⚙️ Configuration

| Key | Scope | Type | Description |
| :--- | :--- | :--- | :--- |
| `name` | `config:user, config:zeroconf_confirm` | `string/auto` | Instance Name |
| `instance_type` | `config:user, config:reconfigure` | `string/auto` | Instance Type (addon or remote) |
| `addon_slug` | `config:user, config:reconfigure` | `string/auto` | Supervisor Add-on Slug |
| `status_url` | `config:user, config:reconfigure, options:settings` | `string/auto` | Remote Status URL (optional for add-on) |
| `api_token` | `config:user, config:reauth_confirm, config:reconfigure, options:settings` | `string/auto` | Bearer API Token (optional) |
| `enable_quota_probe` | `config:user, options:settings` | `string/auto` | Enable Quota & ToS Monitoring |
| `health_scan_interval` | `config:user, options:settings` | `string/auto` | Local Health Scan Interval (seconds, min 30) |
| `quota_scan_interval` | `config:user, options:settings` | `string/auto` | Local Status & Quota Scan Interval (seconds, min 30) |
| `refresh_cooldown` | `config:user, options:settings` | `string/auto` | Manual Refresh Cooldown (seconds, min 15) |
| `negative_cache_seconds` | `config:user, options:settings` | `string/auto` | Negative Error Backoff Cache (seconds) |
| `jitter_seconds` | `config:user, options:settings` | `string/auto` | Random Polling Jitter (seconds) |
| `fallback_provider` | `config:user, options:settings` | `string/auto` | Fallback Provider Name |
| `allow_free_accounts` | `config:user, options:settings` | `string/auto` | Allow Free-Tier Accounts for Auto-Switch |
| `free_tier_scan_interval` | `config:user, options:settings` | `string/auto` | Free-Tier Re-Check Interval (seconds, default 7d) |
| `mcp_enabled` | `config:user, options:settings` | `string/auto` | Enable Fleet MCP Server (/api/agy_headless/mcp) |
| `mcp_api_token` | `config:user, options:settings` | `string/auto` | MCP API Token (auto-generated if empty when enabled) |
| `mcp_read_only` | `config:user, options:settings` | `string/auto` | MCP Read-Only Mode |
| `supervisor_enabled` | `config:user, options:settings` | `string/auto` | Enable Central Fleet Supervisor |
| `supervisor_interval_seconds` | `config:user, options:settings` | `string/auto` | Supervisor Interval (seconds, 30-1800) |
| `auto_reply_enabled` | `config:user, options:settings` | `string/auto` | Enable Idle Question Auto-Reply (via OmniRoute) |
| `hermes_managed_auto_reply` | `config:user, options:settings` | `string/auto` | Delegate Auto-Reply & Approvals to Hermes |
| `idle_auto_reply_minutes` | `config:user, options:settings` | `string/auto` | Idle Threshold Before Auto-Reply (minutes) |
| `omniroute_model` | `config:user, options:settings` | `string/auto` | OmniRoute Model for Auto-Reply |
| `auto_compact_enabled` | `config:user, options:settings` | `string/auto` | Enable Automatic Session Compaction |
| `compact_threshold_pct` | `config:user, options:settings` | `string/auto` | Context Compaction Threshold (%) |
| `auto_heal_errors` | `config:user, options:settings` | `string/auto` | Enable Transient Error Self-Healing |
| `max_auto_retries` | `config:user, options:settings` | `string/auto` | Max Auto-Retries Per Session/Hour |
| `excluded_accounts` | `config:user, options:settings` | `string/auto` | Excluded Accounts (comma-separated emails) |
| `preferred_domains` | `config:user, options:settings` | `string/auto` | Preferred Domain Tags (comma-separated) |
| `on_demand_enabled` | `config:user, options:settings` | `string/auto` | On-Demand Add-on Mode |
| `idle_stop_enabled` | `config:user, options:settings` | `string/auto` | Idle Auto-Stop |
| `idle_stop_minutes` | `config:user, options:settings` | `string/auto` | Idle Stop Minutes |
| `startup_grace_minutes` | `config:user, options:settings` | `string/auto` | Startup Grace Minutes |
| `start_timeout_seconds` | `config:user, options:settings` | `string/auto` | Start Ready Timeout (Seconds) |
| `auto_wake_on_dispatch` | `config:user, options:settings` | `string/auto` | Auto-Wake Add-on on Dispatch/Chat |
| `keep_awake` | `config:user, options:settings` | `string/auto` | Keep Add-on Awake |
| `oauth_json` | `config:reauth_confirm` | `string/auto` | OAuth Token JSON (optional) |
| `privacy_accepted` | `config:privacy` | `string/auto` | I understand and accept this data processing |
| `sentinel_issues_opt_in` | `config:privacy` | `string/auto` | Optional: Share redacted error & diagnostic reports via HA Sentinel |
| `sentinel_analytics_opt_in` | `config:privacy` | `string/auto` | Optional: Share anonymous usage counters via HA Sentinel |

## 🔌 Services & Endpoints

**Home Assistant Services:** `agy_headless.add_scrum_subtask`, `agy_headless.agy_auth_rotate`, `agy_headless.analyze_camera`, `agy_headless.check_quota_reset`, `agy_headless.checkpoint_context`, `agy_headless.clean_auth_storage`, `agy_headless.cleanup_ha_chats`, `agy_headless.cleanup_sessions`, `agy_headless.compact_session`, `agy_headless.create_scrum_task`, `agy_headless.dispatch_thread`, `agy_headless.execute_ai_task`, `agy_headless.export_accounts`, `agy_headless.generate_home_briefing`, `agy_headless.generate_image`, `agy_headless.handoff_to_paseo`, `agy_headless.list_permissions`, `agy_headless.new_ha_chat`, `agy_headless.recovery_action`, `agy_headless.refresh_quota`, `agy_headless.respond_permission`, `agy_headless.restart_instance`, `agy_headless.resume_task`, `agy_headless.rotate_account`, `agy_headless.route_task`, `agy_headless.run_supervisor_tick`, `agy_headless.schedule_routine`, `agy_headless.set_account_alias`, `agy_headless.stop_node`, `agy_headless.suggest_automations`, `agy_headless.sync_providers`, `agy_headless.wake_node`

## 🔌 Integrations & Protocols

| Integration | Protocol | Description |
| :--- | :--- | :--- |
| **Home Assistant Supervisor / Core** | `native` | Standardized `faserf-ha-templates` / `faserf-addon-sdk` lifecycle & repairs |

## 🛠️ Troubleshooting

- `cannot_connect`: Failed to connect to the Antigravity Headless instance.
- `invalid_auth`: Invalid authentication token.
- `invalid_oauth_json`: Invalid OAuth JSON. Make sure it is valid JSON containing 'id_token_email'.
- `invalid_url`: Invalid URL format.
- `no_results`: No matching results found. Please adjust your search.
- `privacy_required`: Please confirm the data processing notice to continue.
- `timeout`: Connection timed out. Please try again.
- `unknown`: Unexpected error occurred.

<!-- readme:auto-end -->

<!-- readme:install-start -->
<!-- ha-marketplace:exclude-start -->
## 📦 Installation

### Home Assistant Marketplace (fka HACS) (Recommended)

1. Open **Home Assistant Marketplace** (or **HACS**) in Home Assistant.
2. Search for **ha-agy-headless** (or add `https://github.com/FaserF/ha-agy-headless` as a custom repository).
3. Download the integration and restart Home Assistant.
4. Add the integration via **Settings → Devices & Services → Add Integration** (`agy_headless`).

> 💡 **Browse all FaserF Home Assistant integrations & add-ons:** [https://faserf.github.io/hassio-addons/store/](https://faserf.github.io/hassio-addons/store/)

<!-- ha-marketplace:exclude-end -->
<!-- readme:install-end -->

<!-- readme:ecosystem-start -->
## 🌐 FaserF Ecosystem

This integration works together with these FaserF Home Assistant companions (browse all in the **[Unified HA Store](https://faserf.github.io/hassio-addons/store/)**):

| Companion | Type | Links |
| :--- | :--- | :--- |
| **Antigravity Headless** — Antigravity Headless CLI app | HA App (Add-on) | [Store Page](https://faserf.github.io/hassio-addons/store/antigravity-headless/) · [YAML Configurator](https://faserf.github.io/hassio-addons/demo/?addon=antigravity-headless) · [Open in HA](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_antigravity-headless) |

[Store Listing](https://faserf.github.io/hassio-addons/store/ha-agy-headless/) · [Browse All HA Apps & Integrations](https://faserf.github.io/hassio-addons/store/) · [Optional: HA Sentinel Docs](https://faserf.github.io/ha-sentinel/)
<!-- readme:ecosystem-end -->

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
## 🤝 Contributing

Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/FaserF/ha-agy-headless/issues).

## 📄 License

Distributed under the [MIT License](LICENSE).
<!-- readme:footer-end -->
