# Native Android 17+ (AVF Debian) Node

Run `agy-headless` **directly and natively** inside Android 17's AVF CrosVM/pKVM Debian MicroVM (`com.android.virtualization.terminal`) with **zero Docker / zero containers**, socket-activated Web UI/`ttyd` (0 MB idle), and outbound Reverse-WebSocket sync to Home Assistant.

- **Compiler & installer SSoT**: [`FaserF/hassio-addons/antigravity-headless/scripts/compile_android_release.py`](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/scripts/compile_android_release.py)
- **Zero-Docker CI guard**: [`check_zero_docker_android.py`](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/scripts/check_zero_docker_android.py)
- **ADB host onboarding helper**: [`android/adb-onboard.sh`](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/android/adb-onboard.sh)
- **Agent skill**: [`skills/android-smartphone/SKILL.md`](https://github.com/FaserF/hassio-addons/blob/master/antigravity-headless/rootfs/opt/ha-agy-harness/skills/android-smartphone/SKILL.md) <!-- eco:keep -->
- **Integration Reverse-WS handler**: [`custom_components/agy_headless/ws_node.py`](../custom_components/agy_headless/ws_node.py)

## Quick Start

### Option A — Autonomous ADB Onboarding (from workstation)

```bash
bash android/adb-onboard.sh \
  --serial <DEVICE_SERIAL> \
  --ha-url "https://your-ha-instance.example" \
  --cluster-token "<AGY_CLUSTER_TOKEN>" \
  --node-id "pixel-node"
```

This checks battery safety (`>= 15%` or charging), pushes `agy-headless-android.sh` + `.sha256`, verifies checksums, runs host phantom-process & Doze tuning, stages `/sdcard/Download/.agy-bootstrap/bootstrap.env` + `run-guest.sh`, and launches `com.android.virtualization.terminal/.new2.ui.MainActivity`.

### Option B — Inside AVF Debian Terminal

```bash
bash /mnt/shared/Download/.agy-bootstrap/run-guest.sh
```

Or directly from a GitHub Release artifact:

```bash
agy-headless-android.sh --ha-url "https://your-ha-instance.example" --cluster-token "<AGY_CLUSTER_TOKEN>" < /dev/null
```

## Cluster & Control Endpoints

| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/agy_headless/health` | `GET` | Bearer | Companion & `protocol_version` check |
| `/api/agy_headless/ws/node` | `WS` | Bearer | Outbound NAT-free Reverse-WS heartbeats & queued task delivery |
| `/api/agy_headless/node/state` | `POST` | Bearer | Node state sync (`online`, `busy`, `sleeping_idle`, `offline`) |
| `/api/agy_headless/backup` | `POST` / `GET` | Bearer | Config (redacted) & workspace manifest backup/restore |

`sleeping_idle` is modeled as a **healthy standby** state (not `unavailable`). Incoming tasks are queued until the node reconnects.

## Node CLIs

- `agy-ctl join --ha-url <URL> --cluster-token <TOKEN> [--node-id <ID>] [--dry-run]` — persist config (`0600`), verify HA `/health`, report `online`, and write `/mnt/shared/Download/.agy-bootstrap/status.json`.
- `agy-ctl check-update [--auto-install] [--dry-run]` — universal non-blocking `agy` CLI update check (also runs automatically at startup across HA Add-on, Docker, and Android unless `check_update_on_start: false`).
- `agy-ctl update [--apply|--dry-run]` & `agy-ctl update-cli` — remote headless bundle OTA update (SHA-256 verification, atomic `current` symlink swap, rollback) and standalone CLI updates.
- `agy-ctl serve-webui` — socket-activatable `:7681` HTTP API (`/health`, `/api/status`, `/api/update-cli`, `/api/update-headless`, `/api/node/rename`, `/api/settings`, `/api/accounts/quotas`) with `_agy-headless._tcp.local.` mDNS advertisement (HA auto-discovers with `cluster_enabled=false` by default).
- `agy-ctl status --json` | `agy-ctl backup [--quick]` | `agy-ctl restore` | `agy-ctl wake hold 30m` | `agy-ctl sleep`.
- `agy-phone --json <status|info|pair|reconnect|app|ui|system|settings|diag>` — host bridge enforced by `AGY_PHONE_CONTROL_MODE` (`disabled` | `read-only` | `standard` | `full`).
- Home Assistant service: `agy_headless.wake_node` (optional `notify.mobile_app_<device>` launches `com.android.virtualization.terminal` via `command_activity`).

## Opt-Out Toggles & Power Saving

| Option / Env Var | Default | Purpose |
| :--- | :--- | :--- |
| `auto_start_on_boot` / `AGY_AUTO_START_ON_BOOT` | `true` | Auto-start services on Debian boot & Terminal launch (`--no-auto-start`) |
| `check_update_on_start` / `AGY_CHECK_UPDATE_ON_START` | `true` | Universal startup `agy` CLI update check (`--no-update-check`) |
| `auto_update_on_start` / `AGY_AUTO_UPDATE_ON_START` | `false` | Automatically install newer `agy` CLI on start |
| `auto_switch_via_cluster` / `AGY_AUTO_SWITCH_VIA_CLUSTER` | `true` | Cluster-coordinated account switching (`account_switch_request`) |
| `sync_accounts_on_start` / `AGY_SYNC_ACCOUNTS_ON_START` | `true` | Pull missing OAuth tokens from authenticated cluster peers |
| `power_save_on_battery` / `AGY_POWER_SAVE_ON_BATTERY` | `true` | Apply runtime `CPUQuota=30%` on battery (restores `100%` on charge) |
| `thermal_throttle_c` / `AGY_THERMAL_THROTTLE_C` | `40` | Throttle `CPUQuota=25%` when device temp reaches threshold |
| `idle_timeout_battery_sec` / `AGY_IDLE_TIMEOUT_BATTERY_SEC` | `300` | Battery idle sleep timeout (`1200s` on AC charging) |
| `critical_battery_pct` / `AGY_CRITICAL_BATTERY_PCT` | `20` | Stop runtime safely when battery drops below threshold |
| `watchdog_timer` (`agy-idle-watchdog.timer`) | `120s` | Watchdog cadence (`AccuracySec=30s`), idle background quota probing disabled |
| `cluster_enabled` / `AGY_CLUSTER_ENABLED` | `false` | Default disabled for auto-discovered LAN/Android nodes (toggle anytime in HA Admin tab) |
