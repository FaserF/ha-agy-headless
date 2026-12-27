import { describe, expect, it, vi } from "vitest";
import { render } from "lit";
import { filterFleetSessions, renderCommandCenterTab } from "./command-center-tab";
import type { FleetSessionCounts, FleetSessionItem } from "./types";

const SAMPLE_COUNTS: FleetSessionCounts = {
  needs_input: 1,
  waiting_approval: 1,
  blocked_quota: 0,
  error: 0,
  running: 1,
  done: 0,
  idle: 0,
  archived: 1,
  total: 3,
};

const SAMPLE_SESSIONS: FleetSessionItem[] = [
  {
    session_id: "s-1",
    source: "swarm",
    node_entry_id: "e-1",
    node_name: "node-a",
    project: "ha-agy-headless",
    title: "Optimize Hub",
    triage_state: "needs_input",
    summary_1l: "Waiting for wave approval",
    summary_source: "omniroute_cached",
    swarm_role: "coordinator",
    child_session_ids: ["s-2"],
    steps: [
      { title: "Plan", status: "done" },
      { title: "Build", status: "in_progress" },
    ],
    pending_question: {
      question_id: "q-1",
      kind: "ask_question",
      prompt: "Proceed with Wave B?",
      options: [
        { index: 0, label: "Yes, run it", recommended: true },
        { index: 1, label: "Wait" },
      ],
    },
  },
  {
    session_id: "s-2",
    source: "paseo",
    node_entry_id: "e-1",
    node_name: "node-a",
    project: "ha-agy-headless",
    title: "Worker 1",
    triage_state: "running",
    summary_1l: "Running tests",
    summary_source: "local_heuristic",
    parent_session_id: "s-1",
    child_session_ids: [],
  },
  {
    session_id: "s-3",
    source: "agy",
    node_entry_id: "e-2",
    node_name: "node-b",
    project: "demo",
    title: "Old Chat",
    triage_state: "archived",
    summary_1l: "Done weeks ago",
    summary_source: "local_heuristic",
    archived: true,
    child_session_ids: [],
  },
];

describe("command-center-tab", () => {
  it("filters sessions by triage, source, and hides archived by default", () => {
    expect(filterFleetSessions(SAMPLE_SESSIONS, "all", "all", "", "").map((s) => s.session_id)).toEqual(["s-1", "s-2"]);
    expect(filterFleetSessions(SAMPLE_SESSIONS, "needs_attention", "all", "", "").map((s) => s.session_id)).toEqual(["s-1"]);
    expect(filterFleetSessions(SAMPLE_SESSIONS, "swarms", "all", "", "").map((s) => s.session_id)).toEqual(["s-1"]);
    expect(filterFleetSessions(SAMPLE_SESSIONS, "all", "paseo", "", "").map((s) => s.session_id)).toEqual(["s-2"]);
    expect(filterFleetSessions(SAMPLE_SESSIONS, "archived", "all", "", "").map((s) => s.session_id)).toEqual(["s-3"]);
  });

  it("renders inline option chips and fires answer/swarm callbacks", () => {
    const onAnswerOption = vi.fn();
    const onToggleSwarm = vi.fn();
    const container = document.createElement("div");
    render(
      renderCommandCenterTab({
        sessions: SAMPLE_SESSIONS,
        counts: SAMPLE_COUNTS,
        triageFilter: "all",
        sourceFilter: "all",
        nodeFilter: "",
        search: "",
        activeSessionId: "s-1",
        expandedSwarms: new Set(["s-1"]),
        messages: [],
        draft: "",
        sending: false,
        onTriageFilter: vi.fn(),
        onSourceFilter: vi.fn(),
        onNodeFilter: vi.fn(),
        onSearch: vi.fn(),
        onSelectSession: vi.fn(),
        onToggleSwarm,
        onAnswerOption,
        onApprove: vi.fn(),
        onLifecycle: vi.fn(),
        onDraftChange: vi.fn(),
        onSend: vi.fn(),
      }),
      container,
    );

    expect(container.textContent).toContain("Optimize Hub");
    expect(container.textContent).toContain("Worker 1");
    expect(container.textContent).toContain("Proceed with Wave B?");

    const optBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Yes, run it"),
    );
    expect(optBtn).toBeTruthy();
    optBtn?.click();
    expect(onAnswerOption).toHaveBeenCalledWith(SAMPLE_SESSIONS[0], 0, "Yes, run it");

    const toggleBtn = container.querySelector('button[aria-label="Toggle subagents"]') as HTMLButtonElement | null;
    toggleBtn?.click();
    expect(onToggleSwarm).toHaveBeenCalledWith("s-1");
  });
});
