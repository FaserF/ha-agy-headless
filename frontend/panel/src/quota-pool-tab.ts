import { html, nothing, type TemplateResult } from "lit";
import {
  renderEmptyState,
  renderHeroCard,
  renderProgressRing,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import { renderAccountsTab, type PoolFilter, type PoolSort } from "./accounts-tab";
import { renderQuotaNapTab, type UsageSummary } from "./quotanap-tab";
import { fmtFutureCountdown, isHealthyAccount } from "./quota-utils";
import type { AgyInstance, FleetSummary, QuotaNapStatus } from "./types";

export type QuotaPoolSubTab = "pool" | "usage";

export interface QuotaPoolTabOptions {
  instance?: AgyInstance;
  fleet?: FleetSummary;
  loaded: boolean;
  subTab: QuotaPoolSubTab;
  onSubTabChange: (t: QuotaPoolSubTab) => void;
  status?: QuotaNapStatus;
  usage?: UsageSummary | null;
  quotanapLoading: boolean;
  busy: boolean;
  filter: PoolFilter;
  sort?: PoolSort;
  query: string;
  switchingEmail?: string;
  onFilterChange: (f: PoolFilter) => void;
  onSortChange?: (s: PoolSort) => void;
  onQueryChange: (q: string) => void;
  onRefreshQuota: () => void;
  onAddAccount?: () => void;
  onSwitchAccount?: (email: string) => void;
  onLogoutAccount?: (email: string) => void;
  onRecheckTos?: (email: string, manualUnban?: boolean) => void;
  onSetTier?: (email: string, planTier: string) => void;
  onQuotaAction: (action: "poll" | "checkpoint" | "resume") => void;
  onRefreshUsage?: () => void;
  onExportUsage?: () => void;
}

export function renderQuotaPoolTab(opts: QuotaPoolTabOptions): TemplateResult {
  const inst = opts.instance;
  if (!opts.loaded) return renderSkeletonCards(4, 96);
  if (!inst) {
    return renderEmptyState({
      title: "No Active Instance",
      subtitle: "Configure Antigravity Headless in Home Assistant Settings first.",
    });
  }

  const accounts = inst.accounts ?? [];
  const okCount = accounts.filter(isHealthyAccount).length;
  const s = opts.status;
  const qnOffline = Boolean(s && (s.offline || s.error));
  const light = qnOffline ? "offline" : (s?.traffic_light || (okCount > 0 ? "green" : "yellow"));
  const tone = qnOffline ? "neg" : light === "green" ? "pos" : light === "yellow" ? "warn" : light === "red" ? "neg" : "neutral";
  const rem5 = s?.remaining_5h_pct;
  const remW = s?.remaining_weekly_pct;

  const diag = inst.auto_switch_diagnostics;
  const diagTone =
    diag?.state === "auth_error" || diag?.state === "error"
      ? "neg"
      : diag?.state === "cooldown" || diag?.state === "shared_last_survivor" || diag?.state === "no_candidate"
        ? "warn"
        : diag?.state === "switched" || diag?.state === "healthy"
          ? "pos"
          : "neutral";
  const nextReset = okCount <= 1 ? fmtFutureCountdown("Next reset in", opts.fleet?.next_reset_at) : "";

  return html`
    <div class="ha-tab-enter ha-stack">
      ${renderHeroCard({
        eyebrow: `Quota & Pool · ${inst.name}`,
        value: `${okCount}/${accounts.length} ready`,
        subtitle: qnOffline ? `QuotaNap unavailable: ${s?.error || "offline"}` : (s?.breaker_reason || (inst.active_account ? `Active: ${inst.active_account}` : "Auto-failover pool & QuotaNap guardrails")),
        badge: renderStatusPill(`Quota ${light.toUpperCase()}`, tone),
        actions: html`
          ${opts.onAddAccount
            ? html`<button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onAddAccount}>+ Add Account</button>`
            : nothing}
          <button class="ha-ui-btn" ?disabled=${opts.busy || opts.quotanapLoading} @click=${() => opts.onQuotaAction("poll")}>Poll</button>
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${opts.onRefreshQuota}>Refresh</button>
        `,
      })}

      ${diag && diag.state && diag.state !== "idle" && diag.state !== "healthy"
        ? html`
            <div class="ha-glass-card agy-card-compact">
              <div class="ha-row-between">
                <span class="agy-fs-sm2">
                  <strong>Auto-switch:</strong> ${diag.error || diag.reason || diag.state}${diag.target ? ` (${diag.target})` : ""}${diag.cooldown_remaining_sec ? ` · ${diag.cooldown_remaining_sec}s cooldown` : ""}
                </span>
                ${renderStatusPill(diag.state.replace(/_/g, " "), diagTone)}
              </div>
            </div>
          `
        : nothing}

      ${nextReset
        ? html`
            <div class="ha-glass-card ha-card-warn agy-card-compact">
              <div class="ha-row-between">
                <span class="agy-fs-sm2">
                  <strong>Low Pool Reserve:</strong> ${nextReset}${opts.fleet?.next_reset_email ? ` (${opts.fleet.next_reset_email})` : ""}
                </span>
                ${renderStatusPill("Monitor", "warn")}
              </div>
            </div>
          `
        : nothing}

      ${rem5 != null || remW != null
        ? html`
            <div class="ha-glass-card ha-row-around agy-card-stats">
              ${renderProgressRing(rem5 ?? 0, rem5 != null ? "5h Bucket" : "5h (—)", tone, 68)}
              ${renderProgressRing(remW ?? 0, remW != null ? "Weekly Pool" : "7d (—)", (s?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 68)}
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Burn Rate</div>
                <div class="ha-kpi-value sm agy-mt-2">${s?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="ha-kpi-label">Floor ${s?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Weekly Burn</div>
                <div class="ha-kpi-value sm agy-mt-2">${s?.session_weekly_burned_pct ?? 0}%</div>
                <div class="ha-kpi-label">Grace ${s?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          `
        : nothing}

      <div class="ha-subtabs" role="tablist" aria-label="Quota and Pool sections">
        <button
          class="ha-subtab ${opts.subTab ==="pool" ? "active" : ""}"
          role="tab"
          aria-selected=${opts.subTab === "pool" ? "true" : "false"}
          @click=${() => opts.onSubTabChange("pool")}
        >
          Pool & Accounts (${okCount}/${accounts.length})
        </button>
        <button
          class="ha-subtab ${opts.subTab ==="usage" ? "active" : ""}"
          role="tab"
          aria-selected=${opts.subTab === "usage" ? "true" : "false"}
          @click=${() => opts.onSubTabChange("usage")}
        >
          Guardrails & Usage
        </button>
      </div>

      ${opts.subTab === "pool"
        ? renderAccountsTab({
            instance: inst,
            loaded: opts.loaded,
            embedded: true,
            filter: opts.filter,
            sort: opts.sort,
            query: opts.query,
            busy: opts.busy,
            switchingEmail: opts.switchingEmail,
            onFilterChange: opts.onFilterChange,
            onSortChange: opts.onSortChange,
            onQueryChange: opts.onQueryChange,
            onRefresh: opts.onRefreshQuota,
            onAddAccount: opts.onAddAccount,
            onSwitchAccount: opts.onSwitchAccount,
            onLogoutAccount: opts.onLogoutAccount,
            onRecheckTos: opts.onRecheckTos,
            onSetTier: opts.onSetTier,
          })
        : renderQuotaNapTab({
            instance: inst,
            embedded: true,
            status: opts.status,
            usage: opts.usage,
            loading: opts.quotanapLoading,
            busy: opts.busy || opts.quotanapLoading,
            onAction: opts.onQuotaAction,
            onRefreshUsage: opts.onRefreshUsage,
            onExportUsage: opts.onExportUsage,
          })}
    </div>
  `;
}
