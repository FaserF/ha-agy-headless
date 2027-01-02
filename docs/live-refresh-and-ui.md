# Live Refresh, WebSocket API & Busy UI

All control tabs (**Overview**, **Cluster**, and **Accounts**) stay synchronized in real time via WebSocket push and expose explicit refresh, probe, priority, and ToS re-check actions with centralized progress feedback.

See also: [Quota & Auto-Switch Overview](quota-and-autoswitch.md) · [Smart Switching & Node Priorities](smart-switching-and-priorities.md) · [ToS Lifecycle & Recovery](tos-lifecycle-and-recovery.md) · [Auto-Resume & Smart `/compact`](auto-resume-and-compact.md).

## Panel Controls

| Control | Tab(s) | Behavior |
| :--- | :--- | :--- |
| **Refresh** | Overview, Cluster | Fast cached refresh (`force=false`) reading the node's local state without triggering external quota probes. |
| **Force Quota** | Overview, Cluster, Accounts | Awaited live probe (`force=true`) updating quotas and account statuses immediately across the panel. |
| **Refresh All** | Overview, Cluster | Refreshes every configured node in parallel (`agy_headless/refresh_all`), reporting per-node progress and results. |
| **Check ToS / Unban** | Accounts | Runs an immediate ToS re-check (`manual_unban: false`) or manual unban (`manual_unban: true`) via `agy_headless/recheck_tos`. |
| **Low / Normal / High** | Cluster | Updates `node_priority` live (`agy_headless/set_node_priority`) without restarting the integration. |

## WebSocket API Reference

| Command Type | Parameters | Purpose |
| :--- | :--- | :--- |
| `agy_headless/subscribe_state` | — | Subscribes the panel to live state pushes whenever node health, quota, accounts, or switches change. |
| `agy_headless/refresh_node` | `entry_id`, `force` (optional `bool`) | Refreshes a single node (cached when `force: false`, live quota probe when `force: true`). |
| `agy_headless/refresh_all` | `force` (optional `bool`) | Refreshes all active nodes and returns aggregated status. |
| `agy_headless/set_node_priority` | `entry_id`, `priority` (`"low"` \| `"normal"` \| `"high"`) | Changes a node's priority tier live and persists it to the config entry options. |
| `agy_headless/recheck_tos` | `account` (required), `entry_id` (optional), `manual_unban` (optional `bool`, default `false`) | Triggers an immediate ToS status re-check (or manual unban) for a banned account. |

## New Home Assistant Service

- **`agy_headless.recheck_tos`** — Triggers an immediate ToS ban re-check from automations or Developer Tools (`account` required; optional `entry_id` and `manual_unban: true|false`).

## Centralized Busy & Progress UX (`@faserf/ha-ui`)

Long-running operations (live quota probes, account switches with auto-resume, ToS re-checks, and cluster refreshes) use the shared `busy-progress.ts` primitives from `FaserF/repo-template/frontend-template/ha-ui/busy-progress.ts`:

- **Step-progress banners:** Show the active stage label while an action is running (e.g., probing quota → switching credential → resuming sessions).
- **Elapsed timer:** Counts seconds live so users can immediately distinguish active progress from a stalled request.
- **Inline button spinners:** Disable and animate only the triggered button while keeping navigation responsive.
- **Auto-dismiss toasts:** Confirm completion or surface structured error details without requiring manual modal dismissal.
