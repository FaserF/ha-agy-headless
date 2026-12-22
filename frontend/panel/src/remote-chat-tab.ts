import { html, nothing, type TemplateResult } from "lit";
import { renderEmptyState, renderHeroCard, renderStatusPill } from "@faserf/ha-ui";
import type { AgyInstance } from "./types";

export const ANTIGRAVITY_REMOTE_BASE_URL = "https://antigravity.google.com/";
export const ANTIGRAVITY_DOWNLOAD_URL = "https://antigravity.google/download";
export const ANTIGRAVITY_ANDROID_URL =
  "https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity";
export const ANTIGRAVITY_IOS_URL = "https://antigravity.google/";

export function buildAntigravityRemoteUrl(activeAccount?: string | null): string {
  const email = String(activeAccount || "").trim();
  if (email) {
    return (
      "https://accounts.google.com/AccountChooser?continue=" +
      encodeURIComponent("https://antigravity.google.com") +
      "&Email=" +
      encodeURIComponent(email)
    );
  }
  return ANTIGRAVITY_REMOTE_BASE_URL;
}

export interface RemoteChatTabOptions {
  instance?: AgyInstance;
  cliVersion?: string;
  onCopyUrl?: (url: string) => void;
}

export function renderRemoteChatTab(opts: RemoteChatTabOptions): TemplateResult {
  const inst = opts.instance;
  if (!inst) {
    return renderEmptyState({
      title: "No Active Instance",
      subtitle: "Configure Antigravity Headless in Home Assistant Settings first.",
    });
  }

  const activeEmail = String(inst.active_account || "").trim();
  const remoteUrl = buildAntigravityRemoteUrl(activeEmail);
  const version = opts.cliVersion || inst.version;

  return html`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:12px">
      ${renderHeroCard({
        eyebrow: `Antigravity Remote · ${inst.name}`,
        value: "Remote Chat",
        subtitle: activeEmail
          ? `Opens directly with account ${activeEmail} pre-selected.`
          : "Open the official Antigravity Remote web workspace to chat and steer active sessions.",
        badge: renderStatusPill(inst.healthy ? "Instance Online" : "Instance Offline", inst.healthy ? "pos" : "neg"),
        actions: html`
          <a
            class="ha-ui-btn primary"
            href=${remoteUrl}
            target="_blank"
            rel="noopener noreferrer"
            style="text-decoration:none"
          >
            Open Antigravity Remote ↗
          </a>
          <button
            class="ha-ui-btn"
            @click=${() => opts.onCopyUrl?.(remoteUrl)}
          >
            Copy Link
          </button>
        `,
      })}

      <div class="ha-glass-card" style="display:flex;flex-direction:column;gap:10px">
        <div class="row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account & Runtime</div>
            <div style="font-size:0.95rem;font-weight:700;margin-top:2px">
              ${activeEmail || "No active Google account reported"}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${version ? renderStatusPill(`v${version}`, "accent") : nothing}
            ${renderStatusPill(inst.instance_type, "neutral")}
          </div>
        </div>
        <div style="font-size:0.8rem;color:var(--muted);line-height:1.45">
          The built-in Home Assistant chat view is currently paused. Use Antigravity Remote in your browser
          or the native mobile apps for the full real-time experience (diffs, approvals, and live agent steering).
        </div>
      </div>

      <div class="pool-grid">
        <div class="ha-glass-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;margin:0">
          <div>
            <div class="ha-hero-eyebrow">Desktop, CLI & Downloads</div>
            <strong style="display:block;font-size:0.98rem;margin-top:4px">Antigravity Download Hub</strong>
            <div style="font-size:0.8rem;color:var(--muted);margin-top:4px;line-height:1.4">
              Installers for Windows, macOS, Linux, and mobile app links.
            </div>
          </div>
          <div>
            <a class="ha-ui-btn" href=${ANTIGRAVITY_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" style="text-decoration:none">
              Download Page ↗
            </a>
          </div>
        </div>

        <div class="ha-glass-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;margin:0">
          <div>
            <div class="ha-hero-eyebrow">Mobile Apps</div>
            <strong style="display:block;font-size:0.98rem;margin-top:4px">iOS & Android</strong>
            <div style="font-size:0.8rem;color:var(--muted);margin-top:4px;line-height:1.4">
              Pair via QR code in <em>Settings → Environments → Enable Remote Control</em>.
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="ha-ui-btn" href=${ANTIGRAVITY_ANDROID_URL} target="_blank" rel="noopener noreferrer" style="text-decoration:none">
              Android (Play Store) ↗
            </a>
            <a class="ha-ui-btn" href=${ANTIGRAVITY_IOS_URL} target="_blank" rel="noopener noreferrer" style="text-decoration:none">
              iOS / iPadOS ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}
