import { html, nothing, type TemplateResult } from "lit";
import { renderEmptyState, renderSearchFilterBar, renderSkeletonCards, renderStatusPill } from "../../shared/ha-ui";
import type { AccountQuota, AgyInstance } from "./types";

export type PoolFilter = "all" | "healthy" | "tos" | "limited";

export interface AccountsTabOptions {
  instance?: AgyInstance;
  loaded: boolean;
  filter: PoolFilter;
  query: string;
  busy: boolean;
  onFilterChange: (f: PoolFilter) => void;
  onQueryChange: (q: string) => void;
  onRefresh: () => void;
}

export function renderAccountsTab(opts: AccountsTabOptions): TemplateResult {
  if (!opts.loaded) return renderSkeletonCards(4, 96);
  const accounts: AccountQuota[] = opts.instance?.accounts ?? [];
  if (!accounts.length) {
    return renderEmptyState({
      title: "No Accounts in Pool",
      subtitle: "Add Google accounts to your Antigravity Headless instance to monitor quotas.",
    });
  }

  const tosCount = accounts.filter((a) => a.tos_healthy === false).length;
  const limCount = accounts.filter((a) => Boolean(a.rate_limited) && a.tos_healthy !== false).length;
  const okCount = accounts.length - tosCount - limCount;
  const q = opts.query.trim().toLowerCase();

  const filtered = accounts.filter((acc) => {
    if (q && !acc.email.toLowerCase().includes(q) && !(acc.family_group || "").toLowerCase().includes(q)) {
      return false;
    }
    if (opts.filter === "healthy") return acc.tos_healthy !== false && !acc.rate_limited;
    if (opts.filter === "tos") return acc.tos_healthy === false;
    if (opts.filter === "limited") return Boolean(acc.rate_limited) && acc.tos_healthy !== false;
    return true;
  });

  return html`
    <div class="ha-tab-enter">
      ${renderSearchFilterBar({
        query: opts.query,
        placeholder: "Search account email or family group...",
        onQueryChange: opts.onQueryChange,
        activeChip: opts.filter,
        onChipChange: (id) => opts.onFilterChange(id as PoolFilter),
        chips: [
          { id: "all", label: "All", count: accounts.length },
          { id: "healthy", label: "Healthy", count: okCount },
          { id: "tos", label: "ToS Banned", count: tosCount },
          { id: "limited", label: "Rate Limited", count: limCount },
        ],
        rightSlot: html`
          <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onRefresh}>Refresh Pool</button>
        `,
      })}

      <div class="pool-grid">
        ${filtered.map((acc) => {
          const hasPct = acc.quota_pct !== null && acc.quota_pct !== undefined;
          const pct = hasPct ? Math.max(0, Math.min(100, Number(acc.quota_pct))) : 0;
          const tosBanned = acc.tos_healthy === false;
          const fillCls = tosBanned || acc.rate_limited || (hasPct && pct < 15) ? "neg" : hasPct && pct < 40 ? "warn" : "";
          const tierLabel =
            acc.plan_tier === "pro_trial"
              ? "Pro Trial"
              : acc.plan_tier === "pro"
                ? "Pro"
                : acc.plan_tier === "ultra"
                  ? "Ultra"
                  : acc.tier || "Ready";
          const statusPill = tosBanned
            ? renderStatusPill(acc.tos_status === "family_tos_ban" ? "Family ToS Ban" : acc.tos_status || "ToS Banned", "neg")
            : acc.active
              ? renderStatusPill("Active", "accent")
              : acc.rate_limited
                ? renderStatusPill("Rate Limited", "neg")
                : renderStatusPill(tierLabel, "pos");
          return html`
            <div class="ha-glass-card interactive">
              <div class="row-between">
                <strong style="font-size:0.92rem;word-break:break-all">${acc.email}</strong>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                  ${acc.family_group ? renderStatusPill(acc.family_group, "accent") : nothing}
                  ${statusPill}
                </div>
              </div>
              <div class="quota-track" aria-label="Remaining quota ${hasPct ? pct : 0}%">
                <div class="quota-fill ${fillCls}" style="width:${hasPct ? pct : 0}%"></div>
              </div>
              <div class="row-between" style="margin-top:8px;font-size:0.78rem;color:var(--muted)">
                <span>Gemini: ${hasPct ? `${pct.toFixed(0)}%` : "—"}${acc.claude_pct !== null && acc.claude_pct !== undefined ? ` · Claude: ${Number(acc.claude_pct).toFixed(0)}%` : ""}</span>
                ${acc.tos_source_account ? html`<span>Via: ${acc.tos_source_account}</span>` : acc.cooldown_until ? html`<span>Reset: ${acc.cooldown_until}</span>` : nothing}
              </div>
            </div>
          `;
        })}
      </div>
    </div>
  `;
}
