import type { FleetSessionItem, HassLike } from "./types";

export async function sendPrompt(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  const inst = host._activeInst;
  const prompt = host._chatDraft.trim();
  if (!host.hass || !inst || !prompt || host._chatSending) return;
  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const msgId = `u-${Date.now()}`;
  const activeSid = String(host._activeSessionId || "").trim();
  const activeFleet: FleetSessionItem | undefined = activeSid
    ? (host._fleetSessions ?? []).find((s: FleetSessionItem) => s.session_id === activeSid)
    : undefined;

  host._messages = [...host._messages, { id: msgId, role: "user", author: "You", text: prompt, timestamp: now, status: "sending" }];
  host._chatDraft = "";
  host._chatSending = true;
  try {
    let replyText = "";
    if (activeFleet?.pending_question) {
      const res = await host.hass.callWS<{ ok?: boolean; error?: string; output?: string; response?: string }>({
        type: "agy_headless/answer_session",
        session_id: activeFleet.session_id,
        entry_id: activeFleet.node_entry_id || inst.entry_id,
        source: activeFleet.source,
        text: prompt,
      });
      if (res?.ok === false) throw new Error(res.error || "Answer failed");
      replyText = String(res?.output || res?.response || "");
    } else if (activeFleet && activeFleet.source !== "agy") {
      throw new Error(`Direct reply is unavailable for ${activeFleet.source} session without a pending question.`);
    } else if (activeSid && !host._readOnlyActive && (!activeFleet || activeFleet.source === "agy")) {
      const res = await host.hass.callWS<{ ok?: boolean; error?: string; output?: string; response?: string; text?: string }>({
        type: "agy_headless/send_prompt",
        entry_id: activeFleet?.node_entry_id || inst.entry_id,
        session_id: activeSid,
        prompt,
      });
      if (res?.ok === false) throw new Error(res.error || "Send failed");
      replyText = String(res?.output || res?.response || res?.text || "");
    } else {
      await host.hass.callService("agy_headless", "dispatch_thread", {
        entry_id: inst.entry_id,
        title: "Panel Dispatch",
        prompt,
      });
    }
    host._messages = host._messages.map((m: any) => (m.id === msgId ? { ...m, status: "sent" } : m));
    await host._load(true);
    const summary = replyText || (!activeSid ? host._activeInst?.last_task_summary : "");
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
