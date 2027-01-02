import type { HaChatSessionItem } from "@faserf/ha-ui";
import type { FleetSessionCounts, FleetSessionItem, FleetSessionsPayload, HassLike } from "./types";

export function emptyFleetCounts(): FleetSessionCounts {
  return {
    needs_input: 0,
    waiting_approval: 0,
    blocked_quota: 0,
    error: 0,
    running: 0,
    done: 0,
    idle: 0,
    archived: 0,
    total: 0,
  };
}

export function computeFleetCounts(sessions: ReadonlyArray<FleetSessionItem>): FleetSessionCounts {
  const counts = emptyFleetCounts();
  for (const s of sessions) {
    if (s.archived || s.triage_state === "archived") {
      counts.archived += 1;
      continue;
    }
    counts.total += 1;
    const stateKey = s.triage_state as string;
    if (stateKey in counts && stateKey !== "archived" && stateKey !== "total") {
      counts[s.triage_state] += 1;
    }
  }
  return counts;
}

export async function loadFleetSessions(
  host: { hass?: HassLike; [key: string]: any },
  fallbackLoadSessions: (h: { hass?: HassLike; [key: string]: any }) => Promise<void>,
): Promise<void> {
  if (!host.hass) return;
  const seq = Number(host._fleetLoadSeq || 0) + 1;
  host._fleetLoadSeq = seq;
  host._fleetLoading = true;
  try {
    const res = await host.hass.callWS<FleetSessionsPayload>({
      type: "agy_headless/fleet_sessions",
      include_archived: true,
      limit: 200,
    });
    if (host._fleetLoadSeq !== seq || host._disposed) return;
    const list = Array.isArray(res?.sessions) ? res.sessions : [];
    host._fleetSessions = list;
    host._fleetCounts = res?.counts && typeof res.counts.total === "number" ? res.counts : computeFleetCounts(list);
  } catch {
    await fallbackLoadSessions(host);
    if (host._fleetLoadSeq !== seq || host._disposed) return;
    const fallback: FleetSessionItem[] = (host._sessions || []).map((s: HaChatSessionItem) => ({
      session_id: s.id,
      id: s.id,
      source: "agy",
      node_entry_id: host._activeInst?.entry_id ?? "",
      node_name: host._activeInst?.name ?? "",
      project: s.group ?? "",
      title: s.title,
      triage_state: "idle",
      summary_1l: s.subtitle ?? "",
      summary_source: "local_heuristic",
      pinned: s.pinned,
      child_session_ids: [],
    }));
    host._fleetSessions = fallback;
    host._fleetCounts = computeFleetCounts(fallback);
  } finally {
    if (host._fleetLoadSeq === seq) host._fleetLoading = false;
  }
}

export async function subscribeFleet(host: {
  hass?: HassLike & {
    connection?: {
      subscribeMessage?: (cb: (ev: any) => void, msg: Record<string, unknown>) => Promise<() => void>;
    };
  };
  [key: string]: any;
}): Promise<void> {
  const conn = host.hass?.connection;
  if (!conn?.subscribeMessage || host._fleetUnsub || host._fleetSubscribing || host._disposed) return;
  host._fleetSubscribing = true;
  try {
    const unsub = await conn.subscribeMessage(
      (ev: any) => {
        if (host._disposed) return;
        if (ev?.type === "fleet_sessions_delta" && ev?.session?.session_id) {
          const item: FleetSessionItem = ev.session;
          const prev: FleetSessionItem[] = host._fleetSessions ?? [];
          const idx = prev.findIndex(
            (s) => s.session_id === item.session_id && (!item.node_entry_id || s.node_entry_id === item.node_entry_id),
          );
          const next = idx >= 0 ? [...prev.slice(0, idx), item, ...prev.slice(idx + 1)] : [item, ...prev];
          host._fleetSessions = next;
          host._fleetCounts = ev.counts && typeof ev.counts.total === "number" ? ev.counts : computeFleetCounts(next);
        }
      },
      { type: "agy_headless/subscribe_fleet" },
    );
    if (host._disposed) {
      unsub?.();
      host._fleetUnsub = undefined;
    } else {
      host._fleetUnsub = unsub;
    }
  } catch {
    host._fleetUnsub = undefined;
  } finally {
    host._fleetSubscribing = false;
  }
}

export async function answerFleetSession(
  host: { hass?: HassLike; [key: string]: any },
  session: FleetSessionItem,
  payload: { text?: string; option_indices?: number[]; approve?: boolean },
  reloadFleet: (h: { hass?: HassLike; [key: string]: any }) => Promise<void>,
): Promise<void> {
  if (!host.hass) return;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/answer_session",
      session_id: session.session_id,
      entry_id: session.node_entry_id || host._activeInst?.entry_id,
      source: session.source,
      ...payload,
    });
    if (res?.ok === false) host._err = res.error || "Answer failed.";
    else await reloadFleet(host);
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  }
}

export async function fleetSessionLifecycle(
  host: { hass?: HassLike; [key: string]: any },
  session: FleetSessionItem,
  action: "pin" | "unpin" | "archive" | "unarchive" | "mute" | "unmute" | "cancel" | "compact" | "handoff" | "delete" | "rename",
  extra: { target?: string; title?: string } | undefined,
  reloadFleet: (h: { hass?: HassLike; [key: string]: any }) => Promise<void>,
): Promise<void> {
  if (!host.hass) return;
  if (action === "delete" && !globalThis.confirm?.("Delete this session?")) return;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/session_lifecycle",
      session_id: session.session_id,
      action,
      entry_id: session.node_entry_id || host._activeInst?.entry_id,
      source: session.source,
      ...extra,
    });
    if (res?.ok === false) host._err = res.error || `Action ${action} failed.`;
    else await reloadFleet(host);
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  }
}
