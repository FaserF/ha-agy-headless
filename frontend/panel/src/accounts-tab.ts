import { html, nothing, type TemplateResult } from "lit";
import {
  renderDualQuotaBars,
  renderEmptyState,
  renderSearchFilterBar,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import {
  TIER_ORDER,
  fmtFutureCountdown,
  formatTierLabel,
  isExhaustedAccount,
  isHealthyAccount,
  isUnknownAccount,
} from "./quota-utils";
import type { AccountQuota, AgyInstance } from "./types";

export type PoolFilter = "all" | "healthy" | "unstarted7d" | "limited" | "expired" | "unknown" | "tos";
export type PoolSort = "priority" | "quota_desc" | "reset_asc" | "tier" | "email";

export interface AccountsTabOptions {
  instance?: AgyInstance;
  loaded: boolean;
  embedded?: boolean;
  filter: PoolFilter;
  sort?: PoolSort;
  query: string;
  busy: boolean;
  onFilterChange: (f: PoolFilter) => void;
  onSortChange?: (s: PoolSort) => void;
  onQueryChange: (q: string) => void;
  onRefresh: () => void;
  onOpenOverview?: () => void;
  onAddAccount?: () => void;
  switchingEmail?: string;
  onSwitchAccount?: (email: string) => void;
  onLogoutAccount?: (email: string) => void;
}

function accountRank(a: AccountQuota): number {
  if (typeof a.rank_tier === "number") return a.rank_tier;
  if (a.tos_healthy === false) return 4;
  if (isUnknownAccount(a)) return 3;
  if (isExhaustedAccount(a)) return 2;
  if (!a.gemini_weekly_reset && !a.weekly_started) return 0;
  return 1;
}

export function renderAccountsTab(opts: AccountsTabOptions): TemplateResult {
  if (!opts.loaded) return renderSkeletonCards(4, 96);
  const accounts: AccountQuota[] = opts.instance?.accounts ?? [];
  if (!accounts.length) {
    return renderEmptyState({
      title: "No Accounts in Pool",
      subtitle: "Add Google accounts to your Antigravity instance to monitor quotas.",
    });
  }

  const tosCount = accounts.filter((a) => a.tos_healthy === false).length;
  const isExpiredToken = (a: AccountQuota) =>
    ["expired_refreshable", "expired_no_refresh", "corrupt"].includes(String(a.token_status || ""));
  const expCount = accounts.filter(isExpiredToken).length;
  const unkCount = accounts.filter(isUnknownAccount).length;
  const limCount = accounts.filter(isExhaustedAccount).length;
  const unstartedCount = accounts.filter(
    (a) => isHealthyAccount(a) && !a.gemini_weekly_reset && !a.weekly_started,
  ).length;
  const okCount = accounts.filter(isHealthyAccount).length;
  const q = opts.query.trim().toLowerCase();
  const sortMode: PoolSort = opts.sort ?? "priority";

  const filtered = accounts
    .filter((acc) => {
      if (
        q &&
        !acc.email.toLowerCase().includes(q) &&
        !(acc.family_group || "").toLowerCase().includes(q) &&
        !(acc.tier || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (opts.filter === "healthy") return isHealthyAccount(acc);
      if (opts.filter === "unstarted7d") return isHealthyAccount(acc) && !acc.gemini_weekly_reset && !acc.weekly_started;
      if (opts.filter === "tos") return acc.tos_healthy === false;
      if (opts.filter === "expired") return isExpiredToken(acc);
      if (opts.filter === "unknown") return isUnknownAccount(acc);
      if (opts.filter === "limited") return isExhaustedAccount(acc);
      return true;
    })
    .slice()
    .sort((a, b) => {
      if (sortMode === "email") return a.email.localeCompare(b.email);
      if (sortMode === "quota_desc") return Number(b.quota_pct ?? -1) - Number(a.quota_pct ?? -1);
      if (sortMode === "tier") {
        return (TIER_ORDER[a.plan_tier ?? "unknown"] ?? 5) - (TIER_ORDER[b.plan_tier ?? "unknown"] ?? 5);
      }
      if (sortMode === "reset_asc") {
        const ta = Date.parse(a.available_at || a.gemini_weekly_reset || a.cooldown_until || "") || Number.MAX_SAFE_INTEGER;
        const tb = Date.parse(b.available_at || b.gemini_weekly_reset || b.cooldown_until || "") || Number.MAX_SAFE_INTEGER;
        return ta - tb;
      }
      const ra = accountRank(a);
      const rb = accountRank(b);
      if (ra !== rb) return ra - rb;
      const ta = Date.parse(a.gemini_weekly_reset || a.available_at || "") || Number.MAX_SAFE_INTEGER;
      const tb = Date.parse(b.gemini_weekly_reset || b.available_at || "") || Number.MAX_SAFE_INTEGER;
      if (ta !== tb) return ta - tb;
      return a.email.localeCompare(b.email);
    });

  return html`
    <div class="ha-tab-enter">
      ${opts.embedded
        ? opts.onSortChange
          ? html`
              <div class="row-between" style="margin-bottom:8px">
                <span style="font-size:0.8rem;color:var(--muted)">Showing ${filtered.length} of ${accounts.length} accounts</span>
                <select
                  aria-label="Sort accounts"
                  class="ha-ui-btn"
                  style="padding:5px 10px;font-size:0.8rem"
                  .value=${sortMode}
                  @change=${(e: Event) => opts.onSortChange?.((e.target as HTMLSelectElement).value as PoolSort)}
                >
                  <option value="priority">Sort: Smart 7d Priority</option>
                  <option value="quota_desc">Sort: Quota (High → Low)</option>
                  <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                  <option value="tier">Sort: Subscription Tier</option>
                  <option value="email">Sort: Email (A → Z)</option>
                </select>
              </div>
            `
          : nothing
        : html`
            <div class="ha-glass-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
              <strong style="font-size:0.96rem">Account Pool (${okCount}/${accounts.length} ready)</strong>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                ${opts.onSortChange
                  ? html`
                      <select
                        aria-label="Sort accounts"
                        class="ha-ui-btn"
                        style="padding:5px 10px;font-size:0.8rem"
                        .value=${sortMode}
                        @change=${(e: Event) => opts.onSortChange?.((e.target as HTMLSelectElement).value as PoolSort)}
                      >
                        <option value="priority">Sort: Smart 7d Priority</option>
                        <option value="quota_desc">Sort: Quota (High → Low)</option>
                        <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                        <option value="tier">Sort: Subscription Tier</option>
                        <option value="email">Sort: Email (A → Z)</option>
                      </select>
                    `
                  : nothing}
                ${opts.onAddAccount
                  ? html`<button class="ha-ui-btn" style="padding:5px 10px;font-size:0.8rem" @click=${opts.onAddAccount}>+ Add</button>`
                  : nothing}
                <button class="ha-ui-btn primary" style="padding:5px 12px;font-size:0.8rem" ?disabled=${opts.busy} @click=${opts.onRefresh}>
                  Refresh
                </button>
              </div>
            </div>
          `}

      ${renderSearchFilterBar({
        query: opts.query,
        placeholder: "Search email, tier, or family group...",
        onQueryChange: opts.onQueryChange,
        activeChip: opts.filter,
        onChipChange: (id) => opts.onFilterChange(id as PoolFilter),
        chips: [
          { id: "all", label: "All", count: accounts.length },
          { id: "healthy", label: "Available", count: okCount },
          { id: "unstarted7d", label: "7d Unstarted", count: unstartedCount },
          { id: "limited", label: "Exhausted", count: limCount },
          { id: "expired", label: "Expired Tok", count: expCount },
          { id: "unknown", label: "Unknown", count: unkCount },
          { id: "tos", label: "ToS Issue", count: tosCount },
        ],
      })}

      <div class="pool-grid">
        ${filtered.map((acc) => {
          const tosBanned = acc.tos_healthy === false;
          const exhausted = isExhaustedAccount(acc);
          const isUnknown = isUnknownAccount(acc);
          const g5 = acc.gemini_5h_pct ?? acc.quota_pct ?? null;
          const gw = acc.gemini_weekly_pct ?? null;
          const c5 = acc.claude_5h_pct ?? acc.claude_pct ?? null;
          const tierLabel = formatTierLabel(acc);
          const statusPill = tosBanned
            ? renderStatusPill(acc.tos_status === "family_tos_ban" ? "Family ToS Ban" : "ToS Banned", "neg")
            : exhausted
              ? renderStatusPill("Exhausted", "warn")
              : isUnknown
                ? renderStatusPill("Unknown", "neutral")
                : !acc.gemini_weekly_reset && !acc.weekly_started
                  ? renderStatusPill("Ready · 7d Unstarted", "pos")
                  : renderStatusPill("Ready", "pos");
          const cardCls = `ha-glass-card interactive pool-card${acc.active ? " is-active" : ""}${tosBanned ? " is-banned" : ""}`;
          return html`
            <div class=${cardCls}>
              <div class="pool-card-head">
                <strong class="pool-email" title=${acc.email}>${acc.email}</strong>
                <div class="pool-pills">
                  ${acc.active ? renderStatusPill("Active", "accent") : nothing}
                  ${tierLabel !== "Unknown" ? renderStatusPill(tierLabel, "accent") : nothing}
                  ${acc.family_group ? renderStatusPill(acc.family_group, "neutral") : nothing}
                  ${acc.token_status === "expiring_soon"
                    ? renderStatusPill("Token Expiring", "warn")
                    : acc.token_status === "expired_refreshable"
                      ? renderStatusPill("Token Expired (Refreshable)", "warn")
                      : acc.token_status === "expired_no_refresh" || acc.token_status === "corrupt"
                        ? renderStatusPill("Token Invalid", "neg")
                        : acc.token_status === "valid"
                          ? renderStatusPill("Token OK", "pos")
                          : nothing}
                  ${acc.stale ? renderStatusPill("Stale", "neutral") : nothing}
                  ${acc.used_by_nodes && acc.used_by_nodes.length > 0
                    ? renderStatusPill(`On: ${acc.used_by_nodes.join(", ")}`, acc.used_by_nodes.length > 1 ? "warn" : "neutral")
                    : nothing}
                  ${statusPill}
                </div>
              </div>
              ${renderDualQuotaBars([
                {
                  label: "Gemini 5h",
                  pct: g5,
                  blocked: tosBanned,
                  exhausted: !tosBanned && g5 !== null && g5 <= 0.01,
                  resetText: fmtFutureCountdown("in", acc.cooldown_until),
                },
                {
                  label: "Gemini 7d",
                  pct: gw,
                  blocked: tosBanned,
                  exhausted: !tosBanned && gw !== null && gw <= 0.01,
                  resetText: fmtFutureCountdown("in", acc.gemini_weekly_reset),
                },
                {
                  label: "Claude 5h",
                  pct: c5,
                  blocked: tosBanned,
                  exhausted: !tosBanned && c5 !== null && c5 <= 0.01,
                },
              ])}
              ${opts.onSwitchAccount || opts.onLogoutAccount
                ? html`
                    <div class="pool-card-actions">
                      ${opts.onSwitchAccount
                        ? html`
                            <button
                              class="ha-ui-btn ${acc.active ? "" : "primary"}"
                              style="min-height:32px;padding:4px 12px;font-size:0.76rem"
                              ?disabled=${Boolean(acc.active || tosBanned || opts.switchingEmail === acc.email)}
                              @click=${() => opts.onSwitchAccount?.(acc.email)}
                            >
                              ${opts.switchingEmail === acc.email ? "Switching…" : acc.active ? "Active" : "Switch"}
                            </button>
                          `
                        : nothing}
                      ${opts.onLogoutAccount
                        ? html`
                            <button
                              class="ha-ui-btn"
                              style="min-height:32px;padding:4px 12px;font-size:0.76rem;color:var(--neg)"
                              ?disabled=${opts.switchingEmail === acc.email}
                              @click=${() => opts.onLogoutAccount?.(acc.email)}
                            >
                              Remove
                            </button>
                          `
                        : nothing}
                    </div>
                  `
                : nothing}
            </div>
          `;
        })}
      </div>
    </div>
  `;
}
