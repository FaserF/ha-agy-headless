import { html, nothing, type TemplateResult } from "lit";
import {
  renderEmptyState,
  renderHeroCard,
  renderProgressRing,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import {
  renderActivitySparkBars,
  renderStatBreakdownList,
} from "../../shared/ha-ui/quota-stats";
import type { AgyInstance, QuotaNapStatus, UsageSummary } from "./types";

export type { UsageSummary };

export interface QuotaNapTabOptions {
  instance?: AgyInstance;
  embedded?: boolean;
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

  const topModels = (u?.top_models ?? []).map((m) => ({
    label: String(m.name || m.model || "unknown"),
    value: Number(m.totalTokens || m.output_tokens || m.turns || 0),
    valueText: m.totalTokens
      ? `${Number(m.totalTokens).toLocaleString()} tok`
      : m.turns
        ? `${Number(m.turns)} turns`
        : String(m.output_tokens ?? 0),
  }));

  const topProjects = (u?.top_projects ?? []).map((p) => ({
    label: String(p.name || p.project || "CLI Project"),
    value: Number(p.count || p.totalTokens || 0),
    valueText: p.count ? `${Number(p.count)} chats` : `${Number(p.totalTokens || 0).toLocaleString()} tok`,
  }));

  return html`
    <div class="ha-tab-enter">
      ${opts.embedded
        ? html`
            <div class="row-between" style="margin-bottom:10px">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                ${renderStatusPill(
                  s?.is_carbon_model ? "Carbon Model Cap" : "Standard Model",
                  s?.is_carbon_model ? "warn" : "accent",
                )}
                <span style="font-size:0.8rem;color:var(--muted)">
                  ${s?.breaker_reason || "Circuit breakers nominal"}
                </span>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("checkpoint")}>Checkpoint Now</button>
              </div>
            </div>
          `
        : html`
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
              ${renderProgressRing(rem5 ?? 0, rem5 != null ? "5h Bucket" : "5h (—)", tone, 76)}
              ${renderProgressRing(remW ?? 0, remW != null ? "Weekly Pool" : "7d (—)", (s?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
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
          `}

      <div class="ha-glass-card">
        <div class="row-between" style="margin-bottom:12px">
          <div>
            <div class="ha-hero-eyebrow">Usage & CLI Statistics</div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px">
              <strong style="font-size:0.95rem">Local-first telemetry</strong>
              ${u?.data_source ? renderStatusPill(u.data_source, "accent") : nothing}
            </div>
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
        <div class="ha-kpi-grid" style="margin-bottom:10px">
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Conversations</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.total_sessions != null ? u.total_sessions.toLocaleString() : "—"}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${u?.total_conversations != null ? `${u.total_conversations} total in DB` : "Local DB"}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Total Steps</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.total_steps != null ? u.total_steps.toLocaleString() : "—"}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${u?.total_projects != null ? `${u.total_projects} projects` : ""}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Active Days</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.days_active != null ? u.days_active : "—"}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${u?.longest_streak_days != null ? `Best streak: ${u.longest_streak_days}d` : ""}</div>
          </div>
          <div class="ha-glass-card" style="margin:0">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div style="font-size:1.35rem;font-weight:800;margin-top:4px">${u?.cache_hit_rate_pct != null ? `${Number(u.cache_hit_rate_pct).toFixed(1)}%` : "—"}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${u?.tps != null ? `${Number(u.tps).toFixed(1)} tok/s` : "Speed n/a"}</div>
          </div>
        </div>
        ${u?.daily_activity?.length
          ? html`
              <div style="margin-top:12px">
                <div class="ha-hero-eyebrow" style="margin-bottom:6px">Activity (Last 14 Days)</div>
                ${renderActivitySparkBars(u.daily_activity)}
              </div>
            `
          : nothing}
      </div>

      <div class="ha-kpi-grid">
        <div class="ha-glass-card" style="margin:0">
          <div class="ha-hero-eyebrow" style="margin-bottom:8px">Top Projects</div>
          ${renderStatBreakdownList(topProjects, "No project activity recorded yet.")}
        </div>
        <div class="ha-glass-card" style="margin:0">
          <div class="ha-hero-eyebrow" style="margin-bottom:8px">Top Models</div>
          ${renderStatBreakdownList(topModels, "No model token stats recorded yet.")}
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
