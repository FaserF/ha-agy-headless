import { html, nothing, type TemplateResult } from "lit";
import {
  type HaChatMessage,
  getStoredFaserfTheme,
  renderChatComposer,
  renderChatThread,
  renderEmptyState,
  renderSegmentedControl,
  renderStatusPill,
} from "../../shared/ha-ui";
import type { AgyInstance } from "./types";

export interface ChatTabOptions {
  instance?: AgyInstance;
  mode: "embedded" | "native";
  onModeChange: (m: "embedded" | "native") => void;
  messages: HaChatMessage[];
  draft: string;
  sending: boolean;
  onDraftChange: (v: string) => void;
  onSend: () => void;
}

export function renderChatTab(opts: ChatTabOptions): TemplateResult {
  const inst = opts.instance;
  if (!inst) {
    return renderEmptyState({
      title: "No Active Instance",
      subtitle: "Configure Antigravity Headless in Home Assistant Settings first.",
    });
  }
  const hasIngress = Boolean(inst.ingress_url);
  const useEmbedded = hasIngress && opts.mode === "embedded";
  const theme = getStoredFaserfTheme();
  const embedSrc = hasIngress
    ? `${inst.ingress_url}${String(inst.ingress_url).includes("?") ? "&" : "?"}theme=${encodeURIComponent(theme)}`
    : "";

  return html`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:8px">
          ${renderStatusPill(inst.name, inst.healthy ? "pos" : "neg")}
          ${hasIngress ? renderStatusPill("Full ACP Chat + /btw + /artifact", "accent") : renderStatusPill("Remote Dispatch", "neutral")}
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          ${hasIngress
            ? renderSegmentedControl(
                [
                  { id: "embedded", label: "Full Chat UI" },
                  { id: "native", label: "Quick Dispatch" },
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
            <div class="ha-glass-card" style="padding:0;overflow:hidden;height:calc(100vh - 205px);min-height:480px">
              <iframe
                src=${embedSrc}
                title="${inst.name} Chat"
                style="width:100%;height:100%;border:0;display:block;background:transparent"
                allow="microphone; clipboard-read; clipboard-write"
              ></iframe>
            </div>
          `
        : html`
            <div class="ha-chat-shell">
              ${renderChatThread(
                opts.messages,
                `Dispatch to ${inst.name}`,
                "Send a prompt directly to this remote Antigravity instance.",
              )}
              ${renderChatComposer({
                value: opts.draft,
                placeholder: `Ask ${inst.name} to analyze, code, or run a task...`,
                sending: opts.sending,
                sendLabel: "Dispatch",
                onInput: opts.onDraftChange,
                onSend: opts.onSend,
              })}
            </div>
          `}
    </div>
  `;
}
