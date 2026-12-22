import { html, nothing, type TemplateResult } from "lit";
import {
  type HaChatMessage,
  type HaChatSessionItem,
  renderEmptyState,
  renderStatusPill,
} from "@faserf/ha-ui";
import { renderChatMasterDetail } from "../../shared/ha-ui/chat";
import type { AgyInstance } from "./types";

/**
 * Built-in chat UI is paused in favor of the Antigravity Remote Launcher.
 * Flip to `true` to re-enable the native chat view.
 */
export const ENABLE_BUILTIN_CHAT = false;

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
        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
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
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:10px">
      <div class="row-between">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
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
            <div class="ha-card" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 12px">
              <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:12px">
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
                ? html`<span style="font-size:12px;opacity:0.85">${opts.cleanupResult}</span>`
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
        headerActions: html`${renderStatusPill(inst.healthy ? "Connected" : "Offline", inst.healthy ? "pos" : "neg")}`,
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
