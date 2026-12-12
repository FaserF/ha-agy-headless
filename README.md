# Antigravity Headless for Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)

Universal Home Assistant integration (`agy_headless`) for monitoring and controlling **Antigravity Headless** (`yottabit42/antigravity_headless`) instances — including automatic discovery of the `FaserF/hassio-addons` `antigravity-headless` add-on and any remote Docker/headless nodes.

## Features

- **Add-on Autodiscovery (`hassio`)**: Automatically detects `antigravity-headless` on Home Assistant OS via Supervisor API.
- **Universal Remote Support**: Monitor any remote headless instance via HTTP/JSON status endpoint (e.g., Oracle VM, Dell Worker, Jarvis Hub).
- **ToS-Safe Conservative Polling & Caching**:
  - Local health check: **10 min** default (0 external Google API calls).
  - Quota & ToS probe: **3 hours** default (**60 min** enforced minimum floor).
  - Manual Refresh button: **15 min** enforced cooldown.
  - Persistent disk cache + negative caching on HTTP 429 / errors + random jitter.
  - Never invokes `agy` CLI in a poll loop.
- **Full Config & Options Flow**: Configure instance type, endpoints, tokens, all scan intervals, cooldowns, jitter, and fallback provider directly in the UI.

## Entities

- **Sensors**: `Active Account`, `Gemini Quota (%)`, `Claude Quota (%)`, `Gemini Reset`, `Claude Reset`, `ToS Status`, `Backoff State`, `Last Probe`, `Version`.
- **Binary Sensors**: `Running`, `Reachable`, `ToS Healthy`, `Quota Exhausted`.
- **Buttons**: `Refresh Status` (cooldown-protected), `Restart Instance`.
