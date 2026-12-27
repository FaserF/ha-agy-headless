import { html, nothing, type TemplateResult } from "lit";
import type { FleetSessionItem, SessionTriageState } from "./types";

export interface SessionCardCallbacks {
  selected?: boolean;
  expanded?: boolean;
  children?: ReadonlyArray<FleetSessionItem>;
  onSelect: (session: FleetSessionItem) => void;
  onToggleExpand?: (sessionId: string) => void;
  onAnswerOption: (session: FleetSessionItem, optionIndex: number, label: string) => void;
  onApprove: (session: FleetSessionItem, approve: boolean) => void;
  onLifecycle: (
    session: FleetSessionItem,
    action: "pin" | "unpin" | "archive" | "unarchive" | "mute" | "unmute" | "cancel" | "compact" | "handoff" | "delete",
  ) => void;
}

const STATE_LABEL: Record<SessionTriageState, string> = {
  needs_input: "Input",
  waiting_approval: "Approval",
  blocked_quota: "Quota",
  error: "Error",
  running: "Running",
  done: "Done",
  idle: "Idle",
  archived: "Archived",
};

const SOURCE_LABEL: Record<string, string> = {
  agy: "AGY",
  swarm: "SWARM",
  paseo: "PASEO",
  hermes: "HERMES",
};

export function isAttentionState(state: SessionTriageState): boolean {
  return (
    state === "needs_input" ||
    state === "waiting_approval" ||
    state === "blocked_quota" ||
    state === "error"
  );
}

export function renderSessionCard(
  session: FleetSessionItem,
  cb: SessionCardCallbacks,
  isChild = false,
): TemplateResult {
  const sid = session.session_id;
  const steps = session.steps ?? [];
  const doneSteps = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const activeStep = steps.find((s) => s.status === "in_progress") ?? steps.find((s) => s.status === "pending");
  const pct = steps.length > 0 ? Math.round((doneSteps / steps.length) * 100) : 0;
  const q = session.pending_question;
  const childIds = session.child_session_ids ?? [];
  const hasChildren = childIds.length > 0 || (cb.children?.length ?? 0) > 0;
  const sourceLabel = SOURCE_LABEL[session.source] ?? session.source.toUpperCase();
  const stateClass = `cc-state-${session.triage_state}`;
  const isApproval = q?.kind === "plan_approval" || q?.kind === "permission";

  return html`
    <article
      class="cc-card ${stateClass} ${cb.selected ? "is-selected" : ""} ${isChild ? "is-child" : ""}"
      data-session-id=${sid}
      data-triage-state=${session.triage_state}
    >
      <div class="cc-card-head">
        <button
          type="button"
          class="cc-card-main"
          @click=${() => cb.onSelect(session)}
          aria-pressed=${cb.selected ? "true" : "false"}
        >
          <div class="cc-title-row">
            <span class="cc-title">${session.pinned ? "★ " : ""}${session.title || sid.slice(0, 8)}</span>
            <span class="cc-badge cc-badge-state">${STATE_LABEL[session.triage_state] ?? session.triage_state}</span>
          </div>
          <div class="cc-meta-row">
            <span class="cc-badge cc-badge-source">${sourceLabel}</span>
            ${session.node_name ? html`<span class="cc-badge">${session.node_name}</span>` : nothing}
            ${session.project ? html`<span class="cc-badge cc-badge-dim">${session.project}</span>` : nothing}
            <span class="cc-badge cc-badge-dim">${session.summary_source === "omniroute_cached" ? "AI" : "Local"}</span>
            ${typeof session.context_pct === "number"
              ? html`<span class="cc-badge cc-num">${Math.round(session.context_pct)}% ctx</span>`
              : nothing}
            ${session.muted ? html`<span class="cc-badge cc-badge-dim">Muted</span>` : nothing}
          </div>
          ${session.summary_1l
            ? html`<div class="cc-summary">${session.summary_1l}</div>`
            : nothing}
        </button>

        ${hasChildren && cb.onToggleExpand
          ? html`
              <button
                type="button"
                class="cc-icon-btn"
                aria-expanded=${cb.expanded ? "true" : "false"}
                aria-label="Toggle subagents"
                @click=${() => cb.onToggleExpand?.(sid)}
              >
                ${cb.expanded ? "▾" : "▸"} <span class="cc-num">${cb.children?.length || childIds.length}</span>
              </button>
            `
          : nothing}
      </div>

      ${steps.length > 0
        ? html`
            <div class="cc-steps" aria-label="Task progress">
              <div class="cc-progress-track">
                <div class="cc-progress-fill" style="width:${pct}%"></div>
              </div>
              <span class="cc-steps-label cc-num">${doneSteps}/${steps.length}</span>
              ${activeStep ? html`<span class="cc-steps-active">${activeStep.title}</span>` : nothing}
            </div>
          `
        : nothing}

      ${q
        ? html`
            <div class="cc-question-box" role="group" aria-label="Pending question">
              <div class="cc-question-prompt">${q.prompt}</div>
              <div class="cc-question-actions">
                ${(q.options ?? []).slice(0, 4).map(
                  (opt) => html`
                    <button
                      type="button"
                      class="cc-opt-btn ${opt.recommended ? "is-recommended" : ""}"
                      @click=${() => cb.onAnswerOption(session, opt.index, opt.label)}
                    >
                      ${opt.label}${opt.recommended ? " ★" : ""}
                    </button>
                  `,
                )}
                ${isApproval
                  ? html`
                      <button
                        type="button"
                        class="cc-opt-btn is-recommended"
                        @click=${() => cb.onApprove(session, true)}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        class="cc-opt-btn is-danger"
                        @click=${() => cb.onApprove(session, false)}
                      >
                        Reject
                      </button>
                    `
                  : nothing}
              </div>
            </div>
          `
        : nothing}

      <div class="cc-actions-row">
        <button
          type="button"
          class="cc-mini-btn"
          title=${session.pinned ? "Unpin" : "Pin"}
          @click=${() => cb.onLifecycle(session, session.pinned ? "unpin" : "pin")}
        >
          ${session.pinned ? "Unpin" : "Pin"}
        </button>
        <button
          type="button"
          class="cc-mini-btn"
          title=${session.archived ? "Unarchive" : "Archive"}
          @click=${() => cb.onLifecycle(session, session.archived ? "unarchive" : "archive")}
        >
          ${session.archived ? "Restore" : "Archive"}
        </button>
        <button
          type="button"
          class="cc-mini-btn"
          title=${session.muted ? "Unmute" : "Mute"}
          @click=${() => cb.onLifecycle(session, session.muted ? "unmute" : "mute")}
        >
          ${session.muted ? "Unmute" : "Mute"}
        </button>
        ${session.triage_state === "running"
          ? html`
              <button
                type="button"
                class="cc-mini-btn is-danger"
                @click=${() => cb.onLifecycle(session, "cancel")}
              >
                Stop
              </button>
            `
          : html`
              <button
                type="button"
                class="cc-mini-btn"
                @click=${() => cb.onLifecycle(session, "compact")}
              >
                Compact
              </button>
            `}
        <button
          type="button"
          class="cc-mini-btn"
          @click=${() => cb.onLifecycle(session, "handoff")}
        >
          Handoff
        </button>
      </div>

      ${cb.expanded && cb.children && cb.children.length > 0
        ? html`
            <div class="cc-children">
              ${cb.children.map((child) =>
                renderSessionCard(
                  child,
                  { ...cb, children: undefined, expanded: false, selected: false },
                  true,
                ),
              )}
            </div>
          `
        : nothing}
    </article>
  `;
}
