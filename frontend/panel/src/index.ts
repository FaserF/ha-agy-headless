import { LitElement } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./scrum-tab";
import repoMeta from "virtual:ha-repo-meta";
import {
  FASERF_THEMES,
  ScrollChromeController,
  SilentRefreshController,
  getStoredFaserfTheme,
  resolveInitialPanelRoute,
  setStoredFaserfTheme,
  syncPanelUrl,
  type AboutViewState,
  type ConfigViewState,
  type HaChatMessage,
  type HaChatSessionItem,
} from "@faserf/ha-ui";
import {
  checkOsUpdates,
  forceQuotaProbe,
  installOsUpdates,
  loadAdminSettings,
  loadProvidersStatus,
  recheckTos,
  refreshAllNodes,
  refreshNode,
  renameNode,
  runAdminAction,
  saveAdminSettings,
  setBusyAction,
  setAccountTier,
  setNodePriority,
  skipOsUpdates,
  syncProviders,
  type NormalizedAdminSettings,
} from "./admin-actions";
import { ToastTimer, type ActionProgressState } from "./busy-progress";
import { subscribeState } from "./panel-state-sub";
import { type PoolFilter, type PoolSort } from "./accounts-tab";
import { type ChatSubTab } from "./chat-tab";
import { type CommandCenterTriageFilter } from "./command-center-tab";
import { type FleetSessionCounts, type FleetSessionItem, type SessionSource } from "./types";
import {
  clusterRebalance,
  clusterSwitchNode,
  clusterSyncTokens,
  loadConfig,
  loadIssues,
  loadSnapshot,
  reloadEntry,
  runCleanup,
  saveConfig,
} from "./panel-actions";
import { renderPanel } from "./panel-render";
import {
  answerFleetSession,
  compactSession,
  emptyFleetCounts,
  exportUsage,
  fleetSessionLifecycle,
  forceUpdateAgy,
  loadFleetSessions,
  loadQuotaNap,
  loadSessions,
  loadUsage,
  logoutAccount,
  openOAuthModal,
  refreshQuota,
  restartInstance,
  selectSession,
  sendPrompt,
  sessionAction,
  submitOAuthCode,
  subscribeFleet,
  switchAccount,
  updateRuntimeSetting,
} from "./panel-session-actions";
import { panelStyles } from "./panel-styles";
import { type QuotaPoolSubTab } from "./quota-pool-tab";
import { type UsageSummary } from "./quotanap-tab";
import type { AgyInstance, AgySnapshot, HassLike, QuotaNapStatus } from "./types";

type TabId = "chat" | "overview" | "cluster" | "quotapool" | "scrum" | "admin" | "diagnostics" | "system";

@customElement("agy-headless-panel")
export class AgyHeadlessPanel extends LitElement {
  static styles = panelStyles;

  @property({ attribute: false }) public hass?: HassLike;
  @state() private _tab: TabId = "overview";
  @state() private _chatSubTab: ChatSubTab = "fleet";
  @state() private _fleetSessions: FleetSessionItem[] = [];
  @state() private _fleetCounts: FleetSessionCounts = emptyFleetCounts();
  @state() private _fleetLoading = false;
  @state() private _fleetTriageFilter: CommandCenterTriageFilter = "all";
  @state() private _fleetSourceFilter: "all" | SessionSource = "all";
  @state() private _fleetNodeFilter = "";
  @state() private _expandedSwarms: Set<string> = new Set();
  @state() private _dictating = false;
  private _fleetUnsub?: () => void;
  private _stateUnsub?: () => void;
  private _fleetSubscribing = false;
  private _stateSubscribing = false;
  private _initialLoadAttempted = false;
  private _disposed = false;
  private _toastTimer = new ToastTimer();
  private _busyTimer?: ReturnType<typeof setInterval>;
  @state() private _busyAction: (ActionProgressState & { startedAt: number }) | null = null;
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
  private _speechRec?: any;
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
  @state() private _preferredEntryId?: string;
  @state() private _snap?: AgySnapshot;
  @state() private _quotanap?: QuotaNapStatus;
  @state() private _quotanapLoading = false;
  @state() private _chatDraft = "";
  @state() private _chatSending = false;
  @state() private _messages: HaChatMessage[] = [];
  @state() private _busy = false;
  @state() private _msg = "";
  @state() private _err = "";
  @state() private _toastTone: "info" | "ok" | "warn" | "err" = "ok";
  @state() private _poolFilter: PoolFilter = "all";
  @state() private _poolSort: PoolSort = "priority";
  @state() private _poolQuery = "";
  @state() private _adminSettings: NormalizedAdminSettings | null = null;
  @state() private _providersStatus: Record<string, any> | null = null;
  @state() private _adminLoading = false;
  @state() private _adminSaving = false;
  @state() private _adminError = "";
  @state() private _adminRenameDraft = "";
  @state() private _adminCliJson = "{}";
  @state() private _adminMcpName = "";
  @state() private _adminMcpType: "http" | "stdio" = "http";
  @state() private _adminMcpTarget = "";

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

  private _loadConfig(entryId?: string): Promise<void> { return loadConfig(this, entryId); }
  private _saveConfig(overrideValues?: Record<string, unknown>): Promise<void> { return saveConfig(this, overrideValues); }
  private _runCleanup(dryRun: boolean): Promise<void> { return runCleanup(this, dryRun); }
  private _reloadEntry(entryId: string): Promise<void> { return reloadEntry(this, entryId); }
  private _loadIssues(): Promise<void> { return loadIssues(this); }

  connectedCallback(): void {
    super.connectedCallback();
    this._disposed = false;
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
    this._disposed = true;
    globalThis.window?.removeEventListener("keydown", this._onKeyDown);
    if (this._searchTimer) {
      globalThis.clearTimeout(this._searchTimer);
      this._searchTimer = undefined;
    }
    this._scrollChrome?.detach();
    this._silentRefresh?.stop();
    try { this._speechRec?.abort?.(); } catch { /* noop */ }
    this._speechRec = undefined;
    this._fleetUnsub?.();
    this._fleetUnsub = undefined;
    this._stateUnsub?.();
    this._stateUnsub = undefined;
    this._toastTimer.clear();
    setBusyAction(this, null);
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading) {
      void this._loadConfig(this._preferredEntryId);
    }
    if (changed.has("hass") && this.hass && !this._initialLoadAttempted && !this._snap && !this._busy) {
      this._initialLoadAttempted = true;
      void this._load(false);
      void this._loadFleetSessions();
      void subscribeFleet(this);
      void subscribeState(this);
    }
  }

  private _showToast(msg: string, tone: "info" | "ok" | "warn" | "err" = "ok"): void {
    this._toastTone = tone;
    if (tone === "err") { this._err = msg; this._msg = ""; }
    else { this._msg = msg; this._err = ""; }
    this._toastTimer.show(() => { this._msg = ""; this._err = ""; this._toastTone = "ok"; }, undefined, tone);
  }
  private _setBusyAction(a: { label: string; detail?: string; step?: number; totalSteps?: number; tone?: "info" | "ok" | "warn" | "err" } | null): void { setBusyAction(this, a); }

  private _load(silent = false): Promise<void> { return loadSnapshot(this, silent); }
  private _loadFleetSessions(): Promise<void> { return loadFleetSessions(this); }
  private _answerFleet(s: FleetSessionItem, payload: { text?: string; option_indices?: number[]; approve?: boolean }): Promise<void> { return answerFleetSession(this, s, payload); }
  private _fleetLifecycle(s: FleetSessionItem, action: "pin" | "unpin" | "archive" | "unarchive" | "mute" | "unmute" | "cancel" | "compact" | "handoff" | "delete" | "rename"): Promise<void> { return fleetSessionLifecycle(this, s, action); }
  private _toggleSwarm(id: string): void {
    const next = new Set(this._expandedSwarms);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this._expandedSwarms = next;
  }
  private _voiceDictate(): void {
    if (this._dictating && this._speechRec) {
      try { this._speechRec.stop?.(); } catch { /* noop */ }
      this._dictating = false;
      this._speechRec = undefined;
      return;
    }
    const SR = (globalThis.window as any)?.SpeechRecognition || (globalThis.window as any)?.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = navigator.language || "en-US";
    this._speechRec = rec;
    this._dictating = true;
    rec.onresult = (ev: any) => {
      const txt = ev?.results?.[0]?.[0]?.transcript || "";
      if (txt) this._chatDraft = this._chatDraft ? `${this._chatDraft} ${txt}` : txt;
    };
    rec.onend = () => { this._dictating = false; this._speechRec = undefined; };
    rec.onerror = () => { this._dictating = false; this._speechRec = undefined; };
    try {
      rec.start();
    } catch {
      this._dictating = false;
      this._speechRec = undefined;
    }
  }
  private _loadSessions(queryOverride?: string): Promise<void> { return loadSessions(this, queryOverride); }
  private _selectSession(id: string, source?: string): Promise<void> { return selectSession(this, id, source); }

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

  private _sessionAction(action: "pin" | "rename" | "delete", sessionId: string, extra?: { pinned?: boolean; title?: string }): Promise<void> { return sessionAction(this, action, sessionId, extra); }
  private _switchAccount(email: string): Promise<void> { return switchAccount(this, email); }
  private _logoutAccount(email: string): Promise<void> { return logoutAccount(this, email); }
  private _forceUpdateAgy(): Promise<void> { return forceUpdateAgy(this); }
  private _updateRuntimeSetting(updates: Record<string, unknown>): Promise<void> { return updateRuntimeSetting(this, updates); }
  private _loadUsage(): Promise<void> { return loadUsage(this); }
  private _exportUsage(): void { exportUsage(this); }
  private _openOAuthModal(): Promise<void> { return openOAuthModal(this); }
  private _submitOAuthCode(): Promise<void> { return submitOAuthCode(this); }
  private _loadQuotaNap(action: "status" | "poll" | "checkpoint" | "resume"): Promise<void> { return loadQuotaNap(this, action); }
  private _refreshQuota(entryId?: string): Promise<void> { return refreshQuota(this, entryId); }
  private _restartInstance(entryId: string): Promise<void> { return restartInstance(this, entryId); }
  private _compactSession(sessionId: string): Promise<void> { return compactSession(this, sessionId); }
  private _sendPrompt(): Promise<void> { return sendPrompt(this); }

  private _cycleTheme(): void {
    const current = getStoredFaserfTheme();
    const idx = FASERF_THEMES.findIndex((t) => t.id === current);
    const next = FASERF_THEMES[(idx + 1) % FASERF_THEMES.length];
    if (next) {
      setStoredFaserfTheme(next.id, this);
      this.requestUpdate();
    }
  }

  private _clusterSyncTokens(): Promise<void> { return clusterSyncTokens(this); }
  private _clusterRebalance(): Promise<void> { return clusterRebalance(this); }
  private _clusterSwitchNode(entryId: string): Promise<void> { return clusterSwitchNode(this, entryId); }
  private _loadAdminSettings(entryId?: string): Promise<void> { return loadAdminSettings(this, entryId); }
  private _renameNode(entryId?: string, newName?: string): Promise<void> { return renameNode(this, entryId, newName); }
  private _saveAdminSettings(patch: Record<string, unknown>, entryId?: string): Promise<void> { return saveAdminSettings(this, patch, entryId); }
  private _runAdminAction(action: string, args: Record<string, unknown> = {}, entryId?: string): Promise<void> { return runAdminAction(this, action, args, entryId); }
  private _forceQuotaProbe(entryId?: string): Promise<void> { return forceQuotaProbe(this, entryId); }
  private _refreshNode(entryId?: string): Promise<void> { return refreshNode(this, entryId); }
  private _refreshAllNodes(force = false): Promise<void> { return refreshAllNodes(this, force); }
  private _setNodePriority(entryId: string, prio: "low" | "normal" | "high"): Promise<void> { return setNodePriority(this, entryId, prio); }
  private _setAccountTier(email: string, planTier: string): Promise<void> { return setAccountTier(this, email, planTier); }
  private _recheckTos(email: string, manualUnban = false): Promise<void> { return recheckTos(this, email, manualUnban); }
  private _checkOsUpdates(entryId?: string): Promise<void> { return checkOsUpdates(this, entryId); }
  private _installOsUpdates(entryId?: string): Promise<void> { return installOsUpdates(this, entryId); }
  private _skipOsUpdates(entryId?: string, clear = false): Promise<void> { return skipOsUpdates(this, entryId, clear); }
  private _loadProvidersStatus(entryId?: string, refresh = false): Promise<void> { return loadProvidersStatus(this, entryId, refresh); }
  private _syncProviders(entryId?: string, force = false): Promise<void> { return syncProviders(this, entryId, force); }

  render() {
    return renderPanel(this);
  }
}
