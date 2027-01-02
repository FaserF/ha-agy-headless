import { html, nothing, type TemplateResult } from "lit";
import {
  renderDualQuotaBars,
  renderEmptyState,
  renderHeroCard,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import {
  fmtFutureCountdown,
  formatTierLabel,
  isExhaustedAccount,
  isUnknownAccount,
} from "./quota-utils";
import { renderBusyButtonLabel } from "./busy-progress";
import { renderOsUpdatesBadge } from "./os-updates-card";
import type { AccountQuota, AgyInstance } from "./types";

const TOS_BAD = new Set(["tos_violation", "family_tos_ban", "verification_required", "validation_required", "account_ineligible", "http_403"]);
const isTosBad = (inst: AgyInstance, acc?: AccountQuota) => acc?.tos_healthy === false || inst.tos_healthy === false || TOS_BAD.has(String(inst.tos_status || "").toLowerCase());

export interface OverviewTabOptions {
  loaded: boolean;
  instance?: AgyInstance;
  busy: boolean;
  modelsInfo: Record<string, unknown>;
  nodeCount?: number;
  onOpenChat: () => void;
  onOpenPool: () => void;
  onOpenCluster?: () => void;
  onOpenAdmin?: (entryId?: string) => void;
  onRenameNode?: (entryId: string) => void;
  onForceQuota?: (entryId: string) => void;
  onRefreshQuota: (entryId: string) => void;
  onSyncModels: () => void;
  onForceUpdate: () => void;
  onModeChange: (mode: string) => void;
  onOsInstall?: (entryId: string) => void;
}

function renderActiveAccountQuotaCard(
  inst: AgyInstance,
  activeAcc: AccountQuota | undefined,
  onOpenPool: () => void,
): TemplateResult {
  const email = activeAcc?.email || inst.active_account;
  if (!email) {
    return html`
      <div class="ha-glass-card">
        <div class="ha-row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account Quota</div>
            <div class="ha-hero-sub agy-mt-4">No active Google account reported.</div>
          </div>
          <button class="ha-ui-btn" @click=${onOpenPool}>Manage Pool</button>
        </div>
      </div>
    `;
  }

  const tosBanned = isTosBad(inst, activeAcc);
  const exhausted = activeAcc ? isExhaustedAccount(activeAcc) : Boolean(inst.quota_exhausted);
  const unknown = activeAcc ? isUnknownAccount(activeAcc) : true;
  const g5 = activeAcc?.gemini_5h_pct ?? activeAcc?.quota_pct ?? null;
  const gw = activeAcc?.gemini_weekly_pct ?? null;
  const c5 = activeAcc?.claude_5h_pct ?? activeAcc?.claude_pct ?? null;
  const statusPill = tosBanned
    ? renderStatusPill("ToS Banned", "neg")
    : exhausted
      ? renderStatusPill("Exhausted", "warn")
      : unknown
        ? renderStatusPill("Unknown", "neutral")
        : renderStatusPill("Ready", "pos");
  const tierLabel = activeAcc ? formatTierLabel(activeAcc) : "";
  const ageMin =
    activeAcc?.last_checked && activeAcc.last_checked > 0
      ? Math.max(0, Math.round((Date.now() / 1000 - Number(activeAcc.last_checked)) / 60))
      : null;

  return html`
    <div class="ha-glass-card">
      <div class="ha-row-between agy-gap-10">
        <div class="ha-flex-1 agy-basis-180">
          <div class="ha-hero-eyebrow">
            Active Account Quota${ageMin !== null ? ` · checked ${ageMin}m ago` : ""}
          </div>
          <div class="ha-truncate agy-fs-md agy-fw-700 agy-mt-4"
            title=${email}
          >
            ${email}
          </div>
        </div>
        <div class="ha-btn-row">
          ${tierLabel && tierLabel !== "Unknown" ? renderStatusPill(tierLabel, "accent") : nothing}
          ${statusPill}
          <button class="ha-ui-btn sm" @click=${onOpenPool}>
            Quota & Pool
          </button>
        </div>
      </div>
      ${renderDualQuotaBars([
        {
          label: "Gemini 5h",
          pct: g5,
          blocked: tosBanned,
          exhausted: !tosBanned && g5 !== null && g5 <= 0.01,
          resetText: fmtFutureCountdown("resets in", activeAcc?.cooldown_until),
        },
        {
          label: "Gemini 7d Weekly",
          pct: gw,
          blocked: tosBanned,
          exhausted: !tosBanned && gw !== null && gw <= 0.01,
          resetText: fmtFutureCountdown("resets in", activeAcc?.gemini_weekly_reset),
        },
        {
          label: "Claude 5h",
          pct: c5,
          blocked: tosBanned,
          exhausted: !tosBanned && c5 !== null && c5 <= 0.01,
          resetText: fmtFutureCountdown("resets in", activeAcc?.claude_reset),
        },
      ])}
    </div>
  `;
}

export function renderOverviewTab(opts: OverviewTabOptions): TemplateResult {
  const inst = opts.instance;
  if (!opts.loaded) return renderSkeletonCards(3, 96);
  if (!inst) {
    return renderEmptyState({
      title: "No Antigravity Headless Instance",
      subtitle: "Configure Antigravity Headless in Home Assistant Settings to view health & quotas.",
    });
  }

  const activeAcc =
    inst.active_account_quota ??
    inst.accounts?.find((a) => a.active || (inst.active_account && a.email === inst.active_account));
  const tosBanned = isTosBad(inst, activeAcc);
  const exhausted = activeAcc ? isExhaustedAccount(activeAcc) : Boolean(inst.quota_exhausted);
  const badgeLabel = !inst.healthy
    ? "Unreachable"
    : tosBanned
      ? "ToS Issue"
      : exhausted
        ? "Exhausted"
        : "Healthy";
  const tone = !inst.healthy || tosBanned ? "neg" : exhausted ? "warn" : "pos";

  const healthyCount = inst.healthy_accounts ?? inst.accounts?.filter((a) => a.status === "ok").length ?? 0;
  const totalCount = inst.total_accounts ?? inst.accounts?.length ?? 0;

  return html`
    <div class="ha-tab-enter">
      ${renderHeroCard({
        eyebrow: inst.name || "Antigravity Headless",
        value: inst.healthy ? "Online" : "Offline",
        subtitle: inst.active_account ? `Active account: ${inst.active_account}` : "No active account reported",
        badge: renderStatusPill(badgeLabel, tone),
        actions: html`
          ${(opts.nodeCount ?? 0) > 1 && opts.onOpenCluster
            ? html`<button class="ha-ui-btn" @click=${opts.onOpenCluster}>Cluster (${opts.nodeCount})</button>`
            : nothing}
          ${opts.onOpenAdmin
            ? html`<button class="ha-ui-btn" @click=${() => opts.onOpenAdmin!(inst.entry_id)}>Admin</button>`
            : nothing}
          ${opts.onRenameNode
            ? html`<button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onRenameNode!(inst.entry_id)}>Rename</button>`
            : nothing}
          <button class="ha-ui-btn" @click=${opts.onOpenChat}>Open Remote</button>
          <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onRefreshQuota(inst.entry_id)}>
            ${renderBusyButtonLabel(opts.busy, "Refresh", "Refreshing…")}
          </button>
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => (opts.onForceQuota ? opts.onForceQuota(inst.entry_id) : opts.onRefreshQuota(inst.entry_id))}>
            ${renderBusyButtonLabel(opts.busy, "Force Quota", "Probing…")}
          </button>
        `,
      })}

      ${renderActiveAccountQuotaCard(inst, activeAcc, opts.onOpenPool)}

      <div class="ha-kpi-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Runtime</div>
          <div class="ha-kpi-value sm">${inst.instance_type}</div>
          <div class="ha-hero-sub">${inst.version ? `v${inst.version}` : "Version unknown"}</div>
        </div>
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Account Pool</div>
          <div class="ha-kpi-value sm">
            ${healthyCount} / ${totalCount} Healthy
          </div>
          <div class="ha-hero-sub">
            ${inst.plan_tier === "pro_trial"
              ? "Pro Trial ($35/wk · $5/5h)"
              : inst.plan_tier === "pro"
                ? "Pro ($100/wk · $15/5h)"
                : inst.plan_tier === "plus"
                  ? "Plus ($50/wk · $8/5h)"
                  : inst.plan_tier === "ultra"
                    ? "Ultra ($250/wk · $25/5h)"
                    : inst.subscription || "Auto-failover pool"}
          </div>
        </div>
      </div>

      <div class="ha-glass-card">
        <div class="ha-row-between agy-mb-10">
          <div>
            <div class="ha-hero-eyebrow">Runtime & Model Controls</div>
            <div class="ha-hero-sub">Model, execution mode, CLI update & quick actions (Ctrl+K)</div>
          </div>
          <div class="ha-row-wrap">
            <button class="ha-ui-btn" ?disabled=${opts.busy || !inst.healthy} @click=${opts.onSyncModels}>Sync Models</button>
            <button class="ha-ui-btn primary" ?disabled=${opts.busy || !inst.healthy} @click=${opts.onForceUpdate}>Force Update agy</button>
          </div>
        </div>
        <div class="ha-kpi-grid agy-mb-0">
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">Current Model</div>
            <div class="agy-fs-md2 agy-fw-600">${String(opts.modelsInfo.currentModel || "agy default")}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">Mode</div>
            <select
              class="ha-input full"
              .value=${String(opts.modelsInfo.currentMode || "auto")}
              @change=${(e: Event) => opts.onModeChange((e.target as HTMLSelectElement).value)}
            >
              <option value="auto">auto</option>
              <option value="plan">plan</option>
              <option value="accept-edits">accept-edits</option>
              <option value="default">default</option>
            </select>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">Context Window</div>
            <div class="agy-fs-md2 agy-fw-600">${opts.modelsInfo.contextWindow ? String(opts.modelsInfo.contextWindow) : "—"}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow agy-mb-4">CLI Version</div>
            <div class="agy-fs-md2 agy-fw-600">${inst.version ? `v${inst.version}` : "—"}</div>
          </div>
        </div>
      </div>

      ${inst.os_updates
        ? html`
            <div class="ha-glass-card">
              <div class="ha-row-between agy-gap-10 agy-wrap">
                <div class="ha-row-wrap">
                  <div class="ha-hero-eyebrow">System & Packages</div>
                  ${renderOsUpdatesBadge(inst.os_updates)}
                </div>
                <div class="ha-btn-row">
                  ${opts.onOsInstall &&
                  Number(inst.os_updates.pending_count ?? 0) > 0 &&
                  !inst.os_updates.skipped &&
                  !inst.os_updates.in_progress
                    ? html`<button
                        class="ha-ui-btn primary sm"
                        ?disabled=${opts.busy || !inst.healthy}
                        @click=${() => opts.onOsInstall!(inst.entry_id)}
                      >
                        Install Updates
                      </button>`
                    : nothing}
                  ${opts.onOpenAdmin
                    ? html`<button
                        class="ha-ui-btn sm"
                        @click=${() => opts.onOpenAdmin!(inst.entry_id)}
                      >
                        Details
                      </button>`
                    : nothing}
                </div>
              </div>
            </div>
          `
        : nothing}

      ${inst.last_task_summary
        ? html`
            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Latest Task Summary</div>
              <p class="agy-body-text">${inst.last_task_summary}</p>
            </div>
          `
        : nothing}
    </div>
  `;
}
