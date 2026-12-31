export interface HassLike {
  callWS: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
  callApi: <T = unknown>(method: string, path: string, data?: Record<string, unknown>) => Promise<T>;
  callService: (domain: string, service: string, data?: Record<string, unknown>) => Promise<unknown>;
}

export interface AutoSwitchDiagnostics {
  state?: "idle" | "healthy" | "switched" | "cooldown" | "no_candidate" | "disabled" | "error" | "auth_error" | "shared_last_survivor";
  reason?: string | null;
  target?: string | null;
  error?: string | null;
  cooldown_remaining_sec?: number;
  shared_last_survivor?: boolean;
  checked_at?: string | null;
  last_ha_control_age_sec?: number | null;
  last_switch_age_sec?: number | null;
  last_switch_from?: string | null;
  last_switch_to?: string | null;
  last_switch_reason?: string | null;
}

export interface ClusterSummary {
  node_id?: string;
  peer_count?: number;
  configured_count?: number;
  last_sync_ts?: number | null;
  peers?: Array<{
    id: string;
    active_account?: string | null;
    busy?: boolean;
    received_at?: number | null;
  }>;
}

export interface AccountQuota {
  email: string;
  active?: boolean;
  tier?: string;
  plan_tier?: string;
  tier_source?: string | null;
  status?: string;
  rank_tier?: number;
  weekly_started?: boolean;
  gemini_5h_pct?: number | null;
  gemini_weekly_pct?: number | null;
  gemini_weekly_reset?: string | null;
  available_at?: string | null;
  weekly_budget_usd?: number | null;
  five_hour_budget_usd?: number | null;
  quota_pct?: number | null;
  claude_pct?: number | null;
  claude_5h_pct?: number | null;
  claude_weekly_pct?: number | null;
  rate_limited?: boolean;
  tos_healthy?: boolean;
  tos_status?: string;
  tos_source_account?: string | null;
  tos_appeal_url?: string | null;
  tos_reason_detail?: string | null;
  tos_next_recheck_ts?: number | null;
  tos_recheck_count?: number | null;
  family_group?: string | null;
  cooldown_until?: string | null;
  claude_reset?: string | null;
  last_checked?: number | null;
  token_status?: "valid" | "expiring_soon" | "expired_refreshable" | "expired_no_refresh" | "corrupt" | string | null;
  token_expires_at?: string | null;
  has_refresh_token?: boolean | null;
  stale?: boolean;
  quota_source?: string | null;
  used_by_nodes?: string[];
}

export interface OsUpdateItem {
  source: "apt" | "pip" | "npm" | "tool" | string;
  name: string;
  current: string;
  latest: string;
  advisory?: boolean;
}

export interface OsUpdatesInfo {
  entity_id?: string | null;
  pending_count: number;
  actionable_count?: number;
  advisory_count?: number;
  major_count?: number;
  fingerprint?: string;
  installed_version?: string;
  latest_version?: string;
  checked_at?: number;
  os_name?: string;
  sources?: Record<string, number>;
  advisory_sources?: Record<string, number>;
  updates?: OsUpdateItem[];
  advisory_updates?: OsUpdateItem[];
  warnings?: string[];
  changelog_md?: string;
  skipped?: boolean;
  skipped_version?: string | null;
  in_progress?: boolean;
  last_install?: {
    at?: number | null;
    ok?: boolean | null;
    upgraded?: string[];
    services_restarted?: string[];
    error?: string | null;
  };
}

export interface AgyInstance {
  entry_id: string;
  name: string;
  instance_type: string;
  ingress_url?: string | null;
  healthy: boolean;
  busy?: boolean;
  version?: string;
  cluster_enabled?: boolean;
  is_primary_node?: boolean;
  node_priority?: "low" | "normal" | "high" | string;
  active_account?: string;
  active_model_family?: "gemini" | "claude" | string;
  active_model_override?: string | null;
  active_account_quota?: AccountQuota | null;
  quota_exhausted?: boolean;
  plan_tier?: string;
  tier_source?: string | null;
  subscription?: string;
  weekly_budget_usd?: number | null;
  five_hour_budget_usd?: number | null;
  tos_status?: string;
  tos_healthy?: boolean;
  healthy_accounts?: number | null;
  total_accounts?: number | null;
  auto_switch_enabled?: boolean;
  auto_switch_diagnostics?: AutoSwitchDiagnostics | null;
  cluster_summary?: ClusterSummary | null;
  last_task_summary?: string;
  last_diagnosis?: { diag_id?: string; summary?: string; root_cause?: string };
  os_updates?: OsUpdatesInfo | null;
  accounts?: AccountQuota[];
}

export interface FleetSummary {
  nodes_total: number;
  nodes_online: number;
  total_accounts: number;
  healthy_accounts: number;
  exhausted_accounts: number;
  tos_banned_accounts: number;
  expired_tokens: number;
  shared_accounts: Record<string, string[]>;
  auth_error_nodes: string[];
  usage_by_email: Record<string, string[]>;
  next_reset_at?: string | null;
  next_reset_email?: string | null;
}

export interface AgySnapshot {
  instances: AgyInstance[];
  fleet?: FleetSummary;
}

export interface UsageSummary {
  available?: boolean;
  data_source?: string;
  tps?: number | null;
  ttft_ms?: number | null;
  cache_hit_rate_pct?: number | null;
  context_usage_pct?: number | null;
  today_tokens?: number;
  today_cost_usd?: number;
  output_tokens?: number;
  cached_tokens?: number;
  total_conversations?: number;
  total_sessions?: number;
  empty_conversations?: number;
  total_steps?: number;
  total_projects?: number;
  days_active?: number;
  longest_streak_days?: number;
  tool_calls_total?: number;
  errors_total?: number;
  top_models?: Array<{ name?: string; model?: string; turns?: number; totalTokens?: number; output_tokens?: number }>;
  top_projects?: Array<{ name?: string; project?: string; count?: number; totalTokens?: number }>;
  daily_activity?: Array<{ date: string; label: string; value: number }>;
}

export interface QuotaNapStatus {
  enabled?: boolean;
  traffic_light?: "green" | "yellow" | "red" | "poll_err";
  remaining_5h_pct?: number | null;
  remaining_weekly_pct?: number | null;
  session_weekly_burned_pct?: number;
  burn_rate_pct_per_hr?: number;
  last_turn_delta_pct?: number;
  dynamic_red_floor_pct?: number;
  active_model?: string;
  is_carbon_model?: boolean;
  breaker_reason?: string;
  red_grace_remaining?: number;
  poll_errors?: number;
  stale_seconds?: number | null;
  handoff?: Record<string, unknown> | null;
  offline?: boolean;
  error?: string;
}

export type SessionTriageState =
  | "needs_input"
  | "waiting_approval"
  | "blocked_quota"
  | "error"
  | "running"
  | "done"
  | "idle"
  | "archived";

export type SessionSource = "agy" | "swarm" | "paseo" | "hermes";

export interface QuestionOption {
  index: number;
  label: string;
  recommended?: boolean;
}

export interface PendingQuestion {
  question_id?: string;
  kind: "ask_question" | "plan_approval" | "permission" | "free_text";
  prompt: string;
  multi_select?: boolean;
  options: QuestionOption[];
}

export interface SessionStep {
  title: string;
  status: "pending" | "in_progress" | "done" | "skipped" | "failed";
}

export interface FleetSessionItem {
  session_id: string;
  id?: string;
  source: SessionSource;
  node_entry_id: string;
  node_name: string;
  project: string;
  title: string;
  triage_state: SessionTriageState;
  summary_1l: string;
  summary_source: "omniroute_cached" | "local_heuristic";
  summary_hash?: string;
  pending_question?: PendingQuestion | null;
  steps?: SessionStep[];
  parent_session_id?: string | null;
  child_session_ids?: string[];
  swarm_role?: "coordinator" | "worker" | "subagent" | null;
  context_pct?: number | null;
  model?: string;
  mode?: string;
  pinned?: boolean;
  archived?: boolean;
  muted?: boolean;
  updated_at?: string;
}

export interface FleetSessionCounts {
  needs_input: number;
  waiting_approval: number;
  blocked_quota: number;
  error: number;
  running: number;
  done: number;
  idle: number;
  archived: number;
  total: number;
}

export interface FleetSessionsPayload {
  ok: boolean;
  sessions: FleetSessionItem[];
  counts: FleetSessionCounts;
  projects: string[];
  nodes: string[];
}
