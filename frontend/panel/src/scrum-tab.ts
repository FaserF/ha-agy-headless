import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { haUiPrimitiveStyles, haUiTokens, renderStatusPill } from "@faserf/ha-ui";
import { safeHttpUrl } from "./quota-utils";
import type { FleetLinks, GitHubSyncStatus, HassLike, RepoItem, ScrumTask } from "./scrum-types";

@customElement("agy-scrum-tab")
export class AgyScrumTab extends LitElement {
  static styles = [
    haUiTokens,
    haUiPrimitiveStyles,
    css`
      .scrum-wrap { display: grid; gap: 12px; }
      .scrum-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
      .scrum-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .scrum-input { flex: 1; min-width: 180px; box-sizing: border-box; padding: 7px 10px; border-radius: 8px; border: 1px solid var(--divider-color, rgba(255,255,255,0.12)); background: var(--surface-2, rgba(255,255,255,0.05)); color: inherit; font: inherit; font-size: 0.85rem; }
      .scrum-list { display: grid; gap: 8px; }
      .scrum-card { background: var(--card-background-color, rgba(0,0,0,0.2)); border: 1px solid var(--divider-color, rgba(255,255,255,0.1)); border-radius: 10px; padding: 10px; display: grid; gap: 6px; font-size: 0.83rem; }
      .scrum-card-highlight { border-color: var(--primary-color, #60a5fa); box-shadow: 0 0 0 2px rgba(96,165,250,0.35); }
      .scrum-meta { font-size: 0.72rem; opacity: 0.82; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .scrum-badge { padding: 1px 6px; border-radius: 999px; border: 1px solid var(--divider-color, rgba(255,255,255,0.16)); font-size: 0.68rem; }
      .scrum-badge-warn { border-color: var(--warning-color, #f59e0b); color: var(--warning-color, #f59e0b); }
      .scrum-perm { border: 1px solid var(--warning-color, #f59e0b); background: rgba(245,158,11,0.08); border-radius: 10px; padding: 8px 10px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; font-size: 0.8rem; }
      a.scrum-link { color: var(--primary-color, #60a5fa); text-decoration: none; font-weight: 500; }
    `,
  ];

  @property({ attribute: false }) public hass!: HassLike;
  @state() private _tasks: ScrumTask[] = [];
  @state() private _repos: RepoItem[] = [];
  @state() private _dbMode = "sqlite";
  @state() private _quotanapLight = "green";
  @state() private _paseoAvailable = false;
  @state() private _ghSync: GitHubSyncStatus = {};
  @state() private _fleetLinks: FleetLinks = {};
  @state() private _perms: Array<{ agentId?: string; requestId?: string; task_id?: string; task_title?: string; toolName?: string }> = [];
  @state() private _highlightTask = "";
  @state() private _offline = false;
  @state() private _busy = false;
  @state() private _err = "";
  @state() private _ideaInput = "";

  connectedCallback() {
    super.connectedCallback();
    const params = new URLSearchParams(window.location.search);
    this._highlightTask = (params.get("task") || params.get("session") || "").trim().toUpperCase();
    void this._refresh();
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("hass") && this.hass && !changed.get("hass") && this._tasks.length === 0 && !this._busy) {
      void this._refresh();
    }
  }

  private async _refresh() {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      const res = await this.hass.callWS<{
        offline?: boolean;
        error?: string;
        tasks?: ScrumTask[];
        repos?: RepoItem[];
        dbBackend?: { backend?: string; db_mode?: string };
        quotanapLight?: string;
        paseoAvailable?: boolean;
        githubSync?: GitHubSyncStatus;
        fleet_links?: FleetLinks;
        pendingPermissions?: Array<{ agentId?: string; requestId?: string; task_id?: string; task_title?: string; toolName?: string }>;
      }>({ type: "agy_headless/scrum_state" });
      this._offline = Boolean(res.offline);
      if (res.offline && res.error) this._err = String(res.error);
      this._tasks = res.tasks || [];
      this._repos = res.repos || [];
      this._dbMode = res.dbBackend?.db_mode || res.dbBackend?.backend || "sqlite";
      this._quotanapLight = res.quotanapLight || "green";
      this._paseoAvailable = Boolean(res.paseoAvailable);
      this._ghSync = res.githubSync || {};
      this._fleetLinks = res.fleet_links || {};
      this._perms = res.pendingPermissions || [];
    } catch (err) {
      this._offline = true;
      this._err = String(err);
    } finally {
      this._busy = false;
    }
  }

  private async _action(method: string, path: string, payload?: Record<string, unknown>): Promise<boolean> {
    if (!this.hass) return false;
    this._busy = true;
    this._err = "";
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string }>({ type: "agy_headless/scrum_action", method, path, payload });
      if (res?.ok === false) {
        this._err = String(res.error || "Action failed");
        return false;
      }
      await this._refresh();
      return true;
    } catch (err) {
      this._err = String(err);
      return false;
    } finally {
      this._busy = false;
    }
  }

  private async _captureIdea() {
    const text = this._ideaInput.trim();
    if (!text) return;
    const ok = await this._action("POST", "api/scrum/ideas", { title: text.slice(0, 80), text, source: "ha_panel" });
    if (ok) this._ideaInput = "";
  }

  render() {
    const cevlonBase = safeHttpUrl(this._fleetLinks.cevlon_board_url).replace(/\/$/, "");
    const boardHref = cevlonBase ? `${cevlonBase}/#/scrum` : "";
    const active = this._tasks.filter((t) => ["running", "queued", "planned", "failed", "paused_quota", "in_review", "idea", "triage"].includes(t.status));
    const qTone = this._quotanapLight === "red" ? "neg" : this._quotanapLight === "yellow" ? "warn" : "pos";
    const ghTone = this._ghSync.enabled ? (this._ghSync.scope_ok === false ? "warn" : "pos") : "neutral";
    return html`
      <div class="scrum-wrap">
        <div class="ha-ui-card scrum-bar">
          <div class="scrum-row">
            ${renderStatusPill(`DB: ${this._dbMode}`, this._dbMode === "postgres" ? "pos" : "neutral")}
            ${renderStatusPill(`QuotaNap: ${this._quotanapLight}`, qTone)}
            ${renderStatusPill(this._paseoAvailable ? "Paseo MCP: ready" : "Paseo: off", this._paseoAvailable ? "pos" : "neutral")}
            ${renderStatusPill(this._ghSync.enabled ? "GH Sync" : "GH Sync: off", ghTone)}
            ${this._offline ? renderStatusPill("Offline", "neg") : ""}
            <span class="scrum-badge">${this._repos.length} repos</span>
          </div>
          <div class="scrum-row">
            ${boardHref ? html`<a class="ha-ui-btn primary scrum-link" href=${boardHref} target="_blank" rel="noreferrer">Open Full Board in Cevlon ↗</a>` : ""}
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._perms.map((p) => html`
          <div class="scrum-perm">
            <span><strong>Permission Required</strong> · ${p.task_title || p.task_id || p.agentId} (${p.toolName || "tool"})</span>
            <div class="scrum-row">
              <button class="ha-ui-btn primary" ?disabled=${this._busy || !p.task_id} @click=${() => p.task_id && void this._action("POST", `api/scrum/tasks/${encodeURIComponent(p.task_id)}/permission`, { agent_id: p.agentId, request_id: p.requestId, allow: true })}>Approve</button>
              <button class="ha-ui-btn" ?disabled=${this._busy || !p.task_id} @click=${() => p.task_id && void this._action("POST", `api/scrum/tasks/${encodeURIComponent(p.task_id)}/permission`, { agent_id: p.agentId, request_id: p.requestId, allow: false })}>Deny</button>
            </div>
          </div>
        `)}

        <div class="ha-ui-card scrum-row">
          <input
            class="scrum-input"
            placeholder="Quick idea or task capture…"
            .value=${this._ideaInput}
            @input=${(e: Event) => (this._ideaInput = (e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter") void this._captureIdea(); }}
          />
          <button class="ha-ui-btn primary" ?disabled=${this._busy || !this._ideaInput.trim()} @click=${() => void this._captureIdea()}>+ Idea</button>
        </div>

        ${this._err ? html`<div class="scrum-meta ha-text-neg">${this._err}</div>` : ""}

        <div class="ha-ui-card scrum-list">
          <div class="scrum-bar">
            <strong>Active Queue (${active.length} / ${this._tasks.length} total)</strong>
            <span class="scrum-meta">Full Kanban, Triage, Diff & Sandbox live in Cevlon Board.</span>
          </div>
          ${active.length === 0 ? html`<div class="scrum-meta">Queue empty — capture an idea above or open Cevlon.</div>` : ""}
          ${active.slice(0, 20).map((t) => {
            const key = t.issue_key || t.task_id;
            const hl = Boolean(this._highlightTask && (this._highlightTask === (t.issue_key || "").toUpperCase() || this._highlightTask === t.task_id.toUpperCase()));
            const exec = t.paseo_provider || t.resolved_executor || t.executor || "auto";
            return html`
              <div class="scrum-card ${hl ? "scrum-card-highlight" : ""}">
                <div class="scrum-bar">
                  <strong>${t.priority} · ${t.title}</strong>
                  <span class="scrum-badge ${t.status === "failed" ? "scrum-badge-warn" : ""}">${t.status}</span>
                </div>
                <div class="scrum-meta">
                  <span class="scrum-badge">${key}</span>
                  <span class="scrum-badge">${exec}</span>
                  ${t.sandbox_status ? html`<span class="scrum-badge">sbx:${t.sandbox_status}</span>` : ""}
                  ${safeHttpUrl(t.pr_url) ? html`<a class="scrum-link" href=${safeHttpUrl(t.pr_url)} target="_blank" rel="noreferrer">PR #${t.pr_number || ""}</a>` : ""}
                  ${boardHref ? html`<a class="scrum-link" href=${`${boardHref}/${encodeURIComponent(key)}`} target="_blank" rel="noreferrer">Open ↗</a>` : ""}
                </div>
                <div class="scrum-row">
                  ${(t.status === "idea" || t.status === "triage") ? html`<button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(t.task_id)}/promote`, { target_status: "planned" })}>Promote</button>` : ""}
                  ${t.status !== "running" ? html`<button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(t.task_id)}/dispatch`)}>Run</button>` : ""}
                  ${t.status !== "done" ? html`<button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("PUT", `api/scrum/tasks/${encodeURIComponent(t.task_id)}`, { status: "done" })}>Done</button>` : ""}
                </div>
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }
}
