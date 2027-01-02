# Fleet MCP Server

`ha-agy-headless` exposes an **opt-in** stateless Streamable HTTP MCP server at `/api/agy_headless/mcp` (`faserf-ha-templates`, JSON-RPC 2.0) aggregating all configured Antigravity nodes into a single fleet control plane.

## Configuration (Opt-In)

Open **Settings → Devices & Services → Antigravity Headless → Configure → Polling, Intervals & Endpoints**:

| Option | Default | Description |
| :--- | :--- | :--- |
| `mcp_enabled` | `false` | Enables `/api/agy_headless/mcp` (returns HTTP `404` when disabled). |
| `mcp_api_token` | `""` | Dedicated Bearer / `?token=` secret (auto-generated when enabled if blank). |
| `mcp_read_only` | `false` | Hides and blocks all mutating tools (`switch`, `refresh`, `dispatch`, `restart`, `wake`). |

## Tools

- **Fleet & Health**: `agy_fleet_status`, `agy_fleet_list_agents_and_tasks`, `agy_fleet_wake_node`, `agy_fleet_restart_instance`, `agy_fleet_list_sessions`, `agy_fleet_session_history`
- **Quota & ETAs**: `agy_fleet_quota_summary` (includes `ready_at_iso` & `ready_in_minutes`), `agy_fleet_refresh_quota`
- **Accounts & Cluster**: `agy_fleet_switch_account` (`node` or `"all"`), `agy_fleet_sync_cluster`
- **Agent Orchestration**: `agy_fleet_resume_task`, `agy_fleet_dispatch_thread`, `agy_fleet_handoff_to_paseo`, `agy_fleet_schedule_routine`, `agy_fleet_chat`
- **Scrum Board**: `fleet_scrum_list`, `fleet_scrum_create`, `fleet_scrum_comment`, `fleet_scrum_sync_github`

## MCPHub `$smart` Setup

Configure as `type: "streamable-http"` pointing to `http://<ha-host>:8123/api/agy_headless/mcp?token=<MCP_API_TOKEN>` (or pass `Authorization: Bearer <token>`).
