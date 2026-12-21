import { html, nothing, type TemplateResult } from "lit";
import {
  type HaChatMessage,
  type HaChatSessionItem,
  renderChatMasterDetail,
  renderEmptyState,
  renderSegmentedControl,
  renderStatusPill,
} from "@faserf/ha-ui";
import type { AgyInstance } from "./types";

export interface ChatTabOptions {
  instance?: AgyInstance;
  mode: "embedded" | "native";
  onModeChange: (m: "embedded" | "native") => void;
  sessions: ReadonlyArray<HaChatSessionItem>;
  activeSessionId: string;
  sessionSearch: string;
  loadingSessions?: boolean;
  onSearchChange: (q: string) => void;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  messages: HaChatMessage[];
  draft: string;
  sending: boolean;
  onDraftChange: (v: string) => void;
  onSend: () => void;
  cliVersion?: string;
}

export function renderChatTab(opts: ChatTabOptions): TemplateResult {
  const inst = opts.instance;
  if (!inst) {
    return renderEmptyState({
      title: "No Active Instance",
      subtitle: "Configure Antigravity in Home Assistant Settings first.",
    });
  }
  const hasIngress = Boolean(inst.ingress_url);
  const useEmbedded = hasIngress && opts.mode === "embedded";
  const q = opts.sessionSearch.trim().toLowerCase();
  const filteredSessions = q
    ? opts.sessions.filter(
        (s) => s.title.toLowerCase().includes(q) || (s.subtitle || "").toLowerCase().includes(q),
      )
    : opts.sessions;

  const activeSession = opts.sessions.find((s) => s.id === opts.activeSessionId);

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
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${hasIngress
            ? renderSegmentedControl(
                [
                  { id: "native", label: "Unified Chat" },
                  { id: "embedded", label: "Raw Ingress" },
                ],
                opts.mode,
                opts.onModeChange,
                "Chat mode",
              )
            : nothing}
          ${hasIngress
            ? html`<a class="ha-ui-btn" style="padding:6px 11px;font-size:0.78rem" href=${inst.ingress_url!} target="_blank" rel="noopener noreferrer">Pop out ↗</a>`
            : nothing}
        </div>
      </div>

      ${useEmbedded
        ? html`
            <div class="ha-glass-card" style="padding:0;overflow:hidden;height:calc(100dvh - 205px);min-height:480px">
              <iframe
                src=${inst.ingress_url!}
                title="${inst.name} Raw Ingress"
                style="width:100%;height:100%;border:0;display:block;background:transparent"
                allow="microphone; clipboard-read; clipboard-write"
              ></iframe>
            </div>
          `
        : renderChatMasterDetail({
            sidebarTitle: `${inst.name} · Chats`,
            sessions: filteredSessions,
            activeSessionId: opts.activeSessionId,
            searchValue: opts.sessionSearch,
            loading: opts.loadingSessions,
            onSearch: opts.onSearchChange,
            onSelectSession: opts.onSelectSession,
            onNewSession: opts.onNewSession,
            urlParamKey: "chat",
            headerTitle: activeSession?.title ?? `New Chat · ${inst.name}`,
            headerSubtitle: activeSession?.subtitle ?? "Direct native Antigravity workspace dispatch",
            headerActions: html`${renderStatusPill(inst.healthy ? "Connected" : "Offline", inst.healthy ? "pos" : "neg")}`,
            messages: opts.messages,
            emptyTitle: `Chat with ${inst.name}`,
            emptySubtitle: "Select a conversation or send a prompt to start immediately.",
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
