import { html, nothing, type TemplateResult } from "lit";
import {
  type HaChatMessage,
  type HaChatSessionItem,
  renderChatMasterDetail,
  renderEmptyState,
  renderStatusPill,
} from "@faserf/ha-ui";
import { renderCommandCenterTab, type CommandCenterOptions } from "./command-center-tab";
import { renderRemoteChatTab } from "./remote-chat-tab";
import type { AgyInstance } from "./types";

export type ChatSubTab = "fleet" | "remote" | "builtin";

export interface ChatTabOptions {
  instance?: AgyInstance;
  sessions: ReadonlyArray<HaChatSessionItem>;
  activeSessionId: string;
  sessionSearch: string;
  totalSessions?: number;
  emptyCount?: number;
  showEmpty?: boolean;
  collapsedGroups?: ReadonlySet<string>;
  loadingSessions?: boolean;
  loadingHistory?: boolean;
  readOnlyActive?: boolean;
  onToggleEmpty?: (show: boolean) => void;
  onToggleGroup?: (group: string) => void;
  onSearchChange: (q: string) => void;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onMobileBack?: () => void;
  onPinSession?: (id: string, pinned: boolean) => void;
  onRenameSession?: (id: string, currentTitle: string) => void;
  onDeleteSession?: (id: string) => void;
  onCompactSession?: (id: string) => void;
  messages: HaChatMessage[];
  draft: string;
  sending: boolean;
  onDraftChange: (v: string) => void;
  onSend: () => void;
  cliVersion?: string;
  cleanupOpen?: boolean;
  cleanupBusy?: boolean;
  cleanupIngestPgvector?: boolean;
  cleanupResult?: string;
  onToggleCleanup?: () => void;
  onToggleCleanupIngest?: (v: boolean) => void;
  onRunCleanup?: (dryRun: boolean) => void;
}

export function renderChatTab(opts: ChatTabOptions): TemplateResult {
  const inst = opts.instance;
  if (!inst) {
    return renderEmptyState({
      title: "No Active Instance",
      subtitle: "Configure Antigravity in Home Assistant Settings first.",
    });
  }
  const q = opts.sessionSearch.trim().toLowerCase();
  const filteredSessions = q
    ? opts.sessions.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          (s.subtitle || "").toLowerCase().includes(q) ||
          (s.group || "").toLowerCase().includes(q),
      )
    : opts.sessions;

  const activeSession = opts.sessions.find((s) => s.id === opts.activeSessionId);
  const searchMeta =
    opts.totalSessions !== undefined
      ? `${filteredSessions.length} / ${opts.totalSessions}`
      : `${filteredSessions.length}`;

  const sidebarFilters = opts.onToggleEmpty
    ? html`
        <label class="ha-check-label">
          <input
            type="checkbox"
            .checked=${Boolean(opts.showEmpty)}
            @change=${(e: Event) => opts.onToggleEmpty?.((e.target as HTMLInputElement).checked)}
          />
          <span>Show empty${opts.emptyCount ? ` (${opts.emptyCount})` : ""}</span>
        </label>
      `
    : undefined;

  return html`
    <div class="ha-tab-enter ha-stack-sm">
      <div class="ha-row-between">
        <div class="ha-row-wrap">
          ${renderStatusPill(inst.name, inst.healthy ? "pos" : "neg")}
          ${opts.cliVersion || inst.version
            ? renderStatusPill(`v${opts.cliVersion || inst.version}`, "accent")
            : nothing}
          ${inst.active_account ? renderStatusPill(inst.active_account, "neutral") : nothing}
        </div>
        ${opts.onToggleCleanup
          ? html`<button class="ha-btn" @click=${opts.onToggleCleanup}>
              ${opts.cleanupOpen ? "Hide Cleanup" : "Cleanup & Archive"}
            </button>`
          : nothing}
      </div>

      ${opts.cleanupOpen
        ? html`
            <div class="ha-card ha-row-wrap agy-card-compact">
              <label class="ha-check-label">
                <input
                  type="checkbox"
                  .checked=${Boolean(opts.cleanupIngestPgvector)}
                  @change=${(e: Event) => opts.onToggleCleanupIngest?.((e.target as HTMLInputElement).checked)}
                />
                <span>Index non-spam chats into PG Vector DB before deleting (opt-in)</span>
              </label>
              <button class="ha-btn" ?disabled=${opts.cleanupBusy} @click=${() => opts.onRunCleanup?.(true)}>
                Preview (Dry Run)
              </button>
              <button class="ha-btn" ?disabled=${opts.cleanupBusy} @click=${() => opts.onRunCleanup?.(false)}>
                Run Cleanup
              </button>
              ${opts.cleanupResult
                ? html`<span class="ha-caption">${opts.cleanupResult}</span>`
                : nothing}
            </div>
          `
        : nothing}

      ${renderChatMasterDetail({
        sidebarTitle: `${inst.name} · Projects & Chats`,
        sessions: filteredSessions,
        activeSessionId: opts.activeSessionId,
        searchValue: opts.sessionSearch,
        searchPlaceholder: "Search titles, projects, messages…",
        searchMeta,
        sidebarFilters,
        groupByProject: true,
        collapsedGroups: opts.collapsedGroups,
        onToggleGroup: opts.onToggleGroup,
        loading: opts.loadingSessions,
        loadingHistory: opts.loadingHistory,
        onSearch: opts.onSearchChange,
        onSelectSession: opts.onSelectSession,
        onNewSession: opts.onNewSession,
        onMobileBack: opts.onMobileBack,
        onPinSession: opts.onPinSession,
        onRenameSession: opts.onRenameSession,
        onDeleteSession: opts.onDeleteSession,
        urlParamKey: "chat",
        headerTitle: activeSession?.title ?? `New Chat · ${inst.name}`,
        headerSubtitle: activeSession?.group
          ? `${activeSession.group}${activeSession.stepCount ? ` · ${activeSession.stepCount} steps` : ""}`
          : "Direct native Antigravity workspace dispatch",
        headerActions: html`
          <div class="ha-btn-row">
            ${opts.activeSessionId && opts.onCompactSession
              ? html`<button class="ha-ui-btn sm" @click=${() => opts.onCompactSession?.(opts.activeSessionId)}>
                  Compact Context
                </button>`
              : nothing}
            ${renderStatusPill(inst.healthy ? "Connected" : "Offline", inst.healthy ? "pos" : "neg")}
          </div>
        `,
        readOnlyBanner: opts.readOnlyActive
          ? "Archived CLI conversation (read-only). Start a new chat or send a prompt to continue in a new session."
          : undefined,
        messages: opts.messages,
        emptyTitle: `Chat with ${inst.name}`,
        emptySubtitle: "Select an existing project chat on the left or send a prompt to start.",
        composer: {
          value: opts.draft,
          placeholder: `Ask ${inst.name} to code, inspect HA, or run a task…`,
          sending: opts.sending,
          sendLabel: "Send",
          onInput: opts.onDraftChange,
          onSend: opts.onSend,
        },
      })}
    </div>
  `;
}

export interface UnifiedChatTabOptions extends ChatTabOptions {
  subTab: ChatSubTab;
  onSubTabChange: (tab: ChatSubTab) => void;
  onCopyUrl?: (url: string) => void;
  commandCenter?: CommandCenterOptions;
}

export function renderUnifiedChatTab(opts: UnifiedChatTabOptions): TemplateResult {
  return html`
    <div class="ha-stack">
      <div class="ha-subtabs" role="tablist" aria-label="Chat Workspace Mode">
        <button
          class="ha-subtab ${opts.subTab === "fleet" ? "active" : ""}"
          role="tab"
          aria-selected=${opts.subTab === "fleet" ? "true" : "false"}
          @click=${() => opts.onSubTabChange("fleet")}
        >
          Command Center
        </button>
        <button
          class="ha-subtab ${opts.subTab === "remote" ? "active" : ""}"
          role="tab"
          aria-selected=${opts.subTab === "remote" ? "true" : "false"}
          @click=${() => opts.onSubTabChange("remote")}
        >
          Remote Workspace
        </button>
        <button
          class="ha-subtab ${opts.subTab === "builtin" ? "active" : ""}"
          role="tab"
          aria-selected=${opts.subTab === "builtin" ? "true" : "false"}
          @click=${() => opts.onSubTabChange("builtin")}
        >
          Built-in Chat
        </button>
      </div>
      ${opts.subTab === "fleet" && opts.commandCenter
        ? renderCommandCenterTab(opts.commandCenter)
        : opts.subTab === "remote"
          ? renderRemoteChatTab({
              instance: opts.instance,
              cliVersion: opts.cliVersion,
              onCopyUrl: opts.onCopyUrl,
            })
          : renderChatTab(opts)}
    </div>
  `;
}
