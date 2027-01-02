import { html, nothing, type TemplateResult } from "lit";
import { type HaChatMessage, renderEmptyState, renderStatusPill } from "@faserf/ha-ui";
import { isAttentionState, renderSessionCard } from "./session-card";
import type { FleetSessionCounts, FleetSessionItem, SessionSource } from "./types";

export type CommandCenterTriageFilter =
  | "all"
  | "needs_attention"
  | "running"
  | "swarms"
  | "done"
  | "archived";

export interface CommandCenterOptions {
  sessions: ReadonlyArray<FleetSessionItem>;
  counts: FleetSessionCounts;
  triageFilter: CommandCenterTriageFilter;
  sourceFilter: "all" | SessionSource;
  nodeFilter: string;
  search: string;
  activeSessionId: string;
  expandedSwarms: ReadonlySet<string>;
  messages: ReadonlyArray<HaChatMessage>;
  draft: string;
  sending: boolean;
  loading?: boolean;
  loadingHistory?: boolean;
  dictating?: boolean;
  onTriageFilter: (filter: CommandCenterTriageFilter) => void;
  onSourceFilter: (source: "all" | SessionSource) => void;
  onNodeFilter: (node: string) => void;
  onSearch: (q: string) => void;
  onSelectSession: (session: FleetSessionItem) => void;
  onToggleSwarm: (sessionId: string) => void;
  onAnswerOption: (session: FleetSessionItem, optionIndex: number, label: string) => void;
  onApprove: (session: FleetSessionItem, approve: boolean) => void;
  onLifecycle: (
    session: FleetSessionItem,
    action: "pin" | "unpin" | "archive" | "unarchive" | "mute" | "unmute" | "cancel" | "compact" | "handoff" | "delete",
  ) => void;
  onDraftChange: (v: string) => void;
  onSend: () => void;
  onVoiceDictate?: () => void;
  onNewSession?: () => void;
  onRefresh?: () => void;
}

export function filterFleetSessions(
  sessions: ReadonlyArray<FleetSessionItem>,
  triageFilter: CommandCenterTriageFilter,
  sourceFilter: "all" | SessionSource,
  nodeFilter: string,
  search: string,
): FleetSessionItem[] {
  const q = search.trim().toLowerCase();
  const node = nodeFilter.trim().toLowerCase();
  return sessions.filter((s) => {
    if (triageFilter === "archived") {
      if (!s.archived && s.triage_state !== "archived") return false;
    } else if (s.archived || s.triage_state === "archived") {
      return false;
    }
    if (triageFilter === "needs_attention" && !isAttentionState(s.triage_state)) return false;
    if (triageFilter === "running" && s.triage_state !== "running") return false;
    if (
      triageFilter === "swarms" &&
      s.source !== "swarm" &&
      !s.swarm_role &&
      (s.child_session_ids?.length ?? 0) === 0
    ) {
      return false;
    }
    if (triageFilter === "done" && s.triage_state !== "done") return false;
    if (sourceFilter !== "all" && s.source !== sourceFilter) return false;
    if (node && s.node_name.toLowerCase() !== node) return false;
    if (q) {
      const hay = `${s.title} ${s.summary_1l} ${s.project} ${s.node_name} ${s.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function renderCommandCenterTab(opts: CommandCenterOptions): TemplateResult {
  const c = opts.counts;
  const attentionCount = c.needs_input + c.waiting_approval + c.blocked_quota + c.error;
  const swarmCount = opts.sessions.filter(
    (s) =>
      !s.archived &&
      s.triage_state !== "archived" &&
      (s.source === "swarm" || Boolean(s.swarm_role) || (s.child_session_ids?.length ?? 0) > 0),
  ).length;
  const nodes = Array.from(new Set(opts.sessions.map((s) => s.node_name).filter(Boolean))).sort();
  const filtered = filterFleetSessions(
    opts.sessions,
    opts.triageFilter,
    opts.sourceFilter,
    opts.nodeFilter,
    opts.search,
  );
  const byId = new Map(opts.sessions.map((s) => [s.session_id, s]));
  const rootItems = filtered.filter((s) => !s.parent_session_id || !byId.has(s.parent_session_id));
  const activeSession = opts.sessions.find((s) => s.session_id === opts.activeSessionId);
  const canDictate =
    typeof globalThis.window !== "undefined" &&
    ("SpeechRecognition" in globalThis.window || "webkitSpeechRecognition" in globalThis.window);

  const triageChips: Array<{ id: CommandCenterTriageFilter; label: string; count: number; tone?: string }> = [
    { id: "all", label: "All", count: c.total },
    { id: "needs_attention", label: "Attention", count: attentionCount, tone: attentionCount > 0 ? "warn" : undefined },
    { id: "running", label: "Running", count: c.running, tone: c.running > 0 ? "accent" : undefined },
    { id: "swarms", label: "Swarms", count: swarmCount },
    { id: "done", label: "Done", count: c.done },
    { id: "archived", label: "Archived", count: c.archived },
  ];

  const sourcePills: Array<{ id: "all" | SessionSource; label: string }> = [
    { id: "all", label: "All Sources" },
    { id: "agy", label: "AGY" },
    { id: "swarm", label: "Swarm" },
    { id: "paseo", label: "Paseo" },
    { id: "hermes", label: "Hermes" },
  ];

  return html`
    <section class="cc-root ha-tab-enter" aria-label="Fleet Command Center">
      <div class="cc-hero-strip" role="tablist" aria-label="Session triage filters">
        ${triageChips.map(
          (chip) => html`
            <button
              type="button"
              role="tab"
              aria-selected=${opts.triageFilter === chip.id ? "true" : "false"}
              class="cc-triage-chip ${opts.triageFilter === chip.id ? "is-active" : ""} ${chip.tone ? `tone-${chip.tone}` : ""}"
              @click=${() => opts.onTriageFilter(chip.id)}
            >
              <span>${chip.label}</span>
              <span class="cc-triage-count cc-num">${chip.count}</span>
            </button>
          `,
        )}
      </div>

      <div class="cc-filter-row">
        <div class="cc-source-pills" role="group" aria-label="Source filter">
          ${sourcePills.map(
            (p) => html`
              <button
                type="button"
                class="cc-pill-btn ${opts.sourceFilter === p.id ? "is-active" : ""}"
                @click=${() => opts.onSourceFilter(p.id)}
              >
                ${p.label}
              </button>
            `,
          )}
        </div>
        ${nodes.length > 0
          ? html`
              <select
                class="cc-select"
                aria-label="Filter by node"
                .value=${opts.nodeFilter}
                @change=${(e: Event) => opts.onNodeFilter((e.target as HTMLSelectElement).value)}
              >
                <option value="">All nodes</option>
                ${nodes.map((n) => html`<option value=${n}>${n}</option>`)}
              </select>
            `
          : nothing}
        <input
          type="search"
          class="cc-search"
          aria-label="Search sessions"
          placeholder="Search chats, summaries, nodes…"
          .value=${opts.search}
          @input=${(e: Event) => opts.onSearch((e.target as HTMLInputElement).value)}
        />
        ${opts.onNewSession
          ? html`<button type="button" class="ha-ui-btn" @click=${opts.onNewSession}>New Chat</button>`
          : nothing}
        ${opts.onRefresh
          ? html`<button type="button" class="ha-ui-btn" ?disabled=${Boolean(opts.loading)} @click=${opts.onRefresh}>Refresh</button>`
          : nothing}
      </div>

      <div class="cc-split">
        <div class="cc-list" aria-label="Fleet sessions list">
          ${rootItems.length === 0
            ? renderEmptyState({
                title: opts.loading ? "Loading Fleet Sessions…" : "No Matching Sessions",
                subtitle: "Adjust triage filters or start a new agent conversation.",
              })
            : rootItems.map((session) => {
                const children = (session.child_session_ids ?? [])
                  .map((cid) => byId.get(cid))
                  .filter((c): c is FleetSessionItem => Boolean(c));
                return renderSessionCard(session, {
                  selected: session.session_id === opts.activeSessionId,
                  expanded: opts.expandedSwarms.has(session.session_id),
                  children,
                  onSelect: opts.onSelectSession,
                  onToggleExpand: opts.onToggleSwarm,
                  onAnswerOption: opts.onAnswerOption,
                  onApprove: opts.onApprove,
                  onLifecycle: opts.onLifecycle,
                });
              })}
        </div>

        <div class="cc-detail" aria-label="Active session conversation">
          <div class="cc-detail-head">
            <div>
              <div class="cc-detail-title">${activeSession?.title ?? "New Fleet Chat"}</div>
              <div class="cc-detail-sub">
                ${activeSession
                  ? `${activeSession.node_name || "node"} · ${activeSession.source.toUpperCase()}${activeSession.model ? ` · ${activeSession.model}` : ""}${activeSession.mode ? ` · ${activeSession.mode}` : ""}`
                  : "Dispatch a prompt directly across your Antigravity fleet"}
              </div>
            </div>
            <div class="cc-meta-row">
              ${activeSession ? renderStatusPill(activeSession.triage_state.replace("_", " "), isAttentionState(activeSession.triage_state) ? "warn" : activeSession.triage_state === "running" ? "accent" : "neutral") : nothing}
            </div>
          </div>

          <div class="cc-messages">
            ${opts.loadingHistory
              ? html`<div class="cc-detail-sub">Loading transcript…</div>`
              : opts.messages.length === 0
                ? html`<div class="cc-detail-sub">Select a session on the left to inspect its transcript or send a message below.</div>`
                : opts.messages.map(
                    (m) => html`
                      <div class="cc-msg cc-msg-${m.role}">
                        <div class="cc-msg-author">${m.author || m.role}</div>
                        <div class="cc-msg-text">${m.text}</div>
                      </div>
                    `,
                  )}
          </div>

          ${activeSession?.pending_question
            ? html`
                <div class="cc-question-bar" role="group" aria-label="Answer pending question">
                  <span class="cc-question-prompt">${activeSession.pending_question.prompt}</span>
                  <div class="cc-question-actions">
                    ${(activeSession.pending_question.options ?? []).map(
                      (opt) => html`
                        <button
                          type="button"
                          class="cc-opt-btn ${opt.recommended ? "is-recommended" : ""}"
                          @click=${() => opts.onAnswerOption(activeSession, opt.index, opt.label)}
                        >
                          ${opt.label}
                        </button>
                      `,
                    )}
                    ${activeSession.pending_question.kind === "plan_approval" ||
                    activeSession.pending_question.kind === "permission"
                      ? html`
                          <button type="button" class="cc-opt-btn is-recommended" @click=${() => opts.onApprove(activeSession, true)}>Approve</button>
                          <button type="button" class="cc-opt-btn is-danger" @click=${() => opts.onApprove(activeSession, false)}>Reject</button>
                        `
                      : nothing}
                  </div>
                </div>
              `
            : nothing}

          <div class="cc-composer">
            ${canDictate && opts.onVoiceDictate
              ? html`
                  <button
                    type="button"
                    class="cc-icon-btn ${opts.dictating ? "is-recording" : ""}"
                    aria-label="Voice dictation"
                    @click=${opts.onVoiceDictate}
                  >
                    Mic
                  </button>
                `
              : nothing}
            <textarea
              class="cc-input"
              rows="2"
              aria-label="Message or reply"
              placeholder=${activeSession?.pending_question ? "Type a custom reply…" : "Send prompt or steer this agent…"}
              .value=${opts.draft}
              @input=${(e: Event) => opts.onDraftChange((e.target as HTMLTextAreaElement).value)}
              @keydown=${(e: KeyboardEvent) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  opts.onSend();
                }
              }}
            ></textarea>
            <button
              type="button"
              class="ha-ui-btn"
              ?disabled=${opts.sending || !opts.draft.trim()}
              @click=${opts.onSend}
            >
              ${opts.sending ? "Sending…" : "Send"}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}
