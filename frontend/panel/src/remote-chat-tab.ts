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
    <div class="ha-tab-enter agy-u-63bcac">
      ${renderHeroCard({
        eyebrow: `Antigravity Remote · ${inst.name}`,
        value: "Remote Chat",
        subtitle: activeEmail
          ? `Opens directly with account ${activeEmail} pre-selected.`
          : "Open the official Antigravity Remote web workspace to chat and steer active sessions.",
        badge: renderStatusPill(inst.healthy ? "Instance Online" : "Instance Offline", inst.healthy ? "pos" : "neg"),
        actions: html`
          <a
            class="ha-ui-btn primary agy-u-80d654"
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

      <div class="ha-glass-card agy-u-48c2b9">
        <div class="row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account & Runtime</div>
            <div class="agy-u-c9f7f4">
              ${activeEmail || "No active Google account reported"}
            </div>
          </div>
          <div class="agy-u-4f2b35">
            ${version ? renderStatusPill(`v${version}`, "accent") : nothing}
            ${renderStatusPill(inst.instance_type, "neutral")}
          </div>
        </div>
        <div class="agy-u-83d897">
          The built-in Home Assistant chat view is currently paused. Use Antigravity Remote in your browser
          or the native mobile apps for the full real-time experience (diffs, approvals, and live agent steering).
        </div>
      </div>

      <div class="pool-grid">
        <div class="ha-glass-card agy-u-ac7186">
          <div>
            <div class="ha-hero-eyebrow">Desktop, CLI & Downloads</div>
            <strong class="agy-u-35c807">Antigravity Download Hub</strong>
            <div class="agy-u-c83062">
              Installers for Windows, macOS, Linux, and mobile app links.
            </div>
          </div>
          <div>
            <a class="ha-ui-btn agy-u-80d654" href=${ANTIGRAVITY_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">
              Download Page ↗
            </a>
          </div>
        </div>

        <div class="ha-glass-card agy-u-ac7186">
          <div>
            <div class="ha-hero-eyebrow">Mobile Apps</div>
            <strong class="agy-u-35c807">iOS & Android</strong>
            <div class="agy-u-c83062">
              Pair via QR code in <em>Settings → Environments → Enable Remote Control</em>.
            </div>
          </div>
          <div class="agy-u-b32917">
            <a class="ha-ui-btn agy-u-80d654" href=${ANTIGRAVITY_ANDROID_URL} target="_blank" rel="noopener noreferrer">
              Android (Play Store) ↗
            </a>
            <a class="ha-ui-btn agy-u-80d654" href=${ANTIGRAVITY_IOS_URL} target="_blank" rel="noopener noreferrer">
              iOS / iPadOS ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}
