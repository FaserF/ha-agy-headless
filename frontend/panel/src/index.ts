import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./scrum-tab";
import repoMeta from "virtual:ha-repo-meta";
import {
  FASERF_THEMES,
  resolveInitialPanelRoute,
  reloadIntegrationConfigEntry,
  extractFlowValues,
  getStoredFaserfTheme,
  setStoredFaserfTheme,
  type AboutViewState,
  type CommandPaletteItem,
  type ConfigViewState,
  type HaChatMessage,
  type HaChatSessionItem,
  type HaNavItem,
  fetchOpenGitHubIssues,
  haAboutStyles,
  haCommandPaletteStyles,
  haConfigStyles,
  haControlStyles,
  haPanelShellStyles,
  haUiPrimitiveStyles,
  haUiTokens,
  loadIntegrationOptionsFlow,
  renderAboutView,
  renderCommandPalette,
  renderConfigView,
  renderConnectionPulse,
  renderEmptyState,
  renderGlassModal,
  renderHaNav,
  renderHaTopBar,
  renderHeroCard,
  renderSkeletonCards,
  renderStatusPill,
  renderThemeSwitcher,
  renderToast,
  haChatStyles,
  haQuotaStatsStyles,
  isFlowDirty,
  navigateToHaPath,
  ScrollChromeController,
  SilentRefreshController,
  submitIntegrationOptionsFlow,
  syncPanelUrl,
} from "@faserf/ha-ui";
import { type PoolFilter, type PoolSort } from "./accounts-tab";
import { ENABLE_BUILTIN_CHAT, renderChatTab } from "./chat-tab";
import { renderClusterTab } from "./cluster-tab";
import { renderOverviewTab } from "./overview-tab";
import { renderQuotaPoolTab, type QuotaPoolSubTab } from "./quota-pool-tab";
import { type UsageSummary } from "./quotanap-tab";
import { renderRemoteChatTab } from "./remote-chat-tab";
import type { AgyInstance, AgySnapshot, HassLike, QuotaNapStatus } from "./types";

type TabId = "chat" | "overview" | "cluster" | "quotapool" | "scrum" | "diagnostics" | "system";

@customElement("agy-headless-panel")
export class AgyHeadlessPanel extends LitElement {
  static styles = [
    haUiTokens,
    haPanelShellStyles,
    haUiPrimitiveStyles,
    haControlStyles,
    haCommandPaletteStyles,
    haAboutStyles,
    haConfigStyles,
    haQuotaStatsStyles,
    ...haChatStyles,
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
      .instance-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 10px;
        margin-bottom: 8px;
      }
      .pool-card.is-active {
        border-color: color-mix(in srgb, var(--accent) 45%, var(--ha-ui-glass-border));
      }
      .pool-card.is-banned {
        opacity: 0.78;
      }
      .pool-card-head {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .pool-email {
        font-size: 0.9rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pool-pills {
        display: flex;
        gap: 5px;
        align-items: center;
        flex-wrap: wrap;
      }
      .pool-card-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--ha-ui-glass-border);
      }
      .ha-topbar-right {
        flex-shrink: 0;
        flex-wrap: nowrap;
        gap: 2px;
      }
      .ha-theme-pills {
        flex-wrap: nowrap;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .desktop-theme-wrap {
        display: none;
      }
      .mobile-theme-btn {
        display: inline-flex;
      }
      @media (min-width: 720px) {
        .desktop-theme-wrap {
          display: inline-flex;
        }
        .mobile-theme-btn {
          display: none;
        }
      }
      @media (max-width: 519px) {
        .pulse-wrap {
          display: inline-flex;
          align-items: center;
          font-size: 0;
        }
      }
    `,
  ];

  @property({ attribute: false }) public hass?: HassLike;
  @state() private _tab: TabId = "overview";
  @state() private _quotaSubTab: QuotaPoolSubTab = "pool";
  @state() private _sysTab: "config" | "about" = "config";
  @state() private _selectedEntryId = "";
  @state() private _sessions: HaChatSessionItem[] = [];
  @state() private _activeSessionId = "";
  @state() private _sessionSearch = "";
  @state() private _sessionsLoading = false;
  @state() private _sessionsTotal = 0;
  @state() private _sessionsEmptyCount = 0;
  @state() private _showEmptySessions = false;
  @state() private _collapsedGroups: Set<string> = new Set();
  @state() private _historyLoading = false;
  @state() private _readOnlyActive = false;
  @state() private _cleanupOpen = false;
  @state() private _cleanupBusy = false;
  @state() private _cleanupIngestPgvector = false;
  @state() private _cleanupResult = "";
  private _searchTimer?: number;
  @state() private _usage: UsageSummary | null = null;
  @state() private _switchingEmail = "";
  @state() private _modelsInfo: Record<string, unknown> = {};
  @state() private _settingsInfo: Record<string, unknown> = {};
  @state() private _cmdOpen = false;
  @state() private _cmdQuery = "";
  @state() private _oauthOpen = false;
  @state() private _oauthStatus = "";
  @state() private _oauthUrl = "";
  @state() private _oauthCode = "";
  @state() private _oauthError = "";
  @state() private _oauthBusy = false;
  private _scrollChrome?: ScrollChromeController;
  private _silentRefresh?: SilentRefreshController;
  private readonly _onKeyDown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      this._cmdOpen = !this._cmdOpen;
      this._cmdQuery = "";
    }
  };
  @state() private _about: AboutViewState = {
    subTab: "overview",
    readmeSectionId: repoMeta.readmeSections[0]?.id ?? "overview",
  };
  @state() private _cfg: ConfigViewState = { values: {} };
  @state() private _snap?: AgySnapshot;
  @state() private _quotanap?: QuotaNapStatus;
  @state() private _quotanapLoading = false;
  @state() private _chatDraft = "";
  @state() private _chatSending = false;
  @state() private _messages: HaChatMessage[] = [];
  @state() private _busy = false;
  @state() private _msg = "";
  @state() private _err = "";
  @state() private _poolFilter: PoolFilter = "all";
  @state() private _poolSort: PoolSort = "priority";
  @state() private _poolQuery = "";

  private get _activeInst(): AgyInstance | undefined {
    const list = this._snap?.instances ?? [];
    if (!list.length) return undefined;
    return list.find((i) => i.entry_id === this._selectedEntryId) ?? list[0];
  }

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

  private async _saveConfig(overrideValues?: Record<string, unknown>): Promise<void> {
    const flowId = this._cfg.flow?.flow_id;
    if (!this.hass || !flowId) return;
    this._cfg = { ...this._cfg, saving: true, error: "", savedMsg: "" };
    try {
      const next = await submitIntegrationOptionsFlow(
        this.hass as any,
        flowId,
        overrideValues ?? this._cfg.values,
      );
      if (next.type === "form" || next.type === "menu") {
        const hist = [...(this._cfg.stepHistory ?? []), next.step_id || next.type];
        this._cfg = {
          ...this._cfg,
          saving: false,
          flow: next,
          stepHistory: hist,
          values: next.type === "form" ? extractFlowValues(next) : this._cfg.values,
        };
      } else {
        this._cfg = { ...this._cfg, saving: false, flow: next, savedMsg: "Options saved." };
      }
    } catch (err) {
      this._cfg = { ...this._cfg, saving: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  private async _runCleanup(dryRun: boolean): Promise<void> {
    if (!this.hass || !this._selectedEntryId) return;
    this._cleanupBusy = true;
    this._cleanupResult = dryRun ? "Previewing…" : "Cleaning…";
    try {
      const res = await this.hass.callWS<Record<string, unknown>>({
        type: "agy_headless/cleanup_sessions",
        entry_id: this._selectedEntryId,
        dry_run: dryRun,
        older_than_days: 7,
        delete_spam: true,
        delete_archived_repos: true,
        include_desktop_store: true,
        ingest_to_pgvector: this._cleanupIngestPgvector,
        require_ingest_success: true,
      });
      const matched = Number(res?.matched ?? 0);
      const deleted = Number(res?.deleted ?? 0);
      const ingested = Number(res?.ingested ?? 0);
      const by = (res?.by_reason ?? {}) as Record<string, number>;
      this._cleanupResult = dryRun
        ? `Preview: ${matched} matched (spam=${by.spam ?? 0}, >7d=${by.expired ?? 0}, archived=${by.archived_repo ?? 0})`
        : `Deleted ${deleted} (ingested=${ingested}, spam=${by.spam ?? 0}, >7d=${by.expired ?? 0}, archived=${by.archived_repo ?? 0})`;
      if (!dryRun) void this._loadSessions();
    } catch (err) {
      this._cleanupResult = `Error: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._cleanupBusy = false;
    }
  }

  private async _reloadEntry(entryId: string): Promise<void> {
    if (!this.hass) return;
    this._cfg = { ...this._cfg, reloadingEntry: true, error: "" };
    try {
      await reloadIntegrationConfigEntry(this.hass as any, entryId);
      await this._loadConfig(entryId);
    } catch (err) {
      this._cfg = { ...this._cfg, error: err instanceof Error ? err.message : String(err) };
    } finally {
      this._cfg = { ...this._cfg, reloadingEntry: false };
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

  @state() private _preferredEntryId?: string;

  connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute("data-faserf-eco", "ha");
    globalThis.window?.addEventListener("keydown", this._onKeyDown);
    const initial = resolveInitialPanelRoute(repoMeta.panelConfig);
    if (initial.tab === "system") {
      this._tab = "system";
      this._sysTab = initial.sysTab;
      this._preferredEntryId = initial.entryId;
    }
    this._scrollChrome = new ScrollChromeController(this);
    this._scrollChrome.attach();
    this._silentRefresh = new SilentRefreshController({
      intervalMs: 60_000,
      load: async (silent) => {
        if (!this.hass) return;
        await this._load(silent);
      },
      onStateChange: () => this.requestUpdate(),
    });
    this._silentRefresh.start();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    globalThis.window?.removeEventListener("keydown", this._onKeyDown);
    this._scrollChrome?.detach();
    this._silentRefresh?.stop();
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading) {
      void this._loadConfig(this._preferredEntryId);
    }
    if (changed.has("hass") && this.hass && !this._snap && !this._busy) {
      void this._load(false);
    }
  }

  private async _load(silent = false): Promise<void> {
    if (!this.hass) return;
    if (!silent) this._busy = true;
    this._err = "";
    try {
      this._snap = await this.hass.callWS<AgySnapshot>({ type: "agy_headless/snapshot" });
      if (!this._selectedEntryId && this._snap.instances.length) {
        this._selectedEntryId = this._snap.instances[0].entry_id;
      }
      if (this._tab === "quotapool") {
        void this._loadQuotaNap("status");
        void this._loadUsage();
      }
      if (ENABLE_BUILTIN_CHAT && this._tab === "chat" && !this._sessions.length) void this._loadSessions();
    } catch (err) {
      if (!silent) this._err = `Failed to load snapshot: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      if (!silent) this._busy = false;
    }
  }

  private async _loadSessions(queryOverride?: string): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    this._sessionsLoading = true;
    try {
      const q = (queryOverride ?? this._sessionSearch).trim();
      const res = await this.hass.callWS<{
        ok?: boolean;
        sessions?: Array<Record<string, unknown>>;
        total?: number;
        empty_count?: number;
        models?: Record<string, unknown>;
        settings?: Record<string, unknown>;
      }>({
        type: "agy_headless/sessions",
        entry_id: inst.entry_id,
        include_empty: this._showEmptySessions,
        limit: 200,
        ...(q ? { q } : {}),
      });
      const list = Array.isArray(res?.sessions) ? res.sessions : [];
      this._sessionsTotal = Number(res?.total ?? list.length);
      this._sessionsEmptyCount = Number(res?.empty_count ?? 0);
      this._sessions = list.map((s, idx) => ({
        id: String(s.id || s.session_id || s.sessionId || `s-${idx}`),
        title: String(s.title || s.name || `Chat ${idx + 1}`),
        subtitle: String(s.subtitle || s.summary || s.cwd || s.project || ""),
        group: String(s.group || s.project || "CLI Project"),
        stepCount: typeof s.step_count === "number" ? s.step_count : undefined,
        readOnly: Boolean(s.read_only),
        source: s.source ? String(s.source) : undefined,
        meta: s.updated_at ? String(s.updated_at).slice(5, 16).replace("T", " ") : undefined,
        pinned: Boolean(s.pinned),
      }));
      if (res?.models) this._modelsInfo = res.models;
      if (res?.settings) this._settingsInfo = res.settings;
    } catch {
      this._sessions = [];
    } finally {
      this._sessionsLoading = false;
    }
  }

  private async _selectSession(id: string): Promise<void> {
    this._activeSessionId = id;
    const inst = this._activeInst;
    if (!this.hass || !inst || !id) {
      this._messages = [];
      this._readOnlyActive = false;
      return;
    }
    const meta = this._sessions.find((s) => s.id === id);
    this._readOnlyActive = Boolean(meta?.readOnly);
    this._historyLoading = true;
    this._messages = [];
    try {
      const res = await this.hass.callWS<{
        ok?: boolean;
        read_only?: boolean;
        messages?: HaChatMessage[];
      }>({
        type: "agy_headless/session_history",
        entry_id: inst.entry_id,
        session_id: id,
        limit: 200,
      });
      this._readOnlyActive = Boolean(res?.read_only ?? meta?.readOnly);
      this._messages = Array.isArray(res?.messages) ? res.messages : [];
    } catch (err) {
      this._err = `Failed to load chat history: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._historyLoading = false;
    }
  }

  private _onSessionSearchChange(q: string): void {
    this._sessionSearch = q;
    if (this._searchTimer) globalThis.clearTimeout(this._searchTimer);
    this._searchTimer = globalThis.setTimeout(() => void this._loadSessions(q), 250) as unknown as number;
  }

  private _toggleGroup(group: string): void {
    const next = new Set(this._collapsedGroups);
    if (next.has(group)) next.delete(group);
    else next.add(group);
    this._collapsedGroups = next;
  }

  private async _sessionAction(action: "pin" | "rename" | "delete", sessionId: string, extra?: { pinned?: boolean; title?: string }): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    if (action === "delete" && !globalThis.confirm?.("Delete this conversation?")) return;
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string }>({
        type: "agy_headless/session_action",
        entry_id: inst.entry_id,
        action,
        session_id: sessionId,
        ...extra,
      });
      if (res?.ok) {
        if (action === "delete" && this._activeSessionId === sessionId) {
          this._activeSessionId = "";
          this._messages = [];
        }
        await this._loadSessions();
      } else {
        this._err = res?.error || `Session ${action} failed.`;
      }
    } catch (err) {
      this._err = err instanceof Error ? err.message : String(err);
    }
  }

  private async _switchAccount(email: string): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst || !email || this._switchingEmail) return;
    this._switchingEmail = email;
    this._err = "";
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string }>({
        type: "agy_headless/switch_account",
        entry_id: inst.entry_id,
        account: email,
      });
      if (res?.ok) {
        this._msg = `Switched active account to ${email}`;
        await this._load(true);
      } else {
        this._err = `Switch failed: ${res?.error || "unknown error"}`;
      }
    } catch (err) {
      this._err = `Switch failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._switchingEmail = "";
    }
  }

  private async _logoutAccount(email: string): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst || !email) return;
    if (!globalThis.confirm?.(`Remove Google account ${email} from ${inst.name}?`)) return;
    this._switchingEmail = email;
    this._err = "";
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string }>({
        type: "agy_headless/logout_account",
        entry_id: inst.entry_id,
        account: email,
      });
      if (res?.ok) {
        this._msg = `Removed account ${email}`;
        await this._load(true);
      } else {
        this._err = `Remove failed: ${res?.error || "unknown error"}`;
      }
    } catch (err) {
      this._err = `Remove failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._switchingEmail = "";
    }
  }

  private async _forceUpdateAgy(): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    this._busy = true;
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string }>({
        type: "agy_headless/update_settings",
        entry_id: inst.entry_id,
        action: "force_update",
      });
      if (res?.ok) this._msg = "Antigravity CLI update triggered.";
      else this._err = res?.error || "CLI update failed.";
    } catch (err) {
      this._err = err instanceof Error ? err.message : String(err);
    } finally {
      this._busy = false;
    }
  }

  private async _updateRuntimeSetting(updates: Record<string, unknown>): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string }>({
        type: "agy_headless/update_settings",
        entry_id: inst.entry_id,
        updates,
      });
      if (res?.ok) this._msg = "Runtime setting saved.";
      else this._err = res?.error || "Failed to update setting.";
    } catch (err) {
      this._err = err instanceof Error ? err.message : String(err);
    }
  }

  private async _loadUsage(): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    try {
      const res = await this.hass.callWS<{ ok?: boolean; summary?: UsageSummary }>({
        type: "agy_headless/usage",
        entry_id: inst.entry_id,
      });
      if (res?.summary) this._usage = res.summary;
    } catch {
      // keep previous usage snapshot
    }
  }

  private _exportUsage(): void {
    const blob = new Blob([JSON.stringify(this._usage ?? {}, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `antigravity-usage-${this._activeInst?.name || "node"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private async _openOAuthModal(): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    this._oauthOpen = true;
    this._oauthError = "";
    this._oauthUrl = "";
    this._oauthCode = "";
    this._oauthStatus = "Generating Google OAuth sign-in link…";
    this._oauthBusy = true;
    try {
      const res = await this.hass.callWS<{ ok?: boolean; url?: string; error?: string; status?: string }>({
        type: "agy_headless/oauth_login",
        action: "start",
        entry_id: inst.entry_id,
      });
      if (res?.url) {
        this._oauthUrl = res.url;
        this._oauthStatus = "Open the link below, sign in, and paste the code or callback URL.";
      } else {
        this._oauthError = res?.error || "Could not generate Google OAuth URL.";
        this._oauthStatus = "";
      }
    } catch (err) {
      this._oauthError = err instanceof Error ? err.message : String(err);
      this._oauthStatus = "";
    } finally {
      this._oauthBusy = false;
    }
  }

  private async _submitOAuthCode(): Promise<void> {
    const inst = this._activeInst;
    const code = this._oauthCode.trim();
    if (!this.hass || !inst || !code) return;
    this._oauthBusy = true;
    this._oauthError = "";
    try {
      const res = await this.hass.callWS<{ ok?: boolean; error?: string; status?: string }>({
        type: "agy_headless/oauth_login",
        action: "code",
        code,
        entry_id: inst.entry_id,
      });
      if (res?.ok) {
        this._oauthOpen = false;
        this._msg = "Google account linked successfully.";
        await this._load(true);
      } else {
        this._oauthError = res?.error || "Verification failed.";
      }
    } catch (err) {
      this._oauthError = err instanceof Error ? err.message : String(err);
    } finally {
      this._oauthBusy = false;
    }
  }

  private async _loadQuotaNap(action: "status" | "poll" | "checkpoint" | "resume"): Promise<void> {
    const inst = this._activeInst;
    if (!this.hass || !inst) return;
    this._quotanapLoading = true;
    try {
      const res = await this.hass.callWS<QuotaNapStatus & { status?: QuotaNapStatus }>({
        type: "agy_headless/quotanap_action",
        action,
        entry_id: inst.entry_id,
      });
      this._quotanap = res.status ? { ...res.status, offline: res.offline, error: res.error } : res;
      if (action === "checkpoint") this._msg = "QuotaNap checkpoint saved.";
      if (action === "poll") this._msg = "QuotaNap poll completed.";
    } catch (err) {
      this._err = err instanceof Error ? err.message : String(err);
    } finally {
      this._quotanapLoading = false;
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
    const inst = this._activeInst;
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
      const summary = this._activeInst?.last_task_summary;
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

  private _renderInstanceSwitcher() {
    const list = this._snap?.instances ?? [];
    if (list.length <= 1) return nothing;
    return html`
      <div class="instance-bar" role="tablist" aria-label="Fleet Instances">
        ${list.map(
          (i) => html`
            <button
              class="ha-chip ${this._activeInst?.entry_id === i.entry_id ? "active" : ""}"
              @click=${() => {
                this._selectedEntryId = i.entry_id;
                if (this._tab === "quotapool") void this._loadQuotaNap("status");
              }}
            >
              ${i.healthy ? "●" : "○"} ${i.name}
            </button>
          `,
        )}
      </div>
    `;
  }

  private _cycleTheme(): void {
    const current = getStoredFaserfTheme();
    const idx = FASERF_THEMES.findIndex((t) => t.id === current);
    const next = FASERF_THEMES[(idx + 1) % FASERF_THEMES.length];
    if (next) {
      setStoredFaserfTheme(next.id, this);
      this.requestUpdate();
    }
  }

  private async _clusterSyncTokens(): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      const res = await this.hass.callWS<{ ok?: boolean; imported?: string[]; errors?: Record<string, string> }>({
        type: "agy_headless/cluster_sync_tokens",
      });
      const imp = res?.imported?.length ?? 0;
      const errCnt = Object.keys(res?.errors ?? {}).length;
      if (errCnt > 0 && !res?.ok) {
        this._err = `Token sync failed on ${errCnt} node(s).`;
      } else {
        this._msg = `Cluster sync complete (${imp} token update(s)${errCnt ? `, ${errCnt} warning(s)` : ""}).`;
      }
      await this._load(true);
    } catch (err) {
      this._err = `Cluster sync failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _clusterRebalance(): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      const res = await this.hass.callWS<{ ok?: boolean; switched?: Array<{ node: string; to: string }>; errors?: Record<string, string> }>({
        type: "agy_headless/cluster_rebalance",
      });
      const sw = res?.switched?.length ?? 0;
      const errCnt = Object.keys(res?.errors ?? {}).length;
      if (errCnt > 0) {
        this._err = `Rebalance finished with ${errCnt} error(s) (${sw} switched).`;
      } else {
        this._msg = sw > 0 ? `Rebalanced ${sw} node(s).` : "Cluster already optimally balanced.";
      }
      await this._load(true);
    } catch (err) {
      this._err = `Rebalance failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _clusterSwitchNode(entryId: string): Promise<void> {
    if (!this.hass) return;
    this._busy = true;
    this._err = "";
    try {
      await this.hass.callService("agy_headless", "switch_account", { entry_id: entryId });
      this._msg = "Account switch requested.";
      await this._load(true);
    } catch (err) {
      this._err = `Switch failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private _renderOverview() {
    return renderOverviewTab({
      loaded: Boolean(this._snap),
      instance: this._activeInst,
      busy: this._busy,
      modelsInfo: this._modelsInfo,
      nodeCount: this._snap?.instances.length ?? 0,
      onOpenChat: () => (this._tab = "chat"),
      onOpenPool: () => {
        this._tab = "quotapool";
        this._quotaSubTab = "pool";
        void this._loadQuotaNap("status");
      },
      onOpenCluster: () => (this._tab = "cluster"),
      onRefreshQuota: (entryId) => void this._refreshQuota(entryId),
      onSyncModels: () => void this._loadSessions(),
      onForceUpdate: () => void this._forceUpdateAgy(),
      onModeChange: (mode) => void this._updateRuntimeSetting({ mode }),
    });
  }

  private _renderDiagnostics() {
    const inst = this._activeInst;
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
    const inst = this._activeInst;
    const fleet = this._snap?.fleet;
    const clusterAlertCount =
      (fleet?.auth_error_nodes?.length ?? 0) +
      Math.max(0, (fleet?.nodes_total ?? 0) - (fleet?.nodes_online ?? 0));
    const tabs: HaNavItem<"overview" | "cluster" | "chat" | "quotapool" | "scrum" | "diagnostics">[] = [
      { id: "overview", label: "Overview", shortLabel: "Home", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>` },
      { id: "cluster", label: "Cluster", shortLabel: "Fleet", badge: clusterAlertCount > 0 ? clusterAlertCount : undefined, icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3h2v-3h2v3h2v2h-2v2h-2v-2h-2v-2z"/></svg>` },
      { id: "chat", label: "Remote", shortLabel: "Chat", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>` },
      { id: "quotapool", label: "Quota & Pool", shortLabel: "Quota", badge: inst?.healthy_accounts ?? undefined, icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>` },
      { id: "scrum", label: "Scrum", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>` },
      { id: "diagnostics", label: "Logs", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>` },
    ];
    const icon = svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`;
    const actions = html`
      ${inst ? html`<span class="pulse-wrap">${renderConnectionPulse(inst.healthy, inst.healthy ? "Online" : "Offline")}</span>` : nothing}
      <button class="ha-icon-btn" title="Quick Search (Ctrl+K)" aria-label="Command Palette" @click=${() => { this._cmdOpen = true; this._cmdQuery = ""; }}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      </button>
      <span class="desktop-theme-wrap">${renderThemeSwitcher(this)}</span>
      <button class="ha-icon-btn mobile-theme-btn" title="Switch Theme" aria-label="Switch Theme" @click=${() => this._cycleTheme()}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      </button>
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
    return html`
      ${renderHaTopBar({
        host: this,
        title: "Antigravity",
        icon,
        actions,
        showBack: this._tab !== "overview",
        onBack: () => (this._tab = "overview"),
      })}
      <div class="ha-content">
        ${this._renderInstanceSwitcher()}
        ${this._tab === "overview"
          ? this._renderOverview()
          : this._tab === "cluster"
            ? renderClusterTab({
                loaded: Boolean(this._snap),
                instances: this._snap?.instances ?? [],
                fleet: this._snap?.fleet,
                busy: this._busy,
                onSyncTokens: () => void this._clusterSyncTokens(),
                onRebalance: () => void this._clusterRebalance(),
                onRefreshNode: (entryId) => void this._refreshQuota(entryId),
                onSwitchNode: (entryId) => void this._clusterSwitchNode(entryId),
                onSelectNode: (entryId) => {
                  this._selectedEntryId = entryId;
                  this._tab = "quotapool";
                  this._quotaSubTab = "pool";
                  void this._loadQuotaNap("status");
                },
              })
            : this._tab === "chat"
            ? ENABLE_BUILTIN_CHAT
              ? renderChatTab({
                  instance: inst,
                  sessions: this._sessions,
                  activeSessionId: this._activeSessionId,
                  sessionSearch: this._sessionSearch,
                  totalSessions: this._sessionsTotal,
                  emptyCount: this._sessionsEmptyCount,
                  showEmpty: this._showEmptySessions,
                  collapsedGroups: this._collapsedGroups,
                  loadingSessions: this._sessionsLoading,
                  loadingHistory: this._historyLoading,
                  readOnlyActive: this._readOnlyActive,
                  onToggleEmpty: (show) => {
                    this._showEmptySessions = show;
                    void this._loadSessions();
                  },
                  onToggleGroup: (g) => this._toggleGroup(g),
                  onSearchChange: (q) => this._onSessionSearchChange(q),
                  onSelectSession: (id) => void this._selectSession(id),
                  onNewSession: () => {
                    this._activeSessionId = "";
                    this._readOnlyActive = false;
                    this._messages = [];
                  },
                  onMobileBack: () => (this._activeSessionId = ""),
                  onPinSession: (id, pinned) => void this._sessionAction("pin", id, { pinned }),
                  onRenameSession: (id, currentTitle) => {
                    const title = globalThis.prompt?.("Rename conversation", currentTitle)?.trim();
                    if (title && title !== currentTitle) void this._sessionAction("rename", id, { title });
                  },
                  onDeleteSession: (id) => void this._sessionAction("delete", id),
                  messages: this._messages,
                  draft: this._chatDraft,
                  sending: this._chatSending,
                  onDraftChange: (v) => (this._chatDraft = v),
                  onSend: () => void this._sendPrompt(),
                  cleanupOpen: this._cleanupOpen,
                  cleanupBusy: this._cleanupBusy,
                  cleanupIngestPgvector: this._cleanupIngestPgvector,
                  cleanupResult: this._cleanupResult,
                  onToggleCleanup: () => (this._cleanupOpen = !this._cleanupOpen),
                  onToggleCleanupIngest: (v) => (this._cleanupIngestPgvector = v),
                  onRunCleanup: (dry) => void this._runCleanup(dry),
                  cliVersion: inst?.version,
                })
              : renderRemoteChatTab({
                  instance: inst,
                  cliVersion: inst?.version,
                  onCopyUrl: (url) => {
                    void navigator.clipboard?.writeText(url);
                    this._msg = "Remote link copied.";
                  },
                })
            : this._tab === "quotapool"
              ? renderQuotaPoolTab({
                  instance: inst,
                  fleet: this._snap?.fleet,
                  loaded: Boolean(this._snap),
                  subTab: this._quotaSubTab,
                  onSubTabChange: (t) => {
                    this._quotaSubTab = t;
                    if (t === "usage") {
                      void this._loadQuotaNap("status");
                      void this._loadUsage();
                    }
                  },
                  status: this._quotanap,
                  usage: this._usage,
                  quotanapLoading: this._quotanapLoading,
                  busy: this._busy,
                  filter: this._poolFilter,
                  sort: this._poolSort,
                  query: this._poolQuery,
                  switchingEmail: this._switchingEmail,
                  onFilterChange: (f) => (this._poolFilter = f),
                  onSortChange: (s) => (this._poolSort = s),
                  onQueryChange: (q) => (this._poolQuery = q),
                  onRefreshQuota: () => void this._refreshQuota(inst?.entry_id),
                  onAddAccount: () => void this._openOAuthModal(),
                  onSwitchAccount: (em) => void this._switchAccount(em),
                  onLogoutAccount: (em) => void this._logoutAccount(em),
                  onQuotaAction: (a) => void this._loadQuotaNap(a),
                  onRefreshUsage: () => void this._loadUsage(),
                  onExportUsage: () => this._exportUsage(),
                })
                : this._tab === "scrum"
                  ? html`<agy-scrum-tab .hass=${this.hass}></agy-scrum-tab>`
                  : this._tab === "diagnostics"
                    ? this._renderDiagnostics()
                    : html`
                        <div class="ha-subtabs">
                          <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                            Integration Config
                          </button>
                          <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                            About & Credits
                          </button>
                        </div>
                        ${this._sysTab === "config"
                          ? renderConfigView(
                              repoMeta.domain,
                              this._cfg,
                              (k, v) => {
                                const nextValues = { ...this._cfg.values, [k]: v };
                                this._cfg = { ...this._cfg, values: nextValues, dirty: isFlowDirty(this._cfg.initialValues, nextValues) };
                              },
                              () => void this._saveConfig(),
                              (eid) => void this._loadConfig(eid), this, {
                        meta: repoMeta,
                        hass: this.hass as any,
                        locale: (this.hass as any)?.locale?.language?.toLowerCase().startsWith("de") || (this.hass as any)?.language?.toLowerCase().startsWith("de") ? "de" : "en",
                        onToggleInfo: (key) =>
                          (this._cfg = {
                            ...this._cfg,
                            openInfoKeys: { ...this._cfg.openInfoKeys, [key]: !this._cfg.openInfoKeys?.[key] },
                          }),
                        onToggleSecret: (key) =>
                          (this._cfg = {
                            ...this._cfg,
                            revealedSecrets: { ...this._cfg.revealedSecrets, [key]: !this._cfg.revealedSecrets?.[key] },
                          }),
                        onSelectMenu: (nextStepId) => void this._saveConfig({ next_step_id: nextStepId }),
                        onBackStep: () => void this._loadConfig(this._cfg.selectedEntryId),
                        onOpenReadme: (sectionId) => {
                          this._about = { ...this._about, subTab: "readme", readmeSectionId: sectionId };
                          this._openSystem("about");
                        },
                        onReloadEntry: (eid) => void this._reloadEntry(eid),
                        onNavigateHa: (path) => navigateToHaPath(path),
                        onCopyDeepLink: (url) => { void navigator.clipboard?.writeText(url); },
                      })
                          : renderAboutView(
                              repoMeta,
                              this._about,
                              (patch) => {
                                this._about = { ...this._about, ...patch };
                                syncPanelUrl({ tab: "system", sysTab: "about", aboutSubTab: this._about.subTab, readmeSectionId: this._about.readmeSectionId });
                                if (patch.subTab === "issues" && !this._about.issues && !this._about.issuesLoading) {
                                  void this._loadIssues();
                                }
                              },
                              () => void this._loadIssues(),
                              {
                                locale: (this.hass as any)?.locale?.language?.toLowerCase().startsWith("de") || (this.hass as any)?.language?.toLowerCase().startsWith("de") ? "de" : "en",
                                onNavigateHa: (path) => navigateToHaPath(path),
                                onCopyText: (text) => { void navigator.clipboard?.writeText(text); },
                                onOpenSettings: () => this._openSystem("config"),
                              },
                            )}
                      `}
      </div>
      ${renderHaNav(
        tabs,
        this._tab === "system" ? "overview" : this._tab,
        (id) => {
          this._tab = id;
          this._scrollChrome?.reveal();
          if (id === "quotapool") {
            void this._loadQuotaNap("status");
            void this._loadUsage();
          }
          if (ENABLE_BUILTIN_CHAT && id === "chat") void this._loadSessions();
        },
        "Antigravity sections",
        {
          active: this._tab === "system",
          label: "Config & About",
          onClick: () => {
            this._scrollChrome?.reveal();
            this._openSystem(this._sysTab);
          },
        },
      )}
      ${this._oauthOpen
        ? renderGlassModal({
            open: true,
            title: "Sign in with Google",
            onClose: () => (this._oauthOpen = false),
            body: html`
              <div style="display:flex;flex-direction:column;gap:12px">
                ${this._oauthStatus ? html`<div style="font-size:0.86rem;color:var(--muted)">${this._oauthStatus}</div>` : nothing}
                ${this._oauthError
                  ? html`
                      <div style="font-size:0.84rem;color:var(--neg)">${this._oauthError}</div>
                      <div>
                        <button class="ha-ui-btn" ?disabled=${this._oauthBusy} @click=${() => void this._openOAuthModal()}>
                          Retry
                        </button>
                      </div>
                    `
                  : nothing}
                ${this._oauthUrl
                  ? html`<a class="ha-ui-btn primary" href=${this._oauthUrl} target="_blank" rel="noopener noreferrer">Open Google Sign-In ↗</a>`
                  : nothing}
                <input
                  type="text"
                  class="ha-ui-btn"
                  style="width:100%;text-align:left;font-weight:400"
                  placeholder="Paste authorization code or callback URL…"
                  .value=${this._oauthCode}
                  @input=${(e: Event) => (this._oauthCode = (e.target as HTMLInputElement).value)}
                />
                <div style="display:flex;justify-content:flex-end;gap:8px">
                  <button class="ha-ui-btn" @click=${() => (this._oauthOpen = false)}>Cancel</button>
                  <button class="ha-ui-btn primary" ?disabled=${this._oauthBusy || !this._oauthCode.trim()} @click=${() => void this._submitOAuthCode()}>Verify & Link</button>
                </div>
              </div>
            `,
          })
        : nothing}
      ${renderCommandPalette({
        open: this._cmdOpen,
        query: this._cmdQuery,
        onQuery: (q) => (this._cmdQuery = q),
        onClose: () => (this._cmdOpen = false),
        items: [
          { id: "tab-overview", title: "Overview", group: "Navigate", run: () => (this._tab = "overview") },
          { id: "tab-cluster", title: "Cluster Fleet Overview", group: "Navigate", run: () => (this._tab = "cluster") },
          { id: "tab-chat", title: "Remote Chat & App Downloads", group: "Navigate", run: () => { this._tab = "chat"; if (ENABLE_BUILTIN_CHAT) void this._loadSessions(); } },
          { id: "tab-accounts", title: "Quota & Pool — Accounts", group: "Navigate", run: () => { this._tab = "quotapool"; this._quotaSubTab = "pool"; void this._loadQuotaNap("status"); } },
          { id: "tab-quotanap", title: "Quota & Pool — Guardrails & Usage", group: "Navigate", run: () => { this._tab = "quotapool"; this._quotaSubTab = "usage"; void this._loadQuotaNap("status"); void this._loadUsage(); } },
          { id: "tab-scrum", title: "Scrum Board", group: "Navigate", run: () => (this._tab = "scrum") },
          { id: "act-sync-tokens", title: "Sync Cluster Tokens", group: "Action", run: () => void this._clusterSyncTokens() },
          { id: "act-rebalance", title: "Rebalance Cluster Accounts", group: "Action", run: () => void this._clusterRebalance() },
          { id: "act-refresh", title: "Refresh Account Pool", group: "Action", run: () => void this._refreshQuota(inst?.entry_id) },
          { id: "act-oauth", title: "Add Google Account (OAuth)", group: "Action", run: () => void this._openOAuthModal() },
          { id: "act-poll", title: "Poll QuotaNap Now", group: "Action", run: () => void this._loadQuotaNap("poll") },
          { id: "act-update", title: "Force Update agy CLI", group: "Action", run: () => void this._forceUpdateAgy() },
        ] satisfies CommandPaletteItem[],
      })}
      ${renderToast(this._err || this._msg, this._err ? "err" : "ok", undefined, undefined, () => {
        this._err = "";
        this._msg = "";
      })}
    `;
  }
}
