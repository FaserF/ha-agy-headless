export interface HassLike {
  callWS: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
}

export interface ScrumSubtask {
  subtask_id: string;
  prompt: string;
  status: string;
}

export interface ScrumComment {
  comment_id: string;
  task_id: string;
  author: string;
  visibility: "internal" | "external";
  kind: string;
  body: string;
  github_comment_id?: string;
  synced_at?: number | null;
  created_at?: number;
}

export interface ScrumTask {
  task_id: string;
  issue_key?: string;
  internal_only?: boolean;
  fixed_version?: string;
  release_channel?: string;
  labels?: string[];
  title: string;
  repo_path: string;
  repo_full_name?: string;
  target_node?: string;
  source?: string;
  skill_preset?: string;
  autonomy_mode?: string;
  executor?: string;
  resolved_executor?: string;
  paseo_provider?: string;
  paseo_mode?: string;
  paseo_session_id?: string;
  sandbox_status?: string;
  sandbox_url?: string;
  escalated_from_paseo?: number | boolean;
  branch_name?: string;
  pr_url?: string;
  pr_number?: number | null;
  issue_url?: string;
  issue_number?: number | null;
  github_project_item_id?: string;
  progress_summary?: string;
  prompt: string;
  priority: string;
  status: string;
  model: string;
  thinking_level: string;
  error_summary?: string;
  subtasks?: ScrumSubtask[];
  comments?: ScrumComment[];
  comment_count?: number;
}

export interface RepoItem {
  name: string;
  path: string;
  branch: string;
  dirty?: boolean;
  repo_full_name?: string;
}

export interface GitHubSyncStatus {
  enabled?: boolean;
  configured?: boolean;
  has_token?: boolean;
  scope_ok?: boolean | null;
  project_number?: number;
  project_title?: string;
  project_url?: string;
  last_error?: string;
  synced_count?: number;
}

export interface FleetLinks {
  cevlon_board_url?: string | null;
  ha_sentinel_url?: string | null;
}
