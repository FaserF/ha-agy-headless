import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { haUiPrimitiveStyles, haUiTokens, renderStatusPill } from "../../shared/ha-ui";

interface HassLike {
  callWS: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
}

interface ScrumSubtask {
  subtask_id: string;
  prompt: string;
  status: string;
}

interface ScrumTask {
  task_id: string;
  title: string;
  repo_path: string;
  prompt: string;
  priority: string;
  status: string;
  model: string;
  thinking_level: string;
  error_summary?: string;
  subtasks?: ScrumSubtask[];
}

interface RepoItem {
  name: string;
  path: string;
  branch: string;
  dirty?: boolean;
}

@customElement("agy-scrum-tab")
export class AgyScrumTab extends LitElement {
  static styles = [
    haUiTokens,
    haUiPrimitiveStyles,
    css`
      .scrum-wrap { display: grid; gap: 12px; }
      .scrum-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
      .scrum-form { display: grid; gap: 8px; }
      .scrum-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
      .scrum-input, .scrum-select, .scrum-textarea {
        width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(255,255,255,0.12));
        background: var(--surface-2, rgba(255,255,255,0.05)); color: inherit; font: inherit;
      }
      .scrum-board { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; }
      .scrum-col { background: var(--surface-2, rgba(255,255,255,0.03)); border-radius: 10px; padding: 10px; display: grid; gap: 8px; align-content: start; }
      .scrum-card { background: var(--card-background-color, rgba(0,0,0,0.2)); border: 1px solid var(--divider-color, rgba(255,255,255,0.1)); border-radius: 8px; padding: 8px; display: grid; gap: 6px; font-size: 0.85rem; }
      .scrum-meta { font-size: 0.75rem; opacity: 0.75; display: flex; flex-wrap: wrap; gap: 6px; }
      .scrum-actions { display: flex; flex-wrap: wrap; gap: 6px; }
      .sub-row { display: flex; gap: 4px; }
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
  };
  @state() private _dbBackend = "sqlite";
  @state() private _omniAvailable = false;
  @state() private _offline = false;
  @state() private _busy = false;
  @state() private _err = "";
  @state() private _title = "";
  @state() private _repo = "";
  @state() private _prio = "P2";
  @state() private _model = "hydrogen";
  @state() private _thinking = "medium";
  @state() private _prompt = "";
  @state() private _subInputs: Record<string, string> = {};

  connectedCallback() {
    super.connectedCallback();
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
      }>({ type: "agy_headless/scrum_state" });
      this._offline = Boolean(res.offline);
      this._tasks = res.tasks || [];
      this._repos = res.repos || [];
      if (res.settings) this._settings = res.settings;
      this._dbBackend = res.dbBackend?.backend || "sqlite";
      this._omniAvailable = Boolean(res.omnirouteAvailable);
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
    await this._action("POST", "api/scrum/tasks", {
      title: this._title.trim() || raw.slice(0, 60),
      repo_path: this._repo,
      priority: this._prio,
      model: this._model || "hydrogen",
      thinking_level: this._thinking || "medium",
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

  render() {
    const cols: Array<{ key: string; label: string; statuses: string[] }> = [
      { key: "backlog", label: "Backlog", statuses: ["backlog"] },
      { key: "planned", label: "Planned", statuses: ["planned"] },
      { key: "active", label: "Queued / Running", statuses: ["queued", "running"] },
      { key: "paused", label: "Paused (Quota)", statuses: ["paused_quota"] },
      { key: "done", label: "Done / Failed", statuses: ["done", "failed"] },
    ];
    return html`
      <div class="scrum-wrap">
        <div class="ha-glass-card scrum-bar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.8rem;align-items:center">
            ${this._offline ? renderStatusPill("Add-on Scrum Offline", "warn") : renderStatusPill(`DB: ${this._dbBackend.toUpperCase()}`, "pos")}
            ${renderStatusPill(`OmniRoute: ${this._omniAvailable ? (this._settings.omnifilter_enabled ? "ON" : "OFF") : "Offline"}`, this._omniAvailable && this._settings.omnifilter_enabled ? "pos" : "neutral")}
            ${renderStatusPill(`24/7: ${this._settings.auto_dispatch_enabled ? "ON" : "OFF"}`, this._settings.auto_dispatch_enabled ? "pos" : "neutral")}
          </div>
          <div style="display:flex;gap:6px">
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { omnifilter_enabled: !this._settings.omnifilter_enabled })}>Toggle OmniFilter</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._action("POST", "api/scrum/settings", { auto_dispatch_enabled: !this._settings.auto_dispatch_enabled })}>Toggle 24/7</button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => void this._refresh()}>Refresh</button>
          </div>
        </div>

        ${this._err ? html`<div class="ha-glass-card" style="color:var(--error-color,#f87171)">${this._err}</div>` : ""}

        <div class="ha-glass-card scrum-form">
          <div class="scrum-row">
            <input class="scrum-input" placeholder="Title (optional)" .value=${this._title} @input=${(e: Event) => (this._title = (e.target as HTMLInputElement).value)} />
            <select class="scrum-select" .value=${this._repo} @change=${(e: Event) => (this._repo = (e.target as HTMLSelectElement).value)}>
              <option value="">(Active Workspace)</option>
              ${this._repos.map((r) => html`<option value=${r.path}>${r.name} (${r.branch}${r.dirty ? "*" : ""})</option>`)}
            </select>
            <select class="scrum-select" .value=${this._prio} @change=${(e: Event) => (this._prio = (e.target as HTMLSelectElement).value)}>
              <option value="P0">P0 Critical</option>
              <option value="P1">P1 High</option>
              <option value="P2">P2 Medium</option>
              <option value="P3">P3 Low</option>
            </select>
            <input class="scrum-input" placeholder="Model" .value=${this._model} @input=${(e: Event) => (this._model = (e.target as HTMLInputElement).value)} />
            <select class="scrum-select" .value=${this._thinking} @change=${(e: Event) => (this._thinking = (e.target as HTMLSelectElement).value)}>
              <option value="low">Thinking: Low</option>
              <option value="medium">Thinking: Medium</option>
              <option value="high">Thinking: High</option>
              <option value="xhigh">Thinking: XHigh</option>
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
                <div style="font-weight:600;font-size:0.8rem;opacity:0.8">${col.label} (${items.length})</div>
                ${items.map((t) => html`
                  <div class="scrum-card">
                    <div style="display:flex;justify-content:space-between">
                      <strong>${t.priority} · ${t.title}</strong>
                      <span>${t.status}</span>
                    </div>
                    <div class="scrum-meta">
                      <span>${(t.repo_path || "default").split("/").pop()}</span>
                      <span>${t.model}/${t.thinking_level}</span>
                    </div>
                    <div style="white-space:pre-wrap;max-height:60px;overflow:hidden">${t.prompt}</div>
                    ${(t.subtasks || []).map((s) => html`<div class="scrum-meta">↳ ${s.prompt} (${s.status})</div>`)}
                    <div class="sub-row">
                      <input class="scrum-input" placeholder="Add subtask..." .value=${this._subInputs[t.task_id] || ""} @input=${(e: Event) => (this._subInputs = { ...this._subInputs, [t.task_id]: (e.target as HTMLInputElement).value })} />
                      <button class="ha-ui-btn" @click=${() => void this._addSubtask(t.task_id)}>+Sub</button>
                    </div>
                    <div class="scrum-actions">
                      ${t.status !== "running" ? html`<button class="ha-ui-btn" @click=${() => void this._action("POST", `api/scrum/tasks/${encodeURIComponent(t.task_id)}/dispatch`)}>Run</button>` : ""}
                      <button class="ha-ui-btn" @click=${() => void this._action("DELETE", `api/scrum/tasks/${encodeURIComponent(t.task_id)}`)}>Delete</button>
                    </div>
                  </div>
                `)}
              </div>
            `;
          })}
        </div>
      </div>
    `;
  }
}
