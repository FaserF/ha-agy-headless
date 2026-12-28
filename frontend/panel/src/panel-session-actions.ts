import type { FleetSessionCounts, FleetSessionItem, FleetSessionsPayload, HassLike, QuotaNapStatus, UsageSummary } from "./types";
import type { HaChatMessage, HaChatSessionItem } from "@faserf/ha-ui";

export async function loadSessions(host: { hass?: HassLike; [key: string]: any }, queryOverride?: string): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  host._sessionsLoading = true;
  try {
    const q = (queryOverride ?? host._sessionSearch).trim();
    const res = await host.hass.callWS<{
      ok?: boolean;
      sessions?: Array<Record<string, unknown>>;
      total?: number;
      empty_count?: number;
      models?: Record<string, unknown>;
      settings?: Record<string, unknown>;
    }>({
      type: "agy_headless/sessions",
      entry_id: inst.entry_id,
      include_empty: host._showEmptySessions,
      limit: 200,
      ...(q ? { q } : {}),
    });
    const list = Array.isArray(res?.sessions) ? res.sessions : [];
    host._sessionsTotal = Number(res?.total ?? list.length);
    host._sessionsEmptyCount = Number(res?.empty_count ?? 0);
    host._sessions = list.map((s: any, idx: number) => ({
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
    if (res?.models) host._modelsInfo = res.models;
    if (res?.settings) host._settingsInfo = res.settings;
  } catch {
    host._sessions = [];
  } finally {
    host._sessionsLoading = false;
  }
}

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
    if (s.archived || s.triage_state === "archived") counts.archived += 1;
    else counts.total += 1;
    if (s.triage_state in counts && s.triage_state !== "archived") {
      counts[s.triage_state] += 1;
    }
  }
  return counts;
}

export async function loadFleetSessions(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  if (!host.hass) return;
  host._fleetLoading = true;
  try {
    const res = await host.hass.callWS<FleetSessionsPayload>({
      type: "agy_headless/fleet_sessions",
      include_archived: true,
      limit: 200,
    });
    const list = Array.isArray(res?.sessions) ? res.sessions : [];
    host._fleetSessions = list;
    host._fleetCounts = res?.counts ?? computeFleetCounts(list);
  } catch {
    await loadSessions(host);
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
    host._fleetLoading = false;
  }
}

export async function subscribeFleet(host: { hass?: HassLike & { connection?: { subscribeMessage?: (cb: (ev: any) => void, msg: Record<string, unknown>) => Promise<() => void> } }; [key: string]: any }): Promise<void> {
  const subFn = host.hass?.connection?.subscribeMessage;
  if (!subFn || host._fleetUnsub) return;
  try {
    host._fleetUnsub = await subFn(
      (ev: any) => {
        if (ev?.type === "fleet_sessions_delta" && ev?.session?.session_id) {
          const item: FleetSessionItem = ev.session;
          const prev: FleetSessionItem[] = host._fleetSessions ?? [];
          const idx = prev.findIndex((s) => s.session_id === item.session_id);
          const next = idx >= 0 ? [...prev.slice(0, idx), item, ...prev.slice(idx + 1)] : [item, ...prev];
          host._fleetSessions = next;
          host._fleetCounts = ev.counts ?? computeFleetCounts(next);
        }
      },
      { type: "agy_headless/subscribe_fleet" },
    );
  } catch {
    host._fleetUnsub = undefined;
  }
}

export async function answerFleetSession(
  host: { hass?: HassLike; [key: string]: any },
  session: FleetSessionItem,
  payload: { text?: string; option_indices?: number[]; approve?: boolean },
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
    else await loadFleetSessions(host);
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  }
}

export async function fleetSessionLifecycle(
  host: { hass?: HassLike; [key: string]: any },
  session: FleetSessionItem,
  action: "pin" | "unpin" | "archive" | "unarchive" | "mute" | "unmute" | "cancel" | "compact" | "handoff" | "delete" | "rename",
  extra?: { target?: string; title?: string },
): Promise<void> {
  if (!host.hass) return;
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
    else await loadFleetSessions(host);
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  }
}

export async function selectSession(host: { hass?: HassLike; [key: string]: any }, id: string): Promise<void> {
  host._activeSessionId = id;
  const inst = host._activeInst;
  if (!host.hass || !inst || !id) {
    host._messages = [];
    host._readOnlyActive = false;
    return;
  }
  const meta = host._sessions.find((s: any) => s.id === id);
  host._readOnlyActive = Boolean(meta?.readOnly);
  host._historyLoading = true;
  host._messages = [];
  try {
    const res = await host.hass.callWS<{
      ok?: boolean;
      read_only?: boolean;
      messages?: HaChatMessage[];
    }>({
      type: "agy_headless/session_history",
      entry_id: inst.entry_id,
      session_id: id,
      limit: 200,
    });
    host._readOnlyActive = Boolean(res?.read_only ?? meta?.readOnly);
    host._messages = Array.isArray(res?.messages) ? res.messages : [];
  } catch (err) {
    host._err = `Failed to load chat history: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._historyLoading = false;
  }
}

export async function sessionAction(host: { hass?: HassLike; [key: string]: any }, action: "pin" | "rename" | "delete", sessionId: string, extra?: { pinned?: boolean; title?: string }): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  if (action === "delete" && !globalThis.confirm?.("Delete this conversation?")) return;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/session_action",
      entry_id: inst.entry_id,
      action,
      session_id: sessionId,
      ...extra,
    });
    if (res?.ok) {
      if (action === "delete" && host._activeSessionId === sessionId) {
        host._activeSessionId = "";
        host._messages = [];
      }
      await host._loadSessions();
    } else {
      host._err = res?.error || `Session ${action} failed.`;
    }
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  }
}

export async function switchAccount(host: { hass?: HassLike; [key: string]: any }, email: string): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst || !email || host._switchingEmail) return;
  host._switchingEmail = email;
  host._err = "";
  host._setBusyAction?.({ label: `Switching to ${email}…`, detail: "Rotating token, waiting for ACP & resuming chats", step: 1, totalSteps: 3 });
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string; resumed_chats_count?: number; failed_session_ids?: string[] }>({
      type: "agy_headless/switch_account", entry_id: inst.entry_id, account: email,
    });
    if (res?.ok) {
      host._setBusyAction?.({ label: "Refreshing state…", step: 3, totalSteps: 3 });
      await host._load(true);
      const cnt = Number(res.resumed_chats_count || 0), failCnt = Array.isArray(res.failed_session_ids) ? res.failed_session_ids.length : 0;
      host._showToast?.(`Switched to ${email}${failCnt > 0 ? ` (${failCnt} resume failed)` : cnt > 0 ? ` (${cnt} resumed)` : ""}`, failCnt > 0 ? "warn" : "ok");
    } else host._showToast?.(`Switch failed: ${res?.error || "unknown error"}`, "err");
  } catch (err) { host._showToast?.(`Switch failed: ${err instanceof Error ? err.message : String(err)}`, "err"); } finally {
    host._setBusyAction?.(null); host._switchingEmail = "";
  }
}

export async function logoutAccount(host: { hass?: HassLike; [key: string]: any }, email: string): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst || !email) return;
  if (!globalThis.confirm?.(`Remove Google account ${email} from ${inst.name}?`)) return;
  host._switchingEmail = email;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/logout_account",
      entry_id: inst.entry_id,
      account: email,
    });
    if (res?.ok) {
      host._msg = `Removed account ${email}`;
      await host._load(true);
    } else {
      host._err = `Remove failed: ${res?.error || "unknown error"}`;
    }
  } catch (err) {
    host._err = `Remove failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._switchingEmail = "";
  }
}

export async function forceUpdateAgy(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  host._busy = true;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/update_settings",
      entry_id: inst.entry_id,
      action: "force_update",
    });
    if (res?.ok) host._msg = "Antigravity CLI update triggered.";
    else host._err = res?.error || "CLI update failed.";
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  } finally {
    host._busy = false;
  }
}

export async function updateRuntimeSetting(host: { hass?: HassLike; [key: string]: any }, updates: Record<string, unknown>): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/update_settings",
      entry_id: inst.entry_id,
      updates,
    });
    if (res?.ok) host._msg = "Runtime setting saved.";
    else host._err = res?.error || "Failed to update setting.";
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  }
}

export async function loadUsage(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; summary?: UsageSummary }>({
      type: "agy_headless/usage",
      entry_id: inst.entry_id,
    });
    if (res?.summary) host._usage = res.summary;
  } catch {
    // keep previous usage snapshot
  }
}

export function exportUsage(host: { hass?: HassLike; [key: string]: any }): void {
  const blob = new Blob([JSON.stringify(host._usage ?? {}, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `antigravity-usage-${host._activeInst?.name || "node"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function openOAuthModal(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  host._oauthOpen = true;
  host._oauthError = "";
  host._oauthUrl = "";
  host._oauthCode = "";
  host._oauthStatus = "Generating Google OAuth sign-in link…";
  host._oauthBusy = true;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; url?: string; error?: string; status?: string }>({
      type: "agy_headless/oauth_login",
      action: "start",
      entry_id: inst.entry_id,
    });
    if (res?.url) {
      host._oauthUrl = res.url;
      host._oauthStatus = "Open the link below, sign in, and paste the code or callback URL.";
    } else {
      host._oauthError = res?.error || "Could not generate Google OAuth URL.";
      host._oauthStatus = "";
    }
  } catch (err) {
    host._oauthError = err instanceof Error ? err.message : String(err);
    host._oauthStatus = "";
  } finally {
    host._oauthBusy = false;
  }
}

export async function submitOAuthCode(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  const inst = host._activeInst;
  const code = host._oauthCode.trim();
  if (!host.hass || !inst || !code) return;
  host._oauthBusy = true;
  host._oauthError = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string; status?: string }>({
      type: "agy_headless/oauth_login",
      action: "code",
      code,
      entry_id: inst.entry_id,
    });
    if (res?.ok) {
      host._oauthOpen = false;
      host._msg = "Google account linked successfully.";
      await host._load(true);
    } else {
      host._oauthError = res?.error || "Verification failed.";
    }
  } catch (err) {
    host._oauthError = err instanceof Error ? err.message : String(err);
  } finally {
    host._oauthBusy = false;
  }
}

export async function loadQuotaNap(host: { hass?: HassLike; [key: string]: any }, action: "status" | "poll" | "checkpoint" | "resume"): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst) return;
  host._quotanapLoading = true;
  try {
    const res = await host.hass.callWS<QuotaNapStatus & { status?: QuotaNapStatus }>({
      type: "agy_headless/quotanap_action",
      action,
      entry_id: inst.entry_id,
    });
    host._quotanap = res.status ? { ...res.status, offline: res.offline, error: res.error } : res;
    if (action === "checkpoint") host._msg = "QuotaNap checkpoint saved.";
    if (action === "poll") host._msg = "QuotaNap poll completed.";
  } catch (err) {
    host._err = err instanceof Error ? err.message : String(err);
  } finally {
    host._quotanapLoading = false;
  }
}

export async function refreshQuota(host: { hass?: HassLike; [key: string]: any }, entryId?: string): Promise<void> {
  if (!host.hass) return;
  host._busy = true;
  host._err = "";
  try {
    await host.hass.callService("agy_headless", "refresh_quota", entryId ? { entry_id: entryId, force: true } : { force: true });
    host._msg = "Quota refresh triggered.";
    await host._load();
  } catch (err) {
    host._err = `Refresh failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._busy = false;
  }
}

export async function restartInstance(host: { hass?: HassLike; [key: string]: any }, entryId: string): Promise<void> {
  if (!host.hass) return;
  host._busy = true;
  host._err = "";
  try {
    await host.hass.callService("agy_headless", "restart_instance", { entry_id: entryId });
    host._msg = "Instance restart requested.";
  } catch (err) {
    host._err = `Restart failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._busy = false;
  }
}

export async function compactSession(host: { hass?: HassLike; [key: string]: any }, sessionId: string): Promise<void> {
  const inst = host._activeInst;
  if (!host.hass || !inst || !sessionId) return;
  host._busy = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string }>({
      type: "agy_headless/compact_session",
      entry_id: inst.entry_id,
      session_id: sessionId,
    });
    if (res?.ok === false) {
      host._err = `Compact failed: ${res.error || "unknown error"}`;
    } else {
      host._msg = "Session context compacted.";
      await host._selectSession(sessionId);
    }
  } catch (err) {
    host._err = `Compact failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._busy = false;
  }
}

export async function sendPrompt(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  const inst = host._activeInst;
  const prompt = host._chatDraft.trim();
  if (!host.hass || !inst || !prompt || host._chatSending) return;
  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const msgId = `u-${Date.now()}`;
  host._messages = [...host._messages, { id: msgId, role: "user", author: "You", text: prompt, timestamp: now, status: "sending" }];
  host._chatDraft = "";
  host._chatSending = true;
  try {
    await host.hass.callService("agy_headless", "dispatch_thread", {
      entry_id: inst.entry_id,
      title: "Panel Dispatch",
      prompt,
    });
    host._messages = host._messages.map((m: any) => (m.id === msgId ? { ...m, status: "sent" } : m));
    await host._load();
    const summary = host._activeInst?.last_task_summary;
    if (summary) {
      host._messages = [
        ...host._messages,
        { id: `a-${Date.now()}`, role: "assistant", author: "Antigravity", text: summary, timestamp: now },
      ];
    }
  } catch (err) {
    host._messages = host._messages.map((m: any) => (m.id === msgId ? { ...m, status: "error" } : m));
    host._err = `Dispatch failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._chatSending = false;
  }
}
