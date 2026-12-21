import { html, nothing, type TemplateResult } from "lit";
import { renderEmptyState, renderHeroCard, renderSkeletonCards, renderStatusPill } from "@faserf/ha-ui";
import {
  formatAccountReset,
  formatTierLabel,
  isExhaustedAccount,
  isUnknownAccount,
} from "./quota-utils";
import type { AccountQuota, AgyInstance } from "./types";

export interface OverviewTabOptions {
  loaded: boolean;
  instance?: AgyInstance;
  busy: boolean;
  modelsInfo: Record<string, unknown>;
  onOpenChat: () => void;
  onOpenPool: () => void;
  onRefreshQuota: (entryId: string) => void;
  onSyncModels: () => void;
  onForceUpdate: () => void;
  onModeChange: (mode: string) => void;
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
        <div class="row-between">
          <div>
            <div class="ha-hero-eyebrow">Active Account Quota</div>
            <div class="ha-hero-sub" style="margin-top:4px">No active Google account reported.</div>
          </div>
          <button class="ha-ui-btn" @click=${onOpenPool}>Manage Pool</button>
        </div>
      </div>
    `;
  }

  const tosBanned = activeAcc?.tos_healthy === false || inst.tos_status === "tos_violation";
  const exhausted = activeAcc ? isExhaustedAccount(activeAcc) : Boolean(inst.quota_exhausted);
  const unknown = activeAcc ? isUnknownAccount(activeAcc) : true;
  const hasPct = activeAcc?.quota_pct !== null && activeAcc?.quota_pct !== undefined;
  const pct = tosBanned || exhausted ? 0 : hasPct ? Math.max(0, Math.min(100, Number(activeAcc!.quota_pct))) : 0;
  const fillCls = tosBanned || exhausted || (hasPct && pct < 15) ? "neg" : hasPct && pct < 40 ? "warn" : "";
  const statusPill = tosBanned
    ? renderStatusPill("ToS Banned", "neg")
    : exhausted
      ? renderStatusPill("Exhausted", "warn")
      : unknown
        ? renderStatusPill("Unknown", "neutral")
        : renderStatusPill("Ready", "pos");
  const tierLabel = activeAcc ? formatTierLabel(activeAcc) : "";
  const resetText = activeAcc ? formatAccountReset(activeAcc) : "";

  return html`
    <div class="ha-glass-card">
      <div class="row-between" style="gap:10px">
        <div style="min-width:0;flex:1 1 180px">
          <div class="ha-hero-eyebrow">Active Account Quota</div>
          <div
            style="font-size:0.95rem;font-weight:700;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"
            title=${email}
          >
            ${email}
          </div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          ${tierLabel && tierLabel !== "Unknown" ? renderStatusPill(tierLabel, "accent") : nothing}
          ${statusPill}
          <button class="ha-ui-btn" style="padding:5px 10px;font-size:0.78rem" @click=${onOpenPool}>
            Manage Pool
          </button>
        </div>
      </div>
      <div class="quota-track" aria-label="Active account remaining quota ${hasPct || exhausted || tosBanned ? pct : 0}%">
        <div class="quota-fill ${fillCls}" style="width:${hasPct || exhausted || tosBanned ? pct : 0}%"></div>
      </div>
      <div class="row-between" style="margin-top:8px;font-size:0.8rem;color:var(--muted)">
        <span>
          Gemini:
          <strong style="color:var(--primary-text-color)">
            ${hasPct || exhausted || tosBanned ? `${pct.toFixed(0)}%` : "—"}
          </strong>
          ${activeAcc?.gemini_weekly_pct !== null && activeAcc?.gemini_weekly_pct !== undefined
            ? ` (7d: ${tosBanned || exhausted ? 0 : Number(activeAcc.gemini_weekly_pct).toFixed(0)}%)`
            : ""}
          ${activeAcc?.claude_pct !== null && activeAcc?.claude_pct !== undefined
            ? ` · Claude: ${tosBanned ? 0 : Number(activeAcc.claude_pct).toFixed(0)}%`
            : ""}
        </span>
        ${resetText ? html`<span>${resetText}</span>` : nothing}
      </div>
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
  const tosBanned = activeAcc?.tos_healthy === false || inst.tos_status === "tos_violation";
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
          <button class="ha-ui-btn" @click=${opts.onOpenChat}>Open Chat</button>
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onRefreshQuota(inst.entry_id)}>
            Refresh Quota
          </button>
        `,
      })}

      ${renderActiveAccountQuotaCard(inst, activeAcc, opts.onOpenPool)}

      <div class="ha-kpi-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Runtime</div>
          <div style="font-size:1.15rem;font-weight:700;margin-top:4px">${inst.instance_type}</div>
          <div class="ha-hero-sub">${inst.version ? `v${inst.version}` : "Version unknown"}</div>
        </div>
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Account Pool</div>
          <div style="font-size:1.15rem;font-weight:700;margin-top:4px">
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
        <div class="row-between" style="margin-bottom:10px">
          <div>
            <div class="ha-hero-eyebrow">Runtime & Model Controls</div>
            <div class="ha-hero-sub">Model, execution mode, CLI update & quick actions (Ctrl+K)</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onSyncModels}>Sync Models</button>
            <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${opts.onForceUpdate}>Force Update agy</button>
          </div>
        </div>
        <div class="ha-kpi-grid" style="margin-bottom:0">
          <div>
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">Current Model</div>
            <div style="font-size:0.88rem;font-weight:600">${String(opts.modelsInfo.currentModel || "agy default")}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">Mode</div>
            <select
              class="ha-ui-btn"
              style="padding:5px 10px;width:100%"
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
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">Context Window</div>
            <div style="font-size:0.88rem;font-weight:600">${opts.modelsInfo.contextWindow ? String(opts.modelsInfo.contextWindow) : "—"}</div>
          </div>
          <div>
            <div class="ha-hero-eyebrow" style="margin-bottom:4px">CLI Version</div>
            <div style="font-size:0.88rem;font-weight:600">${inst.version ? `v${inst.version}` : "—"}</div>
          </div>
        </div>
      </div>

      ${inst.last_task_summary
        ? html`
            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Latest Task Summary</div>
              <p style="margin:8px 0 0;font-size:0.88rem;line-height:1.45">${inst.last_task_summary}</p>
            </div>
          `
        : nothing}
    </div>
  `;
}
