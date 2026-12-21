import { html, nothing, type TemplateResult } from "lit";
import {
  renderEmptyState,
  renderHeroCard,
  renderProgressRing,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import type { AgyInstance, QuotaNapStatus } from "./types";

export interface UsageSummary {
  available?: boolean;
  tps?: number | null;
  ttft_ms?: number | null;
  cache_hit_rate_pct?: number | null;
  context_usage_pct?: number | null;
  today_tokens?: number;
  today_cost_usd?: number;
}

export interface QuotaNapTabOptions {
  instance?: AgyInstance;
  status?: QuotaNapStatus;
  usage?: UsageSummary | null;
  loading: boolean;
  busy: boolean;
  onAction: (action: "poll" | "checkpoint" | "resume") => void;
  onRefreshUsage?: () => void;
  onExportUsage?: () => void;
}

export function renderQuotaNapTab(opts: QuotaNapTabOptions): TemplateResult {
  if (!opts.instance) {
    return renderEmptyState({ title: "No Active Instance", subtitle: "Select an Antigravity instance first." });
  }
  if (opts.loading && !opts.status) return renderSkeletonCards(4, 96);
  const s = opts.status;
  const u = opts.usage;

  const light = s?.traffic_light || "green";
  const tone = light === "green" ? "pos" : light === "yellow" ? "warn" : light === "red" ? "neg" : "neutral";
  const rem5 = s?.remaining_5h_pct;
  const remW = s?.remaining_weekly_pct;

  return html`
    <div class="ha-tab-enter">
      ${renderHeroCard({
        eyebrow: `QuotaNap Guardrails · ${opts.instance.name}`,
        value: light.toUpperCase(),
        subtitle: s?.breaker_reason || "All circuit breakers nominal (local-first polling active)",
        badge: renderStatusPill(
          s?.is_carbon_model ? "Carbon Model Cap" : "Standard Model",
          s?.is_carbon_model ? "warn" : "accent",
        ),
        actions: html`
          <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onAction("poll")}>Poll Now</button>
          <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("checkpoint")}>Checkpoint Now</button>
        `,
      })}

      <div class="ha-glass-card" style="display:flex;justify-content:space-around;align-items:center;flex-wrap:wrap;gap:16px">
        ${renderProgressRing(rem5 ?? 0, rem5 != null ? `5h Bucket` : "5h (—)", tone, 76)}
        ${renderProgressRing(remW ?? 0, remW != null ? `Weekly Pool` : "7d (—)", (s?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
        <div style="text-align:center">
          <div class="ha-hero-eyebrow">Burn Velocity</div>
          <div style="font-size:1.45rem;font-weight:800;margin-top:4px">${s?.burn_rate_pct_per_hr ?? 0}%/hr</div>
          <div style="font-size:0.75rem;color:var(--muted)">Dynamic Red Floor: ${s?.dynamic_red_floor_pct ?? 10}%</div>
        </div>
        <div style="text-align:center">
          <div class="ha-hero-eyebrow">Session Weekly Burn</div>
          <div style="font-size:1.45rem;font-weight:800;margin-top:4px">${s?.session_weekly_burned_pct ?? 0}%</div>
          <div style="font-size:0.75rem;color:var(--muted)">Grace turns: ${s?.red_grace_remaining ?? 2}</div>
        </div>
      </div>

      <div class="ha-glass-card">
        <div class="row-between" style="margin-bottom:12px">
          <div>
            <div class="ha-hero-eyebrow">Usage & Speed Monitor</div>
            <strong style="font-size:0.95rem">Local-first telemetry (antigravity-usage-monitor)</strong>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${opts.onRefreshUsage
              ? html`<button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onRefreshUsage}>Refresh</button>`
              : nothing}
            ${opts.onExportUsage
              ? html`<button class="ha-ui-btn" @click=${opts.onExportUsage}>Export JSON</button>`
              : nothing}
          </div>
        </div>
        <div class="ha-kpi-grid" style="margin-bottom:0">
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Speed (TPS)</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.tps != null ? `${Number(u.tps).toFixed(1)} tok/s` : "—"}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">TTFT</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.ttft_ms != null ? `${Math.round(Number(u.ttft_ms))} ms` : "—"}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.cache_hit_rate_pct != null ? `${Number(u.cache_hit_rate_pct).toFixed(1)}%` : "—"}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Today Tokens</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.today_tokens != null ? Number(u.today_tokens).toLocaleString() : "—"}</div>
          </div>
        </div>
      </div>

      ${s?.handoff
        ? html`
            <div class="ha-glass-card">
              <div class="row-between" style="margin-bottom:8px">
                <div>
                  <div class="ha-hero-eyebrow">Active Handoff (.quotanap/handoff.json)</div>
                  <strong style="font-size:0.95rem">${String(s.handoff.goal || "Saved Checkpoint")}</strong>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("resume")}>
                  Resume Handoff
                </button>
              </div>
              <pre style="margin:0;padding:10px;border-radius:10px;background:var(--surface-2);overflow:auto;font-size:0.76rem">${JSON.stringify(s.handoff, null, 2)}</pre>
            </div>
          `
        : nothing}
    </div>
  `;
}
