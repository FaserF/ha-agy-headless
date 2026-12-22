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
import { isHealthyAccount } from "./quota-utils";
import type { AgyInstance, QuotaNapStatus } from "./types";

export type QuotaPoolSubTab = "pool" | "usage";

export interface QuotaPoolTabOptions {
  instance?: AgyInstance;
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
  const light = s?.traffic_light || (okCount > 0 ? "green" : "yellow");
  const tone = light === "green" ? "pos" : light === "yellow" ? "warn" : light === "red" ? "neg" : "neutral";
  const rem5 = s?.remaining_5h_pct;
  const remW = s?.remaining_weekly_pct;

  return html`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:12px">
      ${renderHeroCard({
        eyebrow: `Quota & Pool · ${inst.name}`,
        value: `${okCount}/${accounts.length} ready`,
        subtitle: s?.breaker_reason || (inst.active_account ? `Active: ${inst.active_account}` : "Auto-failover pool & QuotaNap guardrails"),
        badge: renderStatusPill(`Quota ${light.toUpperCase()}`, tone),
        actions: html`
          ${opts.onAddAccount
            ? html`<button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onAddAccount}>+ Add Account</button>`
            : nothing}
          <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onQuotaAction("poll")}>Poll</button>
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${opts.onRefreshQuota}>Refresh</button>
        `,
      })}

      ${rem5 != null || remW != null
        ? html`
            <div class="ha-glass-card" style="display:flex;justify-content:space-around;align-items:center;flex-wrap:wrap;gap:14px;padding:12px 16px;margin:0">
              ${renderProgressRing(rem5 ?? 0, rem5 != null ? "5h Bucket" : "5h (—)", tone, 68)}
              ${renderProgressRing(remW ?? 0, remW != null ? "Weekly Pool" : "7d (—)", (s?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 68)}
              <div style="text-align:center">
                <div class="ha-hero-eyebrow">Burn Rate</div>
                <div style="font-size:1.25rem;font-weight:800;margin-top:2px">${s?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div style="font-size:0.74rem;color:var(--muted)">Floor ${s?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div style="text-align:center">
                <div class="ha-hero-eyebrow">Weekly Burn</div>
                <div style="font-size:1.25rem;font-weight:800;margin-top:2px">${s?.session_weekly_burned_pct ?? 0}%</div>
                <div style="font-size:0.74rem;color:var(--muted)">Grace ${s?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          `
        : nothing}

      <div class="ha-subtabs" role="tablist" aria-label="Quota and Pool sections">
        <button
          class="ha-subtab ${opts.subTab === "pool" ? "active" : ""}"
          role="tab"
          aria-selected=${opts.subTab === "pool" ? "true" : "false"}
          @click=${() => opts.onSubTabChange("pool")}
        >
          Pool & Accounts (${okCount}/${accounts.length})
        </button>
        <button
          class="ha-subtab ${opts.subTab === "usage" ? "active" : ""}"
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
