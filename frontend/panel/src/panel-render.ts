import { html, nothing, svg } from "lit";
import repoMeta from "virtual:ha-repo-meta";
import {
  FASERF_THEMES,
  isFlowDirty,
  navigateToHaPath,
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
  syncPanelUrl,
  type CommandPaletteItem,
  type HaNavItem,
} from "@faserf/ha-ui";
import { renderActionBanner } from "./busy-progress";
import { renderAdminTab } from "./admin-tab";
import { renderUnifiedChatTab } from "./chat-tab";
import { renderClusterTab } from "./cluster-tab";
import { renderOverviewTab } from "./overview-tab";
import { renderQuotaPoolTab } from "./quota-pool-tab";

export function renderInstanceSwitcher(host: any) {
  const list = host._snap?.instances ?? [];
  if (list.length <= 1) return nothing;
  return html`
    <div class="instance-bar" role="tablist" aria-label="Fleet Instances">
      ${list.map(
        (i: any) => html`
          <button
            class="ha-chip ${host._activeInst?.entry_id === i.entry_id ?"active" : ""}"
            @click=${() => {
              host._selectedEntryId = i.entry_id;
              if (host._tab === "quotapool") void host._loadQuotaNap("status");
              else if (host._tab === "admin") void host._loadAdminSettings(i.entry_id);
            }}
          >
            ${i.healthy ? "●" : "○"} ${i.name}
          </button>
        `,
      )}
    </div>
  `;
}

export function renderOverview(host: any) {
  return renderOverviewTab({
    loaded: Boolean(host._snap),
    instance: host._activeInst,
    busy: host._busy,
    modelsInfo: host._modelsInfo,
    nodeCount: host._snap?.instances.length ?? 0,
    onOpenChat: () => (host._tab = "chat"),
    onOpenPool: () => {
      host._tab = "quotapool";
      host._quotaSubTab = "pool";
      void host._loadQuotaNap("status");
    },
    onOpenCluster: () => (host._tab = "cluster"),
    onOpenAdmin: (entryId) => {
      if (entryId) host._selectedEntryId = entryId;
      host._tab = "admin";
      void host._loadAdminSettings(entryId);
    },
    onRenameNode: (entryId) => {
      const cur = host._snap?.instances.find((i: any) => i.entry_id === entryId)?.name || "";
      const next = globalThis.prompt?.("Rename node", cur)?.trim();
      if (next && next !== cur) void host._renameNode(entryId, next);
    },
    onForceQuota: (entryId) => void host._forceQuotaProbe(entryId),
    onRefreshQuota: (entryId) => void host._refreshNode(entryId),
    onSyncModels: () => void host._loadSessions(),
    onForceUpdate: () => void host._forceUpdateAgy(),
    onModeChange: (mode) => void host._updateRuntimeSetting({ mode }),
    onOsInstall: (entryId) => void host._installOsUpdates(entryId),
  });
}

export function renderDiagnostics(host: any) {
  const inst = host._activeInst;
  if (!host._snap) return renderSkeletonCards(2, 96);
  if (!inst) return nothing;
  return html`
    <div class="ha-tab-enter">
      <div class="ha-glass-card">
        <div class="ha-row-between">
          <div>
            <h3 class="ha-heading-sm">Instance Controls</h3>
            <div class="ha-hero-sub">Trigger manual diagnostics or restart the headless runtime.</div>
          </div>
          <button class="ha-ui-btn" ?disabled=${host._busy} @click=${() => host._restartInstance(inst.entry_id)}>
            Restart Instance
          </button>
        </div>
      </div>
      ${inst.last_diagnosis
        ? html`
            <div class="ha-glass-card">
              <div class="ha-row-between">
                <h3 class="ha-heading-sm">Latest Failure Diagnosis</h3>
                ${renderStatusPill(inst.last_diagnosis.diag_id || "Diagnosed", "warn")}
              </div>
              <p class="agy-fs-sm agy-mt-8">${inst.last_diagnosis.summary || inst.last_diagnosis.root_cause || "No details."}</p>
            </div>
          `
        : renderEmptyState({
            title: "No Recent Failure Diagnoses",
            subtitle: "All recent Antigravity Headless tasks completed without recorded anomalies.",
          })}
    </div>
  `;
}

export function renderPanel(host: any) {
  const inst = host._activeInst;
  const fleet = host._snap?.fleet;
  const clusterAlertCount =
    (fleet?.auth_error_nodes?.length ?? 0) +
    Math.max(0, (fleet?.nodes_total ?? 0) - (fleet?.nodes_online ?? 0));
  const fc = host._fleetCounts;
  const chatAttention = (fc?.needs_input ?? 0) + (fc?.waiting_approval ?? 0) + (fc?.blocked_quota ?? 0) + (fc?.error ?? 0);
  const tabs: HaNavItem<"overview" | "cluster" | "chat" | "quotapool" | "scrum" | "admin" | "diagnostics">[] = [
    { id: "overview", label: "Overview", shortLabel: "Home", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>` },
    { id: "cluster", label: "Cluster", shortLabel: "Fleet", badge: clusterAlertCount > 0 ? clusterAlertCount : undefined, icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3h2v-3h2v3h2v2h-2v2h-2v-2h-2v-2z"/></svg>` },
    { id: "chat", label: "Hub", shortLabel: "Hub", badge: chatAttention > 0 ? chatAttention : undefined, icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>` },
    { id: "quotapool", label: "Quota & Pool", shortLabel: "Quota", badge: inst?.healthy_accounts ?? undefined, icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>` },
    { id: "scrum", label: "Scrum", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4V4zm6 0h4v11h-4V4zm6 0h4v13h-4V4z"/></svg>` },
    { id: "admin", label: "Admin", shortLabel: "Admin", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94a7.49 7.49 0 0 0 .05-.94 7.49 7.49 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.59-.22l-2.39.96a7.14 7.14 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.5.5 0 0 0-.59.22L2.74 8.87a.5.5 0 0 0 .12.61l2.03 1.58c-.03.31-.05.63-.05.94s.02.63.05.94l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.5.5 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>` },
    { id: "diagnostics", label: "Logs", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>` },
  ];
  const icon = svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/></svg>`;
  const actions = html`
    ${inst ? html`<span class="pulse-wrap">${renderConnectionPulse(inst.healthy, inst.healthy ? "Online" : "Offline")}</span>` : nothing}
    <button class="ha-icon-btn" title="Quick Search (Ctrl+K)" aria-label="Command Palette" @click=${() => { host._cmdOpen = true; host._cmdQuery = ""; }}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    </button>
    <span class="desktop-theme-wrap">${renderThemeSwitcher(host)}</span>
    <button class="ha-icon-btn mobile-theme-btn" title="Switch Theme" aria-label="Switch Theme" @click=${() => host._cycleTheme()}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    </button>
    <button class="ha-icon-btn" ?disabled=${host._busy} title="Refresh" aria-label="Refresh" @click=${() => host._load()}>
      <svg class=${host._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
      </svg>
    </button>
  `;
  return html`
    ${renderHaTopBar({
      host: host,
      title: "Antigravity",
      icon,
      actions,
      showBack: host._tab !== "overview",
      onBack: () => (host._tab = "overview"),
    })}
    <div class="ha-content">
      ${renderInstanceSwitcher(host)}${renderActionBanner(host._busyAction)}
      ${host._tab === "overview"
        ? renderOverview(host)
        : host._tab === "cluster"
          ? renderClusterTab({
              loaded: Boolean(host._snap), instances: host._snap?.instances ?? [], fleet: host._snap?.fleet, busy: host._busy,
              onSyncTokens: () => void host._clusterSyncTokens(), onRebalance: () => void host._clusterRebalance(),
              onRefreshAll: (f) => void host._refreshAllNodes(f), onRefreshNode: (id) => void host._refreshNode(id),
              onForceQuota: (id) => void host._forceQuotaProbe(id), onSetPriority: (id, p) => void host._setNodePriority(id, p),
              onRenameNode: (id) => { const cur = host._snap?.instances.find((i: any) => i.entry_id === id)?.name || ""; const next = globalThis.prompt?.("Rename node", cur)?.trim(); if (next && next !== cur) void host._renameNode(id, next); },
              onSwitchNode: (id) => void host._clusterSwitchNode(id),
              onSelectNode: (id) => { host._selectedEntryId = id; host._tab = "quotapool"; host._quotaSubTab = "pool"; void host._loadQuotaNap("status"); },
            })
          : host._tab === "chat"
          ? renderUnifiedChatTab({
              subTab: host._chatSubTab,
              onSubTabChange: (t) => {
                host._chatSubTab = t;
                if (t === "builtin" && !host._sessions.length) void host._loadSessions();
                if (t === "fleet") void host._loadFleetSessions();
              },
              commandCenter: {
                sessions: host._fleetSessions, counts: host._fleetCounts, triageFilter: host._fleetTriageFilter,
                sourceFilter: host._fleetSourceFilter, nodeFilter: host._fleetNodeFilter, search: host._sessionSearch,
                activeSessionId: host._activeSessionId, expandedSwarms: host._expandedSwarms, messages: host._messages,
                draft: host._chatDraft, sending: host._chatSending, loading: host._fleetLoading, loadingHistory: host._historyLoading, dictating: host._dictating,
                onTriageFilter: (f) => (host._fleetTriageFilter = f), onSourceFilter: (s) => (host._fleetSourceFilter = s),
                onNodeFilter: (n) => (host._fleetNodeFilter = n), onSearch: (q) => (host._sessionSearch = q),
                onSelectSession: (s) => { if (s.node_entry_id) host._selectedEntryId = s.node_entry_id; void host._selectSession(s.session_id, s.source); },
                onToggleSwarm: (id) => host._toggleSwarm(id),
                onAnswerOption: (s, idx, label) => void host._answerFleet(s, { option_indices: [idx], text: label }),
                onApprove: (s, ok) => void host._answerFleet(s, { approve: ok }),
                onLifecycle: (s, a) => void host._fleetLifecycle(s, a),
                onDraftChange: (v) => (host._chatDraft = v), onSend: () => void host._sendPrompt(),
                onVoiceDictate: () => host._voiceDictate(), onNewSession: () => { host._activeSessionId = ""; host._messages = []; },
                onRefresh: () => void host._loadFleetSessions(),
              },
              onCopyUrl: (url) => {
                void navigator.clipboard?.writeText(url);
                host._msg = "Remote link copied.";
              },
              instance: inst,
              sessions: host._sessions,
              activeSessionId: host._activeSessionId,
              sessionSearch: host._sessionSearch,
              totalSessions: host._sessionsTotal,
              emptyCount: host._sessionsEmptyCount,
              showEmpty: host._showEmptySessions,
              collapsedGroups: host._collapsedGroups,
              loadingSessions: host._sessionsLoading,
              loadingHistory: host._historyLoading,
              readOnlyActive: host._readOnlyActive,
              onToggleEmpty: (show) => {
                host._showEmptySessions = show;
                void host._loadSessions();
              },
              onToggleGroup: (g) => host._toggleGroup(g),
              onSearchChange: (q) => host._onSessionSearchChange(q),
              onSelectSession: (id) => void host._selectSession(id),
              onNewSession: () => {
                host._activeSessionId = "";
                host._readOnlyActive = false;
                host._messages = [];
              },
              onMobileBack: () => (host._activeSessionId = ""),
              onPinSession: (id, pinned) => void host._sessionAction("pin", id, { pinned }),
              onRenameSession: (id, currentTitle) => {
                const title = globalThis.prompt?.("Rename conversation", currentTitle)?.trim();
                if (title && title !== currentTitle) void host._sessionAction("rename", id, { title });
              },
              onDeleteSession: (id) => void host._sessionAction("delete", id),
              onCompactSession: (id) => void host._compactSession(id),
              messages: host._messages,
              draft: host._chatDraft,
              sending: host._chatSending,
              onDraftChange: (v) => (host._chatDraft = v),
              onSend: () => void host._sendPrompt(),
              cleanupOpen: host._cleanupOpen,
              cleanupBusy: host._cleanupBusy,
              cleanupIngestPgvector: host._cleanupIngestPgvector,
              cleanupResult: host._cleanupResult,
              onToggleCleanup: () => (host._cleanupOpen = !host._cleanupOpen),
              onToggleCleanupIngest: (v) => (host._cleanupIngestPgvector = v),
              onRunCleanup: (dry) => void host._runCleanup(dry),
              cliVersion: inst?.version,
            })
          : host._tab === "quotapool"
            ? renderQuotaPoolTab({
                instance: inst,
                fleet: host._snap?.fleet,
                loaded: Boolean(host._snap),
                subTab: host._quotaSubTab,
                onSubTabChange: (t) => {
                  host._quotaSubTab = t;
                  if (t === "usage") {
                    void host._loadQuotaNap("status");
                    void host._loadUsage();
                  }
                },
                status: host._quotanap,
                usage: host._usage,
                quotanapLoading: host._quotanapLoading,
                busy: host._busy,
                filter: host._poolFilter,
                sort: host._poolSort,
                query: host._poolQuery,
                switchingEmail: host._switchingEmail,
                onFilterChange: (f) => (host._poolFilter = f),
                onSortChange: (s) => (host._poolSort = s),
                onQueryChange: (q) => (host._poolQuery = q),
                onRefreshQuota: () => void host._refreshQuota(inst?.entry_id),
                onAddAccount: () => void host._openOAuthModal(),
                onSwitchAccount: (em) => void host._switchAccount(em),
                onLogoutAccount: (em) => void host._logoutAccount(em),
                onRecheckTos: (em, u) => void host._recheckTos(em, u),
                onSetTier: (em, t) => void host._setAccountTier(em, t),
                onQuotaAction: (a) => void host._loadQuotaNap(a),
                onRefreshUsage: () => void host._loadUsage(),
                onExportUsage: () => host._exportUsage(),
              })
              : host._tab === "scrum"
                ? html`<agy-scrum-tab .hass=${host.hass}></agy-scrum-tab>`
                : host._tab === "admin"
                  ? renderAdminTab({
                      loaded: Boolean(host._snap),
                      instances: host._snap?.instances ?? [],
                      selected: inst,
                      settings: host._adminSettings,
                      loading: host._adminLoading,
                      saving: host._adminSaving,
                      busy: host._busy,
                      error: host._adminError,
                      renameDraft: host._adminRenameDraft,
                      cliJson: host._adminCliJson,
                      mcpName: host._adminMcpName,
                      mcpType: host._adminMcpType,
                      mcpTarget: host._adminMcpTarget,
                      onSelectNode: (entryId) => void host._loadAdminSettings(entryId),
                      onReload: () => void host._loadAdminSettings(inst?.entry_id),
                      onRenameDraft: (v) => (host._adminRenameDraft = v),
                      onRenameSave: () => void host._renameNode(inst?.entry_id),
                      onToggleCluster: (en) => void host._saveAdminSettings({ cluster_enabled: en }, inst?.entry_id),
                      onTogglePrimary: (en) => void host._saveAdminSettings({ is_primary_node: en }, inst?.entry_id),
                      onForceQuota: (entryId) => void host._forceQuotaProbe(entryId),
                      onSwitchAccount: (em) => void host._switchAccount(em),
                      onSyncCluster: () => void host._clusterSyncTokens(),
                      onRebalanceCluster: () => void host._clusterRebalance(),
                      onCliJsonChange: (v) => (host._adminCliJson = v),
                      onSaveCliField: (patch) => void host._saveAdminSettings({ agy_settings: patch }, inst?.entry_id),
                      onSaveCliJson: () => {
                        try {
                          const parsed = JSON.parse(host._adminCliJson || "{}");
                          void host._saveAdminSettings({ agy_settings: parsed }, inst?.entry_id);
                        } catch {
                          host._err = "Invalid CLI settings JSON.";
                        }
                      },
                      onAction: (action, args) => void host._runAdminAction(action, args, inst?.entry_id),
                      onMcpField: (field, value) => {
                        if (field === "name") host._adminMcpName = value;
                        else if (field === "type") host._adminMcpType = value === "stdio" ? "stdio" : "http";
                        else host._adminMcpTarget = value;
                      },
                      onAddMcp: () => {
                        const target = host._adminMcpTarget.trim();
                        void host._runAdminAction("mcp_add", { name: host._adminMcpName.trim(), type: host._adminMcpType, target }, inst?.entry_id);
                        host._adminMcpName = "";
                        host._adminMcpTarget = "";
                      },
                      onOsCheck: (entryId) => void host._checkOsUpdates(entryId),
                      onOsInstall: (entryId) => void host._installOsUpdates(entryId),
                      onOsSkip: (entryId, clear) => void host._skipOsUpdates(entryId, clear),
                      providersStatus: host._providersStatus,
                      onSyncProviders: (entryId) => void host._syncProviders(entryId),
                    })
                : host._tab === "diagnostics"
                  ? renderDiagnostics(host)
                  : html`
                      <div class="ha-subtabs">
                        <button class="ha-subtab ${host._sysTab ==="config" ? "active" : ""}" @click=${() => host._openSystem("config")}>
                          Integration Config
                        </button>
                        <button class="ha-subtab ${host._sysTab ==="about" ? "active" : ""}" @click=${() => host._openSystem("about")}>
                          About & Credits
                        </button>
                      </div>
                      ${host._sysTab === "config"
                        ? renderConfigView(
                            repoMeta.domain,
                            host._cfg,
                            (k, v) => {
                              const nextValues = { ...host._cfg.values, [k]: v };
                              host._cfg = { ...host._cfg, values: nextValues, dirty: isFlowDirty(host._cfg.initialValues, nextValues) };
                            },
                            () => void host._saveConfig(),
                            (eid) => void host._loadConfig(eid), host, {
                      meta: repoMeta,
                      hass: host.hass as any,
                      locale: (host.hass as any)?.locale?.language?.toLowerCase().startsWith("de") || (host.hass as any)?.language?.toLowerCase().startsWith("de") ? "de" : "en",
                      onToggleInfo: (key) =>
                        (host._cfg = {
                          ...host._cfg,
                          openInfoKeys: { ...host._cfg.openInfoKeys, [key]: !host._cfg.openInfoKeys?.[key] },
                        }),
                      onToggleSecret: (key) =>
                        (host._cfg = {
                          ...host._cfg,
                          revealedSecrets: { ...host._cfg.revealedSecrets, [key]: !host._cfg.revealedSecrets?.[key] },
                        }),
                      onSelectMenu: (nextStepId) => void host._saveConfig({ next_step_id: nextStepId }),
                      onBackStep: () => void host._loadConfig(host._cfg.selectedEntryId),
                      onOpenReadme: (sectionId) => {
                        host._about = { ...host._about, subTab: "readme", readmeSectionId: sectionId };
                        host._openSystem("about");
                      },
                      onReloadEntry: (eid) => void host._reloadEntry(eid),
                      onNavigateHa: (path) => navigateToHaPath(path),
                      onCopyDeepLink: (url) => { void navigator.clipboard?.writeText(url); },
                    })
                        : renderAboutView(
                            repoMeta,
                            host._about,
                            (patch) => {
                              host._about = { ...host._about, ...patch };
                              syncPanelUrl({ tab: "system", sysTab: "about", aboutSubTab: host._about.subTab, readmeSectionId: host._about.readmeSectionId });
                              if (patch.subTab === "issues" && !host._about.issues && !host._about.issuesLoading) {
                                void host._loadIssues();
                              }
                            },
                            () => void host._loadIssues(),
                            {
                              locale: (host.hass as any)?.locale?.language?.toLowerCase().startsWith("de") || (host.hass as any)?.language?.toLowerCase().startsWith("de") ? "de" : "en",
                              onNavigateHa: (path) => navigateToHaPath(path),
                              onCopyText: (text) => { void navigator.clipboard?.writeText(text); },
                              onOpenSettings: () => host._openSystem("config"),
                            },
                          )}
                    `}
    </div>
    ${renderHaNav(
      tabs,
      host._tab === "system" ? "overview" : host._tab,
      (id) => {
        host._tab = id;
        host._scrollChrome?.reveal();
        if (id === "quotapool") {
          void host._loadQuotaNap("status");
          void host._loadUsage();
        }
        if (id === "admin") void host._loadAdminSettings();
        if (id === "chat" && host._chatSubTab === "builtin") void host._loadSessions();
      },
      "Antigravity sections",
      {
        active: host._tab === "system",
        label: "Config & About",
        onClick: () => {
          host._scrollChrome?.reveal();
          host._openSystem(host._sysTab);
        },
      },
    )}
    ${host._oauthOpen
      ? renderGlassModal({
          open: true,
          title: "Sign in with Google",
          onClose: () => (host._oauthOpen = false),
          body: html`
            <div class="ha-stack">
              ${host._oauthStatus ? html`<div class="ha-muted">${host._oauthStatus}</div>` : nothing}
              ${host._oauthError
                ? html`
                    <div class="ha-text-neg agy-fs-sm">${host._oauthError}</div>
                    <div>
                      <button class="ha-ui-btn" ?disabled=${host._oauthBusy} @click=${() => void host._openOAuthModal()}>
                        Retry
                      </button>
                    </div>
                  `
                : nothing}
              ${host._oauthUrl
                ? html`<a class="ha-ui-btn primary" href=${host._oauthUrl} target="_blank" rel="noopener noreferrer">Open Google Sign-In ↗</a>`
                : nothing}
              <input
                type="text"
                class="ha-input full"
                placeholder="Paste authorization code or callback URL…"
                .value=${host._oauthCode}
                @input=${(e: Event) => (host._oauthCode = (e.target as HTMLInputElement).value)}
              />
              <div class="ha-btn-row end">
                <button class="ha-ui-btn" @click=${() => (host._oauthOpen = false)}>Cancel</button>
                <button class="ha-ui-btn primary" ?disabled=${host._oauthBusy || !host._oauthCode.trim()} @click=${() => void host._submitOAuthCode()}>Verify & Link</button>
              </div>
            </div>
          `,
        })
      : nothing}
    ${renderCommandPalette({
      open: host._cmdOpen,
      query: host._cmdQuery,
      onQuery: (q) => (host._cmdQuery = q),
      onClose: () => (host._cmdOpen = false),
      items: [
        { id: "tab-overview", title: "Overview", group: "Navigate", run: () => (host._tab = "overview") },
        { id: "tab-cluster", title: "Cluster Fleet Overview", group: "Navigate", run: () => (host._tab = "cluster") },
        { id: "tab-chat", title: "Remote Workspace", group: "Navigate", run: () => { host._tab = "chat"; host._chatSubTab = "remote"; } },
        { id: "tab-chat-builtin", title: "Built-in Chat & Sessions", group: "Navigate", run: () => { host._tab = "chat"; host._chatSubTab = "builtin"; void host._loadSessions(); } },
        { id: "tab-accounts", title: "Quota & Pool — Accounts", group: "Navigate", run: () => { host._tab = "quotapool"; host._quotaSubTab = "pool"; void host._loadQuotaNap("status"); } },
        { id: "tab-quotanap", title: "Quota & Pool — Guardrails & Usage", group: "Navigate", run: () => { host._tab = "quotapool"; host._quotaSubTab = "usage"; void host._loadQuotaNap("status"); void host._loadUsage(); } },
        { id: "tab-scrum", title: "Scrum Board", group: "Navigate", run: () => (host._tab = "scrum") },
        { id: "tab-admin", title: "Admin Control Center", group: "Navigate", run: () => { host._tab = "admin"; void host._loadAdminSettings(); } },
        { id: "act-sync-tokens", title: "Sync Cluster Tokens", group: "Action", run: () => void host._clusterSyncTokens() },
        { id: "act-rebalance", title: "Rebalance Cluster Accounts", group: "Action", run: () => void host._clusterRebalance() },
        { id: "act-refresh", title: "Refresh Account Pool", group: "Action", run: () => void host._refreshQuota(inst?.entry_id) },
        { id: "act-oauth", title: "Add Google Account (OAuth)", group: "Action", run: () => void host._openOAuthModal() },
        { id: "act-poll", title: "Poll QuotaNap Now", group: "Action", run: () => void host._loadQuotaNap("poll") },
        { id: "act-update", title: "Force Update agy CLI", group: "Action", run: () => void host._forceUpdateAgy() },
      ] satisfies CommandPaletteItem[],
    })}
    ${renderToast(host._err || host._msg, host._err ? "err" : "ok", undefined, undefined, () => {
      host._err = "";
      host._msg = "";
    })}
  `;
}
