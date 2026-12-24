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
## 📖 Website, Live Demo & Documentation

> Explore the website & interactive documentation at **[https://faserf.github.io/ha-agy-headless/](https://faserf.github.io/ha-agy-headless/)** — featuring full-text search, dark/light mode, configuration guides, and FAQ.

[🛡️ Security](https://faserf.github.io/ha-agy-headless/security/) · [📄 Android17 Avf](https://faserf.github.io/ha-agy-headless/android17-avf/) · [📄 Mcp](https://faserf.github.io/ha-agy-headless/mcp/) · [📄 Quota & Auto-Switch](https://faserf.github.io/ha-agy-headless/quota-and-autoswitch/)
<!-- readme:docs-end -->

<!-- readme:auto-start -->

## 🏗️ Architecture Overview

Universal Home Assistant integration for Antigravity Headless add-on and remote instances (`v0.2.0`)

- **Type:** `ha-integration`
- **Repository:** `https://github.com/FaserF/ha-agy-headless`
- **HA Domain:** `agy_headless` (`local_polling`)

## 📋 Prerequisites

- Home Assistant `2024.12.0+`
- HACS / Home Assistant Marketplace (recommended) or manual copy

## 🚀 Quickstart

1. Install via **Home Assistant Marketplace (fka HACS)** or copy `custom_components/agy_headless` into your HA `/config/custom_components/`.
2. Restart Home Assistant.
3. Go to **Settings → Devices & Services → Add Integration** and select **Antigravity Headless**.

## ⚙️ Configuration

| Key | Scope | Type | Description |
| :--- | :--- | :--- | :--- |
| `name` | `config:user` | `string/auto` | Instance Name |
| `instance_type` | `config:user` | `string/auto` | Instance Type (addon or remote) |
| `addon_slug` | `config:user` | `string/auto` | Supervisor Add-on Slug |
| `status_url` | `config:user, options:settings` | `string/auto` | Remote Status URL (optional for add-on) |
| `api_token` | `config:user, config:reauth_confirm, options:settings` | `string/auto` | Bearer API Token (optional) |
| `enable_quota_probe` | `config:user, options:settings` | `string/auto` | Enable Quota & ToS Monitoring |
| `health_scan_interval` | `config:user, options:settings` | `string/auto` | Local Health Scan Interval (seconds, min 30) |
| `quota_scan_interval` | `config:user, options:settings` | `string/auto` | Local Status & Quota Scan Interval (seconds, min 30) |
| `refresh_cooldown` | `config:user, options:settings` | `string/auto` | Manual Refresh Cooldown (seconds, min 15) |
| `negative_cache_seconds` | `config:user, options:settings` | `string/auto` | Negative Error Backoff Cache (seconds) |
| `jitter_seconds` | `config:user, options:settings` | `string/auto` | Random Polling Jitter (seconds) |
| `fallback_provider` | `config:user, options:settings` | `string/auto` | Fallback Provider Name |
| `allow_free_accounts` | `config:user, options:settings` | `string/auto` | Allow Free-Tier Accounts for Auto-Switch |
| `free_tier_scan_interval` | `config:user, options:settings` | `string/auto` | Free-Tier Re-Check Interval (seconds, default 7d) |
| `cluster_enabled` | `config:zeroconf_confirm, options` | `boolean` | Include node in cluster token sync & rebalance (`false` by default for auto-discovered LAN/Android nodes) |
| `oauth_json` | `config:reauth_confirm` | `string/auto` | OAuth Token JSON (optional) |
| `privacy_accepted` | `config:privacy` | `string/auto` | I understand and accept this data processing |
| `sentinel_issues_opt_in` | `config:privacy` | `string/auto` | Optional: Share redacted error & diagnostic reports via HA Sentinel |
| `sentinel_analytics_opt_in` | `config:privacy` | `string/auto` | Optional: Share anonymous usage counters via HA Sentinel |
| `auto_sync_integrations` | `options:integrations` | `option` | Auto-Sync Companion Configs on Startup |
| `mcphub_enabled` | `options:integrations` | `option` | Enable ha-mcphub Sync |
| `mcphub_url` | `options:integrations` | `option` | MCPHub API URL |
| `REDACTED_SECRET_19787` | `options:integrations` | `option` | MCPHub API Key |
| `paseo_enabled` | `options:integrations` | `option` | Enable Paseo Add-on Sync |
| `paseo_url` | `options:integrations` | `option` | Paseo API URL |
| `paseo_api_key` | `options:integrations` | `option` | Paseo API Key |
| `login_oauth_json` | `options:accounts` | `option` | Sign In via OAuth Token JSON (optional) |
| `logout_account` | `options:accounts` | `option` | Log Out Google Account |

## 🎛️ Fleet Admin Control Center & Auto-Discovery (`v0.2.0`)

- **Admin Tab**: Centralized sidebar tab to select any node, rename `AGY_REMOTE_NAME` (synced to HA config entry title), force live quota checks, switch accounts, toggle `cluster_enabled` and **Primary Cluster Server** (`is_primary_node`: highest priority for the sole ready account & highest-value tier `Ultra > Pro > Pro Trial > Plus > Free`), edit AGY CLI `settings.json`, manage plugins/skills, and add/toggle/remove MCP servers.
- **Zeroconf / mDNS Auto-Discovery**: Automatically discovers `_agy-headless._tcp.local.` nodes (e.g., Android 17+ AVF devices) on the local LAN and connects them with **Cluster Participation disabled by default**.
- **Remote Headless Update Entity**: `AgyHeadlessUpdateEntity` supports `INSTALL | PROGRESS | RELEASE_NOTES` for triggering remote OTA/bundle updates on non-addon nodes alongside `AgyCliUpdateEntity`.
- **Opt-In Fleet MCP Server (`/api/agy_headless/mcp`)**: Enable `mcp_enabled` in **Configure → Polling, Intervals & Endpoints** to expose unified multi-node status, quota/ready ETAs, account switching, cluster sync, smart routing (`agy_fleet_route_task`), chat control (`agy_fleet_chat`), and supervision (`agy_fleet_supervise`) via stateless Streamable HTTP MCP. See [`docs/mcp.md`](docs/mcp.md).
- **A2A Endpoint (`/api/agy_headless/a2a`)**: Public secret-free discovery at `GET /api/agy_headless/.well-known/agent-card.json` and authenticated JSON-RPC 2.0 orchestration at `POST /api/agy_headless/a2a` (`agents/discover`, `agents/status`, `tasks/send`, `tasks/get`, `a2a_orchestrate`).
- **Central Fleet Supervisor**: Singleton coordinator monitoring all `agy_headless` and `paseo` nodes for quota failover (respecting `excluded_accounts`, `quota_scale`, freshest-wins family reconciliation, and deadlock-free local node fallback), context auto-compaction, OmniRoute auto-replies for non-destructive idle questions (firing `agy_headless_approval_required` on destructive prompts), and bounded transient error self-healing (`agy_headless.run_supervisor_tick`). See [`docs/quota-and-autoswitch.md`](docs/quota-and-autoswitch.md).
- **Hardware- & Quota-Aware Smart Router**: `agy_headless.route_task` ranks live `agy_headless` and `paseo` nodes by health, quota, RAM/CPU/disk/battery/thermal telemetry, and `preferred_domains`, with optional `auto_wake`, `auto_compact`, and `dry_run`.
- **Companion `agy-fleet` Plugin**: Pairs directly with the `/api/agy_headless/mcp` and `/api/agy_headless/a2a` endpoints for IDE/CLI fleet orchestration.

## 🔌 Services & Endpoints

**Home Assistant Services:** `agy_headless.add_scrum_subtask`, `agy_headless.analyze_camera`, `agy_headless.checkpoint_context`, `agy_headless.cleanup_ha_chats`, `agy_headless.cleanup_sessions`, `agy_headless.compact_session`, `agy_headless.create_scrum_task`, `agy_headless.dispatch_thread`, `agy_headless.execute_ai_task`, `agy_headless.generate_home_briefing`, `agy_headless.generate_image`, `agy_headless.handoff_to_paseo`, `agy_headless.new_ha_chat`, `agy_headless.recovery_action`, `agy_headless.refresh_quota`, `agy_headless.restart_instance`, `agy_headless.resume_task`, `agy_headless.rotate_account`, `agy_headless.route_task`, `agy_headless.run_supervisor_tick`, `agy_headless.schedule_routine`, `agy_headless.stop_node`, `agy_headless.suggest_automations`, `agy_headless.wake_node`

## 🔗 Automatic FaserF Ecosystem Connectors

| Connector | Protocol | Integration |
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
