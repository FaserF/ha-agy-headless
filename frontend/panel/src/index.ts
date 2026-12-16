import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./scrum-tab";
import repoMeta from "virtual:ha-repo-meta";
import {
  type AboutViewState,
  type ConfigViewState,
  type HaChatMessage,
  type HaNavItem,
  fetchOpenGitHubIssues,
  haAboutStyles,
  haChatStyles,
  haConfigStyles,
  haPanelShellStyles,
  haUiPrimitiveStyles,
  haUiTokens,
  loadIntegrationOptionsFlow,
  renderAboutView,
  renderChatComposer,
  renderChatThread,
  renderConfigView,
  renderEmptyState,
  renderHaNav,
  renderHaTopBar,
  renderHeroCard,
  renderSkeletonCards,
  renderStatusPill,
  submitIntegrationOptionsFlow,
} from "../../shared/ha-ui";

interface HassLike {
  callWS: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
  callApi: <T = unknown>(method: string, path: string, data?: Record<string, unknown>) => Promise<T>;
  callService: (domain: string, service: string, data?: Record<string, unknown>) => Promise<unknown>;
}

interface AccountQuota {
  email: string;
  active?: boolean;
  tier?: string;
  plan_tier?: string;
  weekly_budget_usd?: number | null;
  five_hour_budget_usd?: number | null;
  quota_pct?: number | null;
  claude_pct?: number | null;
  rate_limited?: boolean;
  tos_healthy?: boolean;
  tos_status?: string;
  tos_source_account?: string | null;
  family_group?: string | null;
  cooldown_until?: string | null;
}

interface AgySnapshot {
  instances: Array<{
    entry_id: string;
    name: string;
    instance_type: string;
    healthy: boolean;
    version?: string;
    active_account?: string;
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
  }>;
}

type TabId = "overview" | "scrum" | "chat" | "accounts" | "diagnostics" | "system";

@customElement("agy-headless-panel")
export class AgyHeadlessPanel extends LitElement {
  static styles = [
    haUiTokens,
    haPanelShellStyles,
    haUiPrimitiveStyles,
    haAboutStyles,
    haConfigStyles,
    haChatStyles,
    css`
      .pool-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      @media (min-width: 680px) {
        .pool-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .quota-track {
        height: 8px;
        border-radius: 999px;
        background: var(--surface-2);
        overflow: hidden;
        margin-top: 10px;
      }
      .quota-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--accent);
        transition: width 320ms var(--ha-ui-spring);
      }
      .quota-fill.warn {
        background: var(--warn);
      }
      .quota-fill.neg {
        background: var(--neg);
      }
      .row-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
    `,
  ];

  @property({ attribute: false }) public hass?: HassLike;
  @state() private _tab: TabId = "overview";
  @state() private _sysTab: "config" | "about" = "config";
  @state() private _about: AboutViewState = {
    subTab: "overview",
    readmeSectionId: repoMeta.readmeSections[0]?.id ?? "overview",
  };
  @state() private _cfg: ConfigViewState = { values: {} };
  @state() private _snap?: AgySnapshot;
  @state() private _chatDraft = "";
  @state() private _chatSending = false;
  @state() private _messages: HaChatMessage[] = [];
  @state() private _busy = false;
  @state() private _msg = "";
  @state() private _err = "";
  @state() private _poolFilter: "all" | "healthy" | "tos" | "limited" = "all";

  private _openSystem(sub: "config" | "about" = "config"): void {
    this._tab = "system";
    this._sysTab = sub;
    if (sub === "config" && this.hass && !this._cfg.entries && !this._cfg.loading) {
      void this._loadConfig();
    }
    if (sub === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading) {
      void this._loadIssues();
    }
  }

  private async _loadConfig(entryId?: string): Promise<void> {
    if (!this.hass) return;
    this._cfg = { ...this._cfg, loading: true, error: "", savedMsg: "" };
    try {
      const patch = await loadIntegrationOptionsFlow(this.hass, repoMeta.domain, entryId);
      this._cfg = { ...this._cfg, ...patch };
    } catch (err) {
      this._cfg = { ...this._cfg, loading: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  private async _saveConfig(): Promise<void> {
    const flowId = this._cfg.flow?.flow_id;
    if (!this.hass || !flowId) return;
    this._cfg = { ...this._cfg, saving: true, error: "", savedMsg: "" };
    try {
      await submitIntegrationOptionsFlow(this.hass, flowId, this._cfg.values);
      this._cfg = { ...this._cfg, saving: false, savedMsg: "Options saved." };
    } catch (err) {
      this._cfg = { ...this._cfg, saving: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  private async _loadIssues(): Promise<void> {
    this._about = { ...this._about, issuesLoading: true, issuesError: "" };
    try {
      const issues = await fetchOpenGitHubIssues(repoMeta.githubRepo);
      this._about = { ...this._about, issues, issuesLoading: false };
    } catch (err) {
      this._about = { ...this._about, issuesLoading: false, issuesError: err instanceof Error ? err.message : String(err) };
    }
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass && !this._snap && !this._busy) {
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      this._snap = await this.hass.callWS<AgySnapshot>({ type: "agy_headless/snapshot" });
    } catch (err) {
      this._err = `Failed to load snapshot: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _refreshQuota(entryId?: string): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      await this.hass.callService("agy_headless", "refresh_quota", entryId ? { entry_id: entryId, force: true } : { force: true });
      this._msg = "Quota refresh triggered.";
      await this._load();
    } catch (err) {
      this._err = `Refresh failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _restartInstance(entryId: string): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      await this.hass.callService("agy_headless", "restart_instance", { entry_id: entryId });
      this._msg = "Instance restart requested.";
    } catch (err) {
      this._err = `Restart failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _sendPrompt(): Promise<void> {
    const inst = this._snap?.instances?.[0];
    const prompt = this._chatDraft.trim();
    if (!this.hass || !inst || !prompt || this._chatSending) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const msgId = `u-${Date.now()}`;
    this._messages = [...this._messages, { id: msgId, role: "user", author: "You", text: prompt, timestamp: now, status: "sending" }];
    this._chatDraft = "";
    this._chatSending = true;
    try {
      await this.hass.callService("agy_headless", "dispatch_thread", {
        entry_id: inst.entry_id,
        title: "Panel Dispatch",
        prompt,
      });
      this._messages = this._messages.map((m) => (m.id === msgId ? { ...m, status: "sent" } : m));
      await this._load();
      const summary = this._snap?.instances?.[0]?.last_task_summary;
      if (summary) {
        this._messages = [
          ...this._messages,
          { id: `a-${Date.now()}`, role: "assistant", author: "Antigravity", text: summary, timestamp: now },
        ];
      }
    } catch (err) {
      this._messages = this._messages.map((m) => (m.id === msgId ? { ...m, status: "error" } : m));
      this._err = `Dispatch failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._chatSending = false;
    }
  }

  private _renderChat() {
    const inst = this._snap?.instances?.[0];
    if (!this._snap) return renderSkeletonCards(2, 96);
    if (!inst) {
      return renderEmptyState({ title: "No Active Instance", subtitle: "Configure Antigravity Headless first." });
    }
    return html`
      <div class="ha-tab-enter ha-chat-shell">
        ${renderChatThread(
          this._messages,
          "Dispatch Prompt to Antigravity",
          "Send a prompt directly to your headless Antigravity session.",
        )}
        ${renderChatComposer({
          value: this._chatDraft,
          placeholder: "Ask Antigravity to analyze, code, or run a task...",
          sending: this._chatSending,
          sendLabel: "Dispatch",
          onInput: (val) => (this._chatDraft = val),
          onSend: () => void this._sendPrompt(),
        })}
      </div>
    `;
  }

  private _renderOverview() {
    const inst = this._snap?.instances?.[0];
    if (!this._snap) return renderSkeletonCards(3, 96);
    if (!inst) {
      return renderEmptyState({
        title: "No Antigravity Headless Instance",
        subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas.",
      });
    }
    const tone = inst.healthy ? (inst.tos_status === "rate_limited" ? "warn" : "pos") : "neg";
    return html`
      <div class="ha-tab-enter">
        ${renderHeroCard({
          eyebrow: inst.name || "Antigravity Headless",
          value: inst.healthy ? "Online" : "Offline",
          subtitle: inst.active_account ? `Active account: ${inst.active_account}` : "No active account reported",
          badge: renderStatusPill(inst.tos_status || (inst.healthy ? "Healthy" : "Unreachable"), tone),
          actions: html`
            <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._refreshQuota(inst.entry_id)}>
              Refresh Quota
            </button>
          `,
        })}

        <div class="ha-kpi-grid">
          <div class="ha-glass-card">
            <div class="ha-hero-eyebrow">Runtime</div>
            <div style="font-size:1.15rem;font-weight:700;margin-top:4px">${inst.instance_type}</div>
            <div class="ha-hero-sub">${inst.version ? `v${inst.version}` : "Version unknown"}</div>
          </div>
          <div class="ha-glass-card">
            <div class="ha-hero-eyebrow">Account Pool</div>
            <div style="font-size:1.15rem;font-weight:700;margin-top:4px">
              ${inst.healthy_accounts ?? inst.accounts?.length ?? 0} / ${inst.total_accounts ?? inst.accounts?.length ?? 0} Healthy
            </div>
            <div class="ha-hero-sub">
              ${inst.plan_tier === "pro_trial"
                ? "Pro Trial ($35/wk · $5/5h)"
                : inst.plan_tier === "pro"
                  ? "Pro ($100/wk · $15/5h)"
                  : inst.subscription || "Auto-failover pool"}
            </div>
          </div>
        </div>

        ${inst.last_task_summary
          ? html`
              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow">Latest Task Summary</div>
                <p style="margin:8px 0 0;font-size:0.88rem;line-height:1.45">${inst.last_task_summary}</p>
              </div>
            `
          : nothing}
      </div>
    `;
  }

  private _renderAccounts() {
    const inst = this._snap?.instances?.[0];
    if (!this._snap) return renderSkeletonCards(4, 96);
    const accounts = inst?.accounts ?? [];
    if (!accounts.length) {
      return renderEmptyState({
        title: "No Accounts in Pool",
        subtitle: "Add Google accounts to your Antigravity Headless add-on to monitor quotas.",
      });
    }
    const filtered = accounts.filter((acc) => {
      if (this._poolFilter === "healthy") return acc.tos_healthy !== false && !acc.rate_limited;
      if (this._poolFilter === "tos") return acc.tos_healthy === false;
      if (this._poolFilter === "limited") return Boolean(acc.rate_limited) && acc.tos_healthy !== false;
      return true;
    });
    const tosCount = accounts.filter((a) => a.tos_healthy === false).length;
    const limCount = accounts.filter((a) => Boolean(a.rate_limited) && a.tos_healthy !== false).length;
    const okCount = accounts.length - tosCount - limCount;
    return html`
      <div class="ha-tab-enter">
        <div class="row-between" style="margin-bottom:12px">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn ${this._poolFilter === "all" ? "primary" : ""}" @click=${() => (this._poolFilter = "all")}>
              All (${accounts.length})
            </button>
            <button class="ha-ui-btn ${this._poolFilter === "healthy" ? "primary" : ""}" @click=${() => (this._poolFilter = "healthy")}>
              Healthy (${okCount})
            </button>
            <button class="ha-ui-btn ${this._poolFilter === "tos" ? "primary" : ""}" @click=${() => (this._poolFilter = "tos")}>
              ToS Banned (${tosCount})
            </button>
            <button class="ha-ui-btn ${this._poolFilter === "limited" ? "primary" : ""}" @click=${() => (this._poolFilter = "limited")}>
              Rate Limited (${limCount})
            </button>
          </div>
          <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._refreshQuota(inst?.entry_id)}>
            Refresh Pool
          </button>
        </div>
        <div class="pool-grid">
        ${filtered.map((acc) => {
          const hasPct = acc.quota_pct !== null && acc.quota_pct !== undefined;
          const pct = hasPct ? Math.max(0, Math.min(100, Number(acc.quota_pct))) : 0;
          const tosBanned = acc.tos_healthy === false;
          const fillCls = tosBanned || acc.rate_limited || (hasPct && pct < 15) ? "neg" : hasPct && pct < 40 ? "warn" : "";
          const tierLabel =
            acc.plan_tier === "pro_trial"
              ? "Pro Trial"
              : acc.plan_tier === "pro"
                ? "Pro"
                : acc.plan_tier === "ultra"
                  ? "Ultra"
                  : acc.tier || "Ready";
          const statusPill = tosBanned
            ? renderStatusPill(
                acc.tos_status === "family_tos_ban" ? "Family ToS Ban" : acc.tos_status || "ToS Banned",
                "neg",
              )
            : acc.active
              ? renderStatusPill("Active", "accent")
              : acc.rate_limited
                ? renderStatusPill("Rate Limited", "neg")
                : renderStatusPill(tierLabel, "pos");
          return html`
            <div class="ha-glass-card interactive">
              <div class="row-between">
                <strong style="font-size:0.92rem;word-break:break-all">${acc.email}</strong>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                  ${acc.family_group ? renderStatusPill(acc.family_group, "accent") : nothing}
                  ${acc.plan_tier === "pro_trial" ? renderStatusPill("Pro Trial", "warn") : nothing}
                  ${statusPill}
                </div>
              </div>
              <div class="quota-track" aria-label="Remaining quota ${hasPct ? pct : 0}%">
                <div class="quota-fill ${fillCls}" style="width:${hasPct ? pct : 0}%"></div>
              </div>
              <div class="row-between" style="margin-top:8px;font-size:0.78rem;color:var(--muted)">
                <span>Gemini: ${hasPct ? `${pct.toFixed(0)}%` : "—"}${acc.claude_pct !== null && acc.claude_pct !== undefined ? ` · Claude: ${Number(acc.claude_pct).toFixed(0)}%` : ""}</span>
                ${acc.tos_source_account ? html`<span>Via: ${acc.tos_source_account}</span>` : acc.cooldown_until ? html`<span>Reset: ${acc.cooldown_until}</span>` : nothing}
              </div>
            </div>
          `;
        })}
        </div>
      </div>
    `;
  }

  private _renderDiagnostics() {
    const inst = this._snap?.instances?.[0];
    if (!this._snap) return renderSkeletonCards(2, 96);
    if (!inst) return nothing;
    return html`
      <div class="ha-tab-enter">
        <div class="ha-glass-card">
          <div class="row-between">
            <div>
              <h3 style="margin:0;font-size:1rem">Instance Controls</h3>
              <div class="ha-hero-sub">Trigger manual diagnostics or restart the headless runtime.</div>
            </div>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._restartInstance(inst.entry_id)}>
              Restart Instance
            </button>
          </div>
        </div>

        ${inst.last_diagnosis
          ? html`
              <div class="ha-glass-card">
                <div class="row-between">
                  <h3 style="margin:0;font-size:1rem">Latest Failure Diagnosis</h3>
                  ${renderStatusPill(inst.last_diagnosis.diag_id || "Diagnosed", "warn")}
                </div>
                <p style="margin:8px 0 0;font-size:0.86rem">${inst.last_diagnosis.summary || inst.last_diagnosis.root_cause || "No details."}</p>
              </div>
            `
          : renderEmptyState({
              title: "No Recent Failure Diagnoses",
              subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies.",
            })}
      </div>
    `;
  }

  render() {
    const tabs: HaNavItem<"overview" | "scrum" | "chat" | "accounts" | "diagnostics">[] = [
      { id: "overview", label: "Overview", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>` },
      { id: "scrum", label: "Scrum", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>` },
      { id: "chat", label: "Dispatch", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>` },
      { id: "accounts", label: "Pool", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>` },
      { id: "diagnostics", label: "Logs", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>` },
    ];
    const icon = svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`;
    const actions = html`
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
    return html`
      ${renderHaTopBar({
        host: this,
        title: "Antigravity Headless",
        icon,
        actions,
        showBack: this._tab !== "overview",
        onBack: () => (this._tab = "overview"),
      })}
      <div class="ha-content">
        ${this._tab === "overview"
          ? this._renderOverview()
          : this._tab === "scrum"
            ? html`<agy-scrum-tab .hass=${this.hass}></agy-scrum-tab>`
            : this._tab === "chat"
            ? this._renderChat()
            : this._tab === "accounts"
              ? this._renderAccounts()
              : this._tab === "diagnostics"
                ? this._renderDiagnostics()
                : html`
                  <div class="ha-subtabs">
                    <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                      Integration Config
                    </button>
                    <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                      About & README
                    </button>
                  </div>
                  ${this._sysTab === "config"
                    ? renderConfigView(
                        repoMeta.domain,
                        this._cfg,
                        (k, v) => (this._cfg = { ...this._cfg, values: { ...this._cfg.values, [k]: v } }),
                        () => void this._saveConfig(),
                        (eid) => void this._loadConfig(eid),
                      )
                    : renderAboutView(
                        repoMeta,
                        this._about,
                        (patch) => {
                          this._about = { ...this._about, ...patch };
                          if (patch.subTab === "issues" && !this._about.issues && !this._about.issuesLoading) {
                            void this._loadIssues();
                          }
                        },
                        () => void this._loadIssues(),
                      )}
                `}
      </div>
      ${renderHaNav(tabs, this._tab === "system" ? "overview" : this._tab, (id) => (this._tab = id), "Antigravity Headless sections", {
        active: this._tab === "system",
        label: "Config & About",
        onClick: () => this._openSystem(this._sysTab),
      })}
      ${this._err || this._msg
        ? html`
            <div class="ha-toast ${this._err ? "err" : "ok"}" role="status">
              <span>${this._err || this._msg}</span>
              <button class="ha-ui-btn" style="padding:3px 8px;font-size:0.75rem" @click=${() => { this._err = ""; this._msg = ""; }}>✕</button>
            </div>
          `
        : nothing}
    `;
  }
}
