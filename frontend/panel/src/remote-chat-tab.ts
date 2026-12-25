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
    <div class="ha-tab-enter ha-stack">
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

      <div class="ha-glass-card ha-stack-sm">
        <div class="ha-row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account & Runtime</div>
            <div class="agy-fs-md agy-fw-700 agy-mt-2">
              ${activeEmail || "No active Google account reported"}
            </div>
          </div>
          <div class="ha-btn-row">
            ${version ? renderStatusPill(`v${version}`, "accent") : nothing}
            ${renderStatusPill(inst.instance_type, "neutral")}
          </div>
        </div>
        <div class="ha-muted agy-fs-sm3 agy-lh">
          The built-in Home Assistant chat view is currently paused. Use Antigravity Remote in your browser
          or the native mobile apps for the full real-time experience (diffs, approvals, and live agent steering).
        </div>
      </div>

      <div class="pool-grid">
        <div class="ha-glass-card ha-stack-sm agy-card-eq">
          <div>
            <div class="ha-hero-eyebrow">Desktop, CLI & Downloads</div>
            <strong class="agy-card-title">Antigravity Download Hub</strong>
            <div class="ha-muted agy-fs-sm3 agy-mt-4 agy-lh">
              Installers for Windows, macOS, Linux, and mobile app links.
            </div>
          </div>
          <div>
            <a class="ha-ui-btn" href=${ANTIGRAVITY_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">
              Download Page ↗
            </a>
          </div>
        </div>

        <div class="ha-glass-card ha-stack-sm agy-card-eq">
          <div>
            <div class="ha-hero-eyebrow">Mobile Apps</div>
            <strong class="agy-card-title">iOS & Android</strong>
            <div class="ha-muted agy-fs-sm3 agy-mt-4 agy-lh">
              Pair via QR code in <em>Settings → Environments → Enable Remote Control</em>.
            </div>
          </div>
          <div class="ha-row-wrap">
            <a class="ha-ui-btn" href=${ANTIGRAVITY_ANDROID_URL} target="_blank" rel="noopener noreferrer">
              Android (Play Store) ↗
            </a>
            <a class="ha-ui-btn" href=${ANTIGRAVITY_IOS_URL} target="_blank" rel="noopener noreferrer">
              iOS / iPadOS ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}
