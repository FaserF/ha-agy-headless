import type { HassLike } from "./types";

type SubHass = HassLike & {
  connection?: {
    subscribeMessage?: (cb: (ev: any) => void, msg: Record<string, unknown>) => Promise<() => void>;
  };
};

export async function subscribeState(host: { hass?: SubHass; [key: string]: any }): Promise<void> {
  const conn = host.hass?.connection;
  if (!conn?.subscribeMessage || host._stateUnsub || host._stateSubscribing || host._disposed) return;
  host._stateSubscribing = true;
  try {
    const unsub = await conn.subscribeMessage(
      (ev: any) => {
        if (host._disposed) return;
        if (ev?.type === "state_changed") {
          void host._load(true);
        } else if (ev?.type === "account_switched" && ev?.data?.to_email) {
          const d = ev.data;
          const cnt = Number(d.resumed_chats_count || 0);
          host._showToast?.(
            `Switched to ${d.to_email}${cnt > 0 ? ` (${cnt} chat${cnt === 1 ? "" : "s"} resumed)` : ""}`,
            "ok",
          );
          void host._load(true);
        } else if (ev?.type === "resume_failed") {
          const n = Array.isArray(ev?.data?.failed_session_ids) ? ev.data.failed_session_ids.length : 1;
          host._showToast?.(`Auto-resume failed for ${n} chat(s).`, "warn");
        } else if (ev?.type === "tos_alert") {
          const email = ev?.data?.email || ev?.data?.active_account;
          if (email) host._showToast?.(`ToS issue detected on ${email}.`, "err");
        } else if (ev?.type === "account_reactivated") {
          const email = ev?.data?.email || ev?.data?.active_account;
          if (email) host._showToast?.(`Account recovered: ${email}.`, "ok");
        }
      },
      { type: "agy_headless/subscribe_state" },
    );
    if (host._disposed) {
      unsub?.();
      host._stateUnsub = undefined;
    } else {
      host._stateUnsub = unsub;
    }
  } catch {
    host._stateUnsub = undefined;
  } finally {
    host._stateSubscribing = false;
  }
}
