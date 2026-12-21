import { html, nothing, type TemplateResult } from "lit";
import { renderEmptyState, renderSearchFilterBar, renderSkeletonCards, renderStatusPill } from "@faserf/ha-ui";
import type { AccountQuota, AgyInstance } from "./types";

export type PoolFilter = "all" | "healthy" | "unstarted7d" | "limited" | "unknown" | "tos";
export type PoolSort = "priority" | "quota_desc" | "reset_asc" | "tier" | "email";

export interface AccountsTabOptions {
  instance?: AgyInstance;
  loaded: boolean;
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

const TIER_ORDER: Record<string, number> = {
  ultra: 0,
  pro: 1,
  plus: 2,
  pro_trial: 3,
  free: 4,
  unknown: 5,
};

const TIER_LABEL: Record<string, string> = {
  ultra: "Ultra",
  pro: "Pro",
  plus: "Plus",
  pro_trial: "Pro Trial",
  free: "Free",
};

function isUnknownAccount(a: AccountQuota): boolean {
  return (a.status === "unknown" || (a.quota_pct === null || a.quota_pct === undefined)) && a.tos_healthy !== false && !a.rate_limited;
}

function accountRank(a: AccountQuota): number {
  if (typeof a.rank_tier === "number") return a.rank_tier;
  if (a.tos_healthy === false) return 4;
  if (isUnknownAccount(a)) return 3;
  if (a.rate_limited || a.status === "quota_exhausted") return 2;
  if (!a.gemini_weekly_reset && !a.weekly_started) return 0;
  return 1;
}

function fmtShortDate(iso?: string | null): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return iso;
  const diffMin = Math.round((ms - Date.now()) / 60000);
  if (diffMin <= 0) return "now";
  if (diffMin < 60) return `${diffMin}m`;
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return `${hrs}h ${diffMin % 60}m`;
  return `${Math.floor(hrs / 24)}d ${hrs % 24}h`;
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
  const unkCount = accounts.filter(isUnknownAccount).length;
  const limCount = accounts.filter((a) => Boolean(a.rate_limited) && a.tos_healthy !== false).length;
  const unstartedCount = accounts.filter(
    (a) => a.tos_healthy !== false && !a.rate_limited && !isUnknownAccount(a) && !a.gemini_weekly_reset && !a.weekly_started,
  ).length;
  const okCount = accounts.filter((a) => a.tos_healthy !== false && !a.rate_limited && !isUnknownAccount(a)).length;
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
      if (opts.filter === "healthy") return acc.tos_healthy !== false && !acc.rate_limited && !isUnknownAccount(acc);
      if (opts.filter === "unstarted7d")
        return acc.tos_healthy !== false && !acc.rate_limited && !isUnknownAccount(acc) && !acc.gemini_weekly_reset && !acc.weekly_started;
      if (opts.filter === "tos") return acc.tos_healthy === false;
      if (opts.filter === "unknown") return isUnknownAccount(acc);
      if (opts.filter === "limited") return Boolean(acc.rate_limited) && acc.tos_healthy !== false;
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
      // Default: Smart 7d Priority (unstarted 7d -> soonest 7d reset -> exhausted soonest available -> unknown -> ToS)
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
      <div class="ha-glass-card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:0.84rem">
          <strong>Quota Overview</strong>
          ${renderStatusPill(`${okCount} Available`, "pos")}
          ${renderStatusPill(`${unstartedCount} 7d Unstarted`, "accent")}
          ${limCount ? renderStatusPill(`${limCount} Exhausted`, "warn") : nothing}
          ${unkCount ? renderStatusPill(`${unkCount} Unknown`, "neutral") : nothing}
          ${tosCount ? renderStatusPill(`${tosCount} ToS Issue`, "neg") : nothing}
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          ${opts.onSortChange
            ? html`
                <select
                  aria-label="Sort accounts"
                  class="ha-ui-btn"
                  style="padding:5px 10px"
                  .value=${sortMode}
                  @change=${(e: Event) => opts.onSortChange?.((e.target as HTMLSelectElement).value as PoolSort)}
                >
                  <option value="priority">Sort: Smart 7d Priority (Default)</option>
                  <option value="quota_desc">Sort: 5h Remaining (High → Low)</option>
                  <option value="reset_asc">Sort: Next Reset (Soonest)</option>
                  <option value="tier">Sort: Subscription Tier</option>
                  <option value="email">Sort: Email (A → Z)</option>
                </select>
              `
            : nothing}
          ${opts.onOpenOverview
            ? html`<button class="ha-ui-btn" @click=${opts.onOpenOverview}>Quota Overview</button>`
            : nothing}
          ${opts.onAddAccount
            ? html`<button class="ha-ui-btn" @click=${opts.onAddAccount}>+ Add Account</button>`
            : nothing}
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${opts.onRefresh}>Refresh Pool</button>
        </div>
      </div>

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
          { id: "unknown", label: "Unknown", count: unkCount },
          { id: "tos", label: "ToS Issue", count: tosCount },
        ],
      })}

      <div class="pool-grid">
        ${filtered.map((acc) => {
          const hasPct = acc.quota_pct !== null && acc.quota_pct !== undefined;
          const pct = hasPct ? Math.max(0, Math.min(100, Number(acc.quota_pct))) : 0;
          const tosBanned = acc.tos_healthy === false;
          const isUnknown = isUnknownAccount(acc);
          const fillCls = tosBanned || acc.rate_limited || (hasPct && pct < 15) ? "neg" : hasPct && pct < 40 ? "warn" : "";
          const tierLabel = TIER_LABEL[acc.plan_tier ?? ""] || (acc.tier && acc.tier !== "Unknown" ? acc.tier : "Unknown");
          const statusPill = tosBanned
            ? renderStatusPill(acc.tos_status === "family_tos_ban" ? "Family ToS Ban" : acc.tos_status || "ToS Banned", "neg")
            : acc.active
              ? renderStatusPill("Active", "accent")
              : acc.rate_limited
                ? renderStatusPill("Exhausted", "warn")
                : isUnknown
                  ? renderStatusPill("Unknown (No Probe)", "neutral")
                  : !acc.gemini_weekly_reset && !acc.weekly_started
                    ? renderStatusPill("Ready · 7d Unstarted", "pos")
                    : renderStatusPill("Ready", "pos");
          const resetText = acc.available_at
            ? `Available in ${fmtShortDate(acc.available_at)}`
            : acc.gemini_weekly_reset
              ? `7d reset in ${fmtShortDate(acc.gemini_weekly_reset)}`
              : acc.cooldown_until
                ? `Reset in ${fmtShortDate(acc.cooldown_until)}`
                : "";
          return html`
            <div class="ha-glass-card interactive">
              <div class="row-between">
                <strong style="font-size:0.92rem;word-break:break-all">${acc.email}</strong>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                  ${renderStatusPill(tierLabel, tierLabel === "Unknown" ? "neutral" : "accent")}
                  ${acc.family_group ? renderStatusPill(acc.family_group, "accent") : nothing}
                  ${statusPill}
                </div>
              </div>
              <div class="quota-track" aria-label="Remaining quota ${hasPct ? pct : 0}%">
                <div class="quota-fill ${fillCls}" style="width:${hasPct ? pct : 0}%"></div>
              </div>
              <div class="row-between" style="margin-top:8px;font-size:0.78rem;color:var(--muted)">
                <span>Gemini: ${hasPct ? `${pct.toFixed(0)}%` : "—"}${acc.gemini_weekly_pct !== null && acc.gemini_weekly_pct !== undefined ? ` (7d: ${Number(acc.gemini_weekly_pct).toFixed(0)}%)` : ""}${acc.claude_pct !== null && acc.claude_pct !== undefined ? ` · Claude: ${Number(acc.claude_pct).toFixed(0)}%` : ""}</span>
                ${acc.tos_source_account ? html`<span>Via: ${acc.tos_source_account}</span>` : resetText ? html`<span>${resetText}</span>` : nothing}
              </div>
              ${opts.onSwitchAccount || opts.onLogoutAccount
                ? html`
                    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--ha-ui-glass-border)">
                      ${opts.onSwitchAccount
                        ? html`
                            <button
                              class="ha-ui-btn ${acc.active ? "" : "primary"}"
                              style="min-height:36px;padding:6px 12px;font-size:0.78rem"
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
                              style="min-height:36px;padding:6px 12px;font-size:0.78rem;color:var(--neg)"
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
