import { html, nothing, type TemplateResult } from "lit";
import {
  renderDualQuotaBars,
  renderEmptyState,
  renderHeroCard,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import { fmtFutureCountdown } from "./quota-utils";
import type { AgyInstance, AutoSwitchDiagnostics, FleetSummary } from "./types";

export interface ClusterTabOptions {
  loaded: boolean;
  instances: AgyInstance[];
  fleet?: FleetSummary;
  busy: boolean;
  onSyncTokens: () => void;
  onRebalance: () => void;
  onRefreshNode: (entryId: string) => void;
  onForceQuota?: (entryId: string) => void;
  onRenameNode?: (entryId: string) => void;
  onSwitchNode: (entryId: string) => void;
  onSelectNode: (entryId: string) => void;
}

function formatDiagSummary(diag?: AutoSwitchDiagnostics | null): { text: string; tone: "pos" | "warn" | "neg" | "neutral" } {
  if (!diag || !diag.state || diag.state === "idle") {
    return { text: "Auto-switch ready", tone: "neutral" };
  }
  switch (diag.state) {
    case "healthy":
      return { text: "Active account healthy", tone: "pos" };
    case "switched":
      return { text: `Switched -> ${diag.target || "next"}`, tone: "pos" };
    case "shared_last_survivor":
      return { text: `Shared survivor: ${diag.target || "active"}`, tone: "warn" };
    case "cooldown":
      return { text: `Cooldown (${diag.cooldown_remaining_sec ?? 0}s)`, tone: "warn" };
    case "auth_error":
      return { text: `Auth error: ${diag.error || "OIDC/token"}`, tone: "neg" };
    case "error":
      return { text: `Switch error: ${diag.error || diag.reason || "failed"}`, tone: "neg" };
    case "no_candidate":
      return { text: "No healthy candidate", tone: "warn" };
    case "disabled":
      return { text: "Auto-switch disabled", tone: "neutral" };
    default:
      return { text: String(diag.reason || diag.state), tone: "neutral" };
  }
}

export function renderClusterTab(opts: ClusterTabOptions): TemplateResult {
  if (!opts.loaded) return renderSkeletonCards(3, 110);
  if (!opts.instances.length) {
    return renderEmptyState({
      title: "No Cluster Nodes Configured",
      subtitle: "Add Antigravity Headless instances in Home Assistant to manage cluster sync & failover.",
    });
  }

  const fleet = opts.fleet;
  const online = fleet?.nodes_online ?? opts.instances.filter((i) => i.healthy).length;
  const total = fleet?.nodes_total ?? opts.instances.length;
  const healthyPool = fleet?.healthy_accounts ?? 0;
  const totalPool = fleet?.total_accounts ?? 0;
  const sharedEntries = Object.entries(fleet?.shared_accounts ?? {});
  const authErrors = fleet?.auth_error_nodes ?? [];
  const nextReset = fmtFutureCountdown("Next reset in", fleet?.next_reset_at);
  const heroTone = authErrors.length > 0 || online === 0 ? "neg" : online < total || sharedEntries.length > 0 ? "warn" : "pos";

  return html`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:12px">
      ${renderHeroCard({
        eyebrow: "Cluster Fleet Overview",
        value: `${online}/${total} online`,
        subtitle: `${healthyPool}/${totalPool} healthy accounts${fleet?.expired_tokens ? ` · ${fleet.expired_tokens} expired token(s)` : ""}${nextReset ? ` · ${nextReset}` : ""}`,
        badge: renderStatusPill(
          authErrors.length > 0 ? "Auth Error" : sharedEntries.length > 0 ? "Sharing Survivor" : online === total ? "Synced" : "Degraded",
          heroTone,
        ),
        actions: html`
          <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onSyncTokens}>Sync Tokens</button>
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${opts.onRebalance}>Rebalance Cluster</button>
        `,
      })}

      ${authErrors.length > 0
        ? html`
            <div class="ha-glass-card" style="border-color:color-mix(in srgb, var(--neg) 50%, transparent);margin:0">
              <div class="row-between">
                <strong style="color:var(--neg);font-size:0.88rem">Authentication blocked on: ${authErrors.join(", ")}</strong>
                ${renderStatusPill("Action Required", "neg")}
              </div>
              <div class="ha-hero-sub" style="margin-top:4px">
                Check HA Repairs, Bearer token, or OIDC middleware exemptions on the affected node(s).
              </div>
            </div>
          `
        : nothing}

      ${sharedEntries.length > 0
        ? html`
            <div class="ha-glass-card" style="border-color:color-mix(in srgb, var(--warn) 45%, transparent);margin:0">
              <div class="row-between">
                <strong style="font-size:0.86rem">Shared Account(s)</strong>
                ${renderStatusPill("Last-Survivor Sharing", "warn")}
              </div>
              <div class="ha-hero-sub" style="margin-top:4px">
                ${sharedEntries.map(([em, nodes]) => html`<div><strong>${em}</strong> -> ${nodes.join(", ")}</div>`)}
              </div>
            </div>
          `
        : nothing}

      <div class="pool-grid">
        ${opts.instances.map((inst) => {
          const activeAcc = inst.active_account_quota ?? inst.accounts?.find((a) => a.active);
          const diag = formatDiagSummary(inst.auto_switch_diagnostics);
          const peerCount = inst.cluster_summary?.peer_count ?? 0;
          const syncAge = inst.cluster_summary?.last_sync_ts
            ? Math.max(0, Math.round(Date.now() / 1000 - Number(inst.cluster_summary.last_sync_ts)))
            : null;
          return html`
            <div class="ha-glass-card interactive pool-card ${inst.healthy ? "is-active" : "is-banned"}">
              <div class="pool-card-head">
                <div class="row-between">
                  <strong class="pool-email">${inst.name}</strong>
                  <div class="pool-pills">
                    ${inst.is_primary_node ? renderStatusPill("★ Primary", "accent") : nothing}
                    ${renderStatusPill(inst.healthy ? "Online" : "Offline", inst.healthy ? "pos" : "neg")}
                    ${renderStatusPill(inst.busy ? "Busy" : "Idle", inst.busy ? "warn" : "neutral")}
                    ${inst.version ? renderStatusPill(`v${inst.version}`, "accent") : nothing}
                  </div>
                </div>
                <div class="ha-hero-sub" style="font-size:0.78rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                  ${inst.active_account || "No active account"} · ${peerCount} peer(s)${syncAge !== null ? ` · sync ${Math.round(syncAge / 60)}m ago` : ""}
                </div>
              </div>
              ${renderDualQuotaBars([
                {
                  label: "Gemini 5h",
                  pct: activeAcc?.gemini_5h_pct ?? activeAcc?.quota_pct ?? null,
                  blocked: activeAcc?.tos_healthy === false,
                  exhausted: Boolean(inst.quota_exhausted),
                  resetText: fmtFutureCountdown("in", activeAcc?.cooldown_until),
                },
                {
                  label: "Gemini 7d",
                  pct: activeAcc?.gemini_weekly_pct ?? null,
                  blocked: activeAcc?.tos_healthy === false,
                  exhausted: activeAcc?.gemini_weekly_pct === 0,
                  resetText: fmtFutureCountdown("in", activeAcc?.gemini_weekly_reset),
                },
              ])}
              <div class="row-between" style="margin-top:8px">
                ${renderStatusPill(diag.text, diag.tone)}
                <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">
                  ${opts.onRenameNode
                    ? html`<button class="ha-ui-btn" style="min-height:30px;padding:3px 9px;font-size:0.74rem" ?disabled=${opts.busy} @click=${() => opts.onRenameNode!(inst.entry_id)}>Rename</button>`
                    : nothing}
                  <button class="ha-ui-btn" style="min-height:30px;padding:3px 9px;font-size:0.74rem" @click=${() => opts.onSelectNode(inst.entry_id)}>Pool</button>
                  <button class="ha-ui-btn" style="min-height:30px;padding:3px 9px;font-size:0.74rem" ?disabled=${opts.busy || !inst.healthy} @click=${() => opts.onSwitchNode(inst.entry_id)}>Switch</button>
                  <button class="ha-ui-btn primary" style="min-height:30px;padding:3px 9px;font-size:0.74rem" ?disabled=${opts.busy} @click=${() => (opts.onForceQuota ? opts.onForceQuota(inst.entry_id) : opts.onRefreshNode(inst.entry_id))}>Force Quota</button>
                </div>
              </div>
            </div>
          `;
        })}
      </div>
    </div>
  `;
}
