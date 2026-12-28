import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { haUiPrimitiveStyles, haUiTokens, renderStatusPill } from "@faserf/ha-ui";
import type { FleetLinks, GitHubSyncStatus, HassLike, RepoItem, ScrumTask } from "./scrum-types";

@customElement("agy-scrum-tab")
export class AgyScrumTab extends LitElement {
  static styles = [
    haUiTokens,
    haUiPrimitiveStyles,
    css`
      .scrum-wrap { display: grid; gap: 12px; }
      .scrum-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
      .scrum-form { display: grid; gap: 8px; }
      .scrum-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; }
      .scrum-input, .scrum-select, .scrum-textarea {
        width: 100%; box-sizing: border-box; padding: 7px 10px; border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(255,255,255,0.12));
        background: var(--surface-2, rgba(255,255,255,0.05)); color: inherit; font: inherit; font-size: 0.85rem;
      }
      .scrum-board { display: grid; grid-template-columns: repeat(auto-fit, minmax(225px, 1fr)); gap: 10px; }
      .scrum-col { background: var(--surface-2, rgba(255,255,255,0.03)); border-radius: 10px; padding: 10px; display: grid; gap: 8px; align-content: start; }
      .scrum-card { background: var(--card-background-color, rgba(0,0,0,0.2)); border: 1px solid var(--divider-color, rgba(255,255,255,0.1)); border-radius: 8px; padding: 8px; display: grid; gap: 6px; font-size: 0.82rem; }
      .scrum-card-highlight { border-color: var(--primary-color, #60a5fa); box-shadow: 0 0 0 2px rgba(96,165,250,0.35); }
      .scrum-meta { font-size: 0.72rem; opacity: 0.8; display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
      .scrum-badge { padding: 1px 6px; border-radius: 999px; border: 1px solid var(--divider-color, rgba(255,255,255,0.16)); font-size: 0.68rem; }
      .scrum-badge-ext { border-color: var(--success-color, #22c55e); }
      .scrum-badge-int { border-color: var(--warning-color, #f59e0b); }
      .scrum-actions { display: flex; flex-wrap: wrap; gap: 5px; }
      .scrum-comments { border-top: 1px solid var(--divider-color, rgba(255,255,255,0.1)); padding-top: 6px; display: grid; gap: 4px; }
      .scrum-cmt { font-size: 0.72rem; background: var(--surface-2, rgba(255,255,255,0.04)); padding: 4px 6px; border-radius: 6px; white-space: pre-wrap; }
      .sub-row { display: flex; gap: 4px; }
      .agy-scrum-col-title { font-weight: 600; font-size: 0.8rem; opacity: 0.85; }
      .agy-scrum-prompt { white-space: pre-wrap; max-height: 54px; overflow: hidden; opacity: 0.9; }
      a.scrum-link { color: var(--primary-color, #60a5fa); text-decoration: none; }
    `,
  ];

  @property({ attribute: false }) public hass!: HassLike;
  @state() private _tasks: ScrumTask[] = [];
  @state() private _repos: RepoItem[] = [];
  @state() private _settings: Record<string, unknown> = {
    default_model: "hydrogen",
    default_thinking: "medium",
    omnifilter_enabled: true,
    omnifilter_model: "auto/smart",
    auto_dispatch_enabled: true,
    github_projects_enabled: false,
    quotanap_gate_enabled: true,
    paseo_routing_enabled: true,
  };
  @state() private _dbBackend = "sqlite";
  @state() private _omniAvailable = false;
  @state() private _quotanapLight = "green";
  @state() private _paseoAvailable = false;
  @state() private _ghSync: GitHubSyncStatus = {};
  @state() private _fleetLinks: FleetLinks = {};
  @state() private _highlightTask = "";
  @state() private _offline = false;
  @state() private _busy = false;
  @state() private _err = "";
  @state() private _title = "";
  @state() private _repo = "";
  @state() private _prio = "P2";
  @state() private _model = "hydrogen";
  @state() private _thinking = "medium";
  @state() private _executor = "auto";
  @state() private _skillPreset = "";
  @state() private _targetNode = "auto";
  @state() private _autonomyMode = "branch_pr";
  @state() private _prompt = "";
  @state() private _subInputs: Record<string, string> = {};
  @state() private _cmtInputs: Record<string, string> = {};
  @state() private _cmtVis: Record<string, "internal" | "external"> = {};
  @state() private _openComments: Record<string, boolean> = {};

  connectedCallback() {
    super.connectedCallback();
    const params = new URLSearchParams(window.location.search);
    this._highlightTask = (params.get("task") || params.get("session") || "").trim().toUpperCase();
    void this._refresh();
  }

  private async _refresh() {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      const res = await this.hass.callWS<{
        ok?: boolean;
        offline?: boolean;
        tasks?: ScrumTask[];
        repos?: RepoItem[];
        settings?: Record<string, unknown>;
        dbBackend?: { backend?: string };
        omnirouteAvailable?: boolean;
        quotanapLight?: string;
        paseoAvailable?: boolean;
        githubSync?: GitHubSyncStatus;
        fleet_links?: FleetLinks;
      }>({ type: "agy_headless/scrum_state" });
      this._offline = Boolean(res.offline);
      this._tasks = res.tasks || [];
      this._repos = res.repos || [];
      if (res.settings) this._settings = res.settings;
      this._dbBackend = res.dbBackend?.backend || "sqlite";
      this._omniAvailable = Boolean(res.omnirouteAvailable);
      this._quotanapLight = res.quotanapLight || "green";
      this._paseoAvailable = Boolean(res.paseoAvailable);
      this._ghSync = res.githubSync || {};
      this._fleetLinks = res.fleet_links || {};
    } catch (err) {
      this._offline = true;
      this._err = String(err);
    } finally {
      this._busy = false;
    }
  }

  private async _action(method: string, path: string, payload?: Record<string, unknown>) {
    await this.hass.callWS({ type: "agy_headless/scrum_action", method, path, payload });
    await this._refresh();
  }

  private async _prefilterPreview() {
    if (!this._prompt.trim()) return;
    const res = await this.hass.callWS<{ ok?: boolean; optimized?: string; error?: string }>({
      type: "agy_headless/scrum_action",
      method: "POST",
      path: "api/scrum/prefilter",
      payload: {
        prompt: this._prompt,
        mode: "new_chat",
        model: String(this._settings.omnifilter_model || "auto/smart"),
        repo_path: this._repo,
      },
    });
    if (res.ok && res.optimized) {
      this._prompt = res.optimized;
    } else {
      this._err = `OmniFilter error: ${res.error || "unavailable"}`;
    }
  }

  private async _createTask(status: "backlog" | "planned") {
    const raw = this._prompt.trim();
    if (!raw) return;
    let finalPrompt = raw;
    if (this._settings.omnifilter_enabled && this._omniAvailable) {
      const pf = await this.hass.callWS<{ ok?: boolean; optimized?: string }>({
        type: "agy_headless/scrum_action",
        method: "POST",
        path: "api/scrum/prefilter",
        payload: {
          prompt: raw,
          mode: "new_chat",
          model: String(this._settings.omnifilter_model || "auto/smart"),
          repo_path: this._repo,
        },
      });
      if (pf.ok && pf.optimized) finalPrompt = pf.optimized;
    }
    const repoObj = this._repos.find((r) => r.path === this._repo);
    await this._action("POST", "api/scrum/tasks", {
      title: this._title.trim() || raw.slice(0, 60),
      repo_path: this._repo,
      repo_full_name: repoObj?.repo_full_name || "",
      priority: this._prio,
      model: this._model || "hydrogen",
      thinking_level: this._thinking || "medium",
      executor: this._executor,
      skill_preset: this._skillPreset,
      target_node: this._targetNode === "auto" ? "" : this._targetNode,
      autonomy_mode: this._autonomyMode,
      raw_prompt: raw,
      prompt: finalPrompt,
      status,
    });
    this._title = "";
    this._prompt = "";
  }

  private async _addSubtask(taskId: string) {
    const text = (this._subInputs[taskId] || "").trim();
    if (!text) return;
    this._subInputs = { ...this._subInputs, [taskId]: "" };
    await this._action("POST", `api/scrum/tasks/${encodeURIComponent(taskId)}/subtasks`, { prompt: text });
  }

  private async _addComment(taskId: string) {
    const text = (this._cmtInputs[taskId] || "").trim();
    if (!text) return;
    const visibility = this._cmtVis[taskId] || "internal";
    this._cmtInputs = { ...this._cmtInputs, [taskId]: "" };
    await this._action("POST", `api/scrum/tasks/${encodeURIComponent(taskId)}/comments`, {
      body: text,
      visibility,
      kind: visibility === "external" ? "handoff" : "note",
      author: "panel",
    });
  }

  private _renderCard(t: ScrumTask) {
    const comments = t.comments || [];
    const showCmts = Boolean(this._openComments[t.task_id]);
    const vis = this._cmtVis[t.task_id] || "internal";
    const key = t.issue_key || t.task_id;
    const isHl = Boolean(this._highlightTask && (this._highlightTask === (t.issue_key || "").toUpperCase() || this._highlightTask === t.task_id.toUpperCase()));
    const cevlonBase = this._fleetLinks.cevlon_board_url || "";
    const cevlonJump = cevlonBase ? `${cevlonBase.replace(/\/$/, "")}/#/scrum/${encodeURIComponent(key)}` : "";
    return html`
      <div class="scrum-card ${isHl ? "scrum-card-highlight" : ""}">
        <div class="ha-row-between">
          <strong>${t.priority} · ${t.title}</strong>
          <span class="scrum-badge">${t.status}</span>
        </div>
        <div class="scrum-meta">
          <span class="scrum-badge">${key}</span>
          ${t.internal_only ? html`<span class="scrum-badge scrum-badge-int">Internal</span>` : ""}
          ${t.fixed_version || t.release_channel ? html`<span class="scrum-badge scrum-badge-ext">${t.release_channel ? `${t.release_channel}:` : ""}${t.fixed_version || ""}</span>` : ""}
          <span>${t.repo_full_name || (t.repo_path || "default").split("/").pop()}</span>
          <span class="scrum-badge">${t.resolved_executor || t.executor || "auto"}${t.escalated_from_paseo ? " (↑AGY)" : ""}</span>
          ${t.source && t.source !== "manual" ? html`<span class="scrum-badge">${t.source}</span>` : ""}
          ${t.target_node ? html`<span class="scrum-badge">@${t.target_node}</span>` : ""}
          ${t.github_project_item_id ? html`<span class="scrum-badge scrum-badge-ext">GH</span>` : ""}
          ${cevlonJump ? html`<a class="scrum-link" href=${cevlonJump} target="_blank" rel="noreferrer">Open in Cevlon</a>` : ""}
          ${t.issue_url ? html`<a class="scrum-link" href=${t.issue_url} target="_blank" rel="noreferrer">#${t.issue_number || "issue"}</a>` : ""}
          ${t.pr_url ? html`<a class="scrum-link" href=${t.pr_url} target="_blank" rel="noreferrer">PR #${t.pr_number || ""}</a>` : ""}
        </div>
        <div class="agy-scrum-prompt">${t.prompt}</div>
        ${t.progress_summary ? html`<div class="scrum-meta">▸ ${t.progress_summary}</div>` : ""}
        ${t.error_summary ? html`<div class="scrum-meta ha-text-neg">! ${t.error_summary}</div>` : ""}
        ${(t.subtasks || []).map((s) => html`<div class="scrum-meta">↳ ${s.prompt} (${s.status})</div>`)}
        <div class="sub-row">
          <input class="scrum-input" placeholder="Add subtask..." .value=${this._subInputs[t.task_id] || ""} @input=${(e: Event) => (this._subInputs = { ...this._subInputs, [t.task_id]: (e.target as HTMLInputElement).value })} />
          <button class="ha-ui-btn" @click=${() => void this._addSubtask(t.task_id)}>+Sub</button>
        </div>
        <div class="scrum-actions">
          ${t.status === "backlog" ? html`<button class="ha-ui-btn" @click=${() => void this._action("PUT", `api/scrum/tasks/${encodeURIComponent(t.task_id)}`, { status: "planned" })}>Plan</button>` : ""}
          ${t.status !== "running" ? html`<button class="ha-ui-btn" @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(t.task_id)}/dispatch`)}>Run</button>` : ""}
          ${t.status !== "in_review" && t.status !== "done" ? html`<button class="ha-ui-btn" @click=${() => void this._action("PUT", `api/scrum/tasks/${encodeURIComponent(t.task_id)}`, { status: "in_review" })}>Review</button>` : ""}
          ${t.status !== "done" ? html`<button class="ha-ui-btn" @click=${() => void this._action("PUT", `api/scrum/tasks/${encodeURIComponent(t.task_id)}`, { status: "done" })}>Done</button>` : ""}
          <button class="ha-ui-btn" @click=${() => (this._openComments = { ...this._openComments, [t.task_id]: !showCmts })}>Notes (${t.comment_count ?? comments.length})</button>
          <button class="ha-ui-btn" @click=${() => void this._action("DELETE", `api/scrum/tasks/${encodeURIComponent(t.task_id)}`)}>Del</button>
        </div>
        ${showCmts ? html`
          <div class="scrum-comments">
            ${comments.map((c) => html`
              <div class="scrum-cmt">
                <span class="scrum-badge ${c.visibility === "external" ? "scrum-badge-ext" : "scrum-badge-int"}">${c.visibility === "external" ? "EXT" : "INT"}</span>
                <strong> ${c.author}</strong> (${c.kind}): ${c.body}
              </div>
            `)}
            <div class="sub-row">
              <select class="scrum-select" style="width:92px" .value=${vis} @change=${(e: Event) => (this._cmtVis = { ...this._cmtVis, [t.task_id]: (e.target as HTMLSelectElement).value as "internal" | "external" })}>
                <option value="internal">Internal</option>
                <option value="external">External</option>
              </select>
              <input class="scrum-input" placeholder=${vis === "external" ? "External (GitHub-synced)..." : "Internal note (local only)..."} .value=${this._cmtInputs[t.task_id] || ""} @input=${(e: Event) => (this._cmtInputs = { ...this._cmtInputs, [t.task_id]: (e.target as HTMLInputElement).value })} />
              <button class="ha-ui-btn" @click=${() => void this._addComment(t.task_id)}>Post</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  render() {
    const cols: Array<{ key: string; label: string; statuses: string[] }> = [
      { key: "backlog", label: "Backlog", statuses: ["backlog"] },
      { key: "planned", label: "Planned", statuses: ["planned"] },
      { key: "active", label: "In Progress", statuses: ["queued", "running"] },
      { key: "paused", label: "Paused / Blocked", statuses: ["paused_quota", "failed"] },
      { key: "review", label: "In Review", statuses: ["in_review"] },
      { key: "awaiting_release", label: "Awaiting Release", statuses: ["awaiting_release"] },
      { key: "done", label: "Done", statuses: ["done"] },
    ];
    const ghEnabled = Boolean(this._settings.github_projects_enabled);
    const ghTone = ghEnabled ? (this._ghSync.scope_ok === false ? "warn" : "pos") : "neutral";
    const ghLabel = ghEnabled ? (this._ghSync.scope_ok === false ? "GH: Scope Missing" : "GH Projects: ON") : "GH Projects: OFF";
    const qnTone = this._quotanapLight === "red" ? "neg" : this._quotanapLight === "yellow" ? "warn" : "pos";
    return html`
      <div class="scrum-wrap">
        <div class="ha-glass-card scrum-bar">
          <div class="ha-row-wrap agy-fs-sm3">
            ${this._offline ? renderStatusPill("Add-on Scrum Offline", "warn") : renderStatusPill(`DB: ${this._dbBackend.toUpperCase()}`, "pos")}
            ${renderStatusPill(`QuotaNap: ${this._quotanapLight.toUpperCase()}`, qnTone)}
            ${renderStatusPill(`Paseo: ${this._settings.paseo_routing_enabled ? (this._paseoAvailable ? "ON" : "No URL") : "OFF"}`, this._settings.paseo_routing_enabled && this._paseoAvailable ? "pos" : "neutral")}
            ${renderStatusPill(`Omni: ${this._omniAvailable ? (this._settings.omnifilter_enabled ? "ON" : "OFF") : "Off"}`, this._omniAvailable && this._settings.omnifilter_enabled ? "pos" : "neutral")}
            ${renderStatusPill(`24/7: ${this._settings.auto_dispatch_enabled ? "ON" : "OFF"}`, this._settings.auto_dispatch_enabled ? "pos" : "neutral")}
            ${renderStatusPill(ghLabel, ghTone)}
          </div>
          <div class="ha-btn-row">
            ${this._fleetLinks.cevlon_board_url ? html`<a class="ha-ui-btn" href=${`${this._fleetLinks.cevlon_board_url.replace(/\/$/, "")}/#/scrum`} target="_blank" rel="noreferrer">Cevlon Board</a>` : ""}
            ${this._fleetLinks.ha_sentinel_url ? html`<a class="ha-ui-btn" href=${this._fleetLinks.ha_sentinel_url}>HA Sentinel</a>` : ""}
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { github_projects_enabled: !ghEnabled })}>Toggle GH Sync</button>
            <button class="ha-ui-btn" ?disabled=${this._busy || !ghEnabled} @click=${() => void this._action("POST", "api/scrum/github/sync")}>Sync GH</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { paseo_routing_enabled: !this._settings.paseo_routing_enabled })}>Toggle Paseo</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { quotanap_gate_enabled: !this._settings.quotanap_gate_enabled })}>QuotaNap Gate</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { auto_dispatch_enabled: !this._settings.auto_dispatch_enabled })}>Toggle 24/7</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._err ? html`<div class="ha-glass-card ha-text-neg">${this._err}</div>` : ""}
        ${this._ghSync.last_error ? html`<div class="ha-glass-card ha-text-warn">GitHub Sync: ${this._ghSync.last_error}</div>` : ""}

        <div class="ha-glass-card scrum-form">
          <div class="scrum-row">
            <input class="scrum-input" placeholder="Title (optional)" .value=${this._title} @input=${(e: Event) => (this._title = (e.target as HTMLInputElement).value)} />
            <select class="scrum-select" .value=${this._repo} @change=${(e: Event) => (this._repo = (e.target as HTMLSelectElement).value)}>
              <option value="">(Active Workspace)</option>
              ${this._repos.map((r) => html`<option value=${r.path}>${r.repo_full_name || r.name} (${r.branch}${r.dirty ? "*" : ""})</option>`)}
            </select>
            <select class="scrum-select" .value=${this._prio} @change=${(e: Event) => (this._prio = (e.target as HTMLSelectElement).value)}>
              <option value="P0">P0 Critical</option><option value="P1">P1 High</option>
              <option value="P2">P2 Medium</option><option value="P3">P3 Low</option>
            </select>
            <select class="scrum-select" .value=${this._executor} @change=${(e: Event) => (this._executor = (e.target as HTMLSelectElement).value)}>
              <option value="auto">Executor: Auto</option><option value="agy">AGY</option><option value="paseo">Paseo</option>
            </select>
            <select class="scrum-select" .value=${this._skillPreset} @change=${(e: Event) => (this._skillPreset = (e.target as HTMLSelectElement).value)}>
              <option value="">Preset: None</option><option value="/plan">/plan</option><option value="/bug-fix">/bug-fix</option>
              <option value="/swarm-review">/swarm-review</option><option value="/fswarm">/fswarm</option><option value="/tdd-bdd">/tdd-bdd</option>
            </select>
            <select class="scrum-select" .value=${this._targetNode} @change=${(e: Event) => (this._targetNode = (e.target as HTMLSelectElement).value)}>
              <option value="auto">Node: Auto</option><option value="ha">ha</option><option value="dell">dell</option><option value="oracle">oracle</option>
            </select>
            <select class="scrum-select" .value=${this._autonomyMode} @change=${(e: Event) => (this._autonomyMode = (e.target as HTMLSelectElement).value)}>
              <option value="branch_pr">Branch + PR</option><option value="review_only">Review Only</option><option value="direct">Direct</option>
            </select>
          </div>
          <textarea class="scrum-textarea" rows="3" placeholder="Prompt or /command (e.g. /plan /grill-me)..." .value=${this._prompt} @input=${(e: Event) => (this._prompt = (e.target as HTMLTextAreaElement).value)}></textarea>
          <div class="scrum-actions">
            <button class="ha-ui-btn" @click=${() => void this._prefilterPreview()}>Preview OmniFilter</button>
            <button class="ha-ui-btn" @click=${() => void this._createTask("backlog")}>+ Backlog Idea</button>
            <button class="ha-ui-btn primary" @click=${() => void this._createTask("planned")}>+ Plan & Auto-Run</button>
          </div>
        </div>

        <div class="scrum-board">
          ${cols.map((col) => {
            const items = this._tasks.filter((t) => col.statuses.includes(t.status));
            return html`
              <div class="scrum-col">
                <div class="agy-scrum-col-title">${col.label} (${items.length})</div>
                ${items.map((t) => this._renderCard(t))}
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }
}
