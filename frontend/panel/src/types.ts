export interface HassLike {
  callWS: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
  callApi: <T = unknown>(method: string, path: string, data?: Record<string, unknown>) => Promise<T>;
  callService: (domain: string, service: string, data?: Record<string, unknown>) => Promise<unknown>;
}

export interface AccountQuota {
  email: string;
  active?: boolean;
  tier?: string;
  plan_tier?: string;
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
  family_group?: string | null;
  cooldown_until?: string | null;
  last_checked?: number | null;
}

export interface AgyInstance {
  entry_id: string;
  name: string;
  instance_type: string;
  ingress_url?: string | null;
  healthy: boolean;
  version?: string;
  active_account?: string;
  active_account_quota?: AccountQuota | null;
  quota_exhausted?: boolean;
  plan_tier?: string;
  subscription?: string;
  weekly_budget_usd?: number | null;
  five_hour_budget_usd?: number | null;
  tos_status?: string;
  healthy_accounts?: number | null;
  total_accounts?: number | null;
  last_task_summary?: string;
  last_diagnosis?: { diag_id?: string; summary?: string; root_cause?: string };
  accounts?: AccountQuota[];
}

export interface AgySnapshot {
  instances: AgyInstance[];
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
