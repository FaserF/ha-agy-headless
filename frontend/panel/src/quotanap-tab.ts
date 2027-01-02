import { html, nothing, type TemplateResult } from "lit";
import {
  renderActivitySparkBars,
  renderEmptyState,
  renderHeroCard,
  renderProgressRing,
  renderSkeletonCards,
  renderStatBreakdownList,
  renderStatusPill,
} from "@faserf/ha-ui";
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

  const isOffline = Boolean(!s || s.offline || s.error);
  const light = isOffline ? "offline" : (s?.traffic_light || "green");
  const tone = isOffline ? "neg" : light === "green" ? "pos" : light === "yellow" ? "warn" : light === "red" ? "neg" : "neutral";
  const statusSubtitle = isOffline
    ? `QuotaNap unavailable: ${s?.error || "offline"}`
    : (s?.breaker_reason || "Circuit breakers nominal");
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
            <div class="ha-row-between agy-mb-10">
              <div class="ha-row-wrap">
                ${renderStatusPill(
                  s?.is_carbon_model ? "Carbon Model Cap" : "Standard Model",
                  s?.is_carbon_model ? "warn" : "accent",
                )}
                <span class="ha-muted agy-fs-sm3">
                  ${statusSubtitle}
                </span>
              </div>
              <div class="ha-row-wrap">
                <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("checkpoint")}>Checkpoint Now</button>
              </div>
            </div>
          `
        : html`
            ${renderHeroCard({
              eyebrow: `QuotaNap Guardrails · ${opts.instance.name}`,
              value: light.toUpperCase(),
              subtitle: statusSubtitle,
              badge: renderStatusPill(
                s?.is_carbon_model ? "Carbon Model Cap" : "Standard Model",
                s?.is_carbon_model ? "warn" : "accent",
              ),
              actions: html`
                <button class="ha-ui-btn" ?disabled=${opts.busy} @click=${() => opts.onAction("poll")}>Poll Now</button>
                <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("checkpoint")}>Checkpoint Now</button>
              `,
            })}
            <div class="ha-glass-card ha-row-around">
              ${renderProgressRing(rem5 ?? 0, rem5 != null ? "5h Bucket" : "5h (—)", tone, 76)}
              ${renderProgressRing(remW ?? 0, remW != null ? "Weekly Pool" : "7d (—)", (s?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Burn Velocity</div>
                <div class="ha-kpi-value lg">${s?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="ha-kpi-label">Dynamic Red Floor: ${s?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-center">
                <div class="ha-hero-eyebrow">Session Weekly Burn</div>
                <div class="ha-kpi-value lg">${s?.session_weekly_burned_pct ?? 0}%</div>
                <div class="ha-kpi-label">Grace turns: ${s?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          `}

      <div class="ha-glass-card">
        <div class="ha-row-between agy-mb-12">
          <div>
            <div class="ha-hero-eyebrow">Usage & CLI Statistics</div>
            <div class="ha-row-wrap agy-mt-2">
              <strong class="agy-fs-md">Local-first telemetry</strong>
              ${u?.data_source ? renderStatusPill(u.data_source, "accent") : nothing}
            </div>
          </div>
          <div class="ha-row-wrap">
            ${opts.onRefreshUsage
              ? html`<button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onRefreshUsage}>Refresh</button>`
              : nothing}
            ${opts.onExportUsage
              ? html`<button class="ha-ui-btn" @click=${opts.onExportUsage}>Export JSON</button>`
              : nothing}
          </div>
        </div>
        <div class="ha-kpi-grid agy-mb-10">
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Conversations</div>
            <div class="ha-kpi-value">${u?.total_sessions != null ? u.total_sessions.toLocaleString() : "—"}</div>
            <div class="ha-kpi-label">${u?.total_conversations != null ? `${u.total_conversations} total in DB` : "Local DB"}</div>
          </div>
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Total Steps</div>
            <div class="ha-kpi-value">${u?.total_steps != null ? u.total_steps.toLocaleString() : "—"}</div>
            <div class="ha-kpi-label">${u?.total_projects != null ? `${u.total_projects} projects` : ""}</div>
          </div>
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Active Days</div>
            <div class="ha-kpi-value">${u?.days_active != null ? u.days_active : "—"}</div>
            <div class="ha-kpi-label">${u?.longest_streak_days != null ? `Best streak: ${u.longest_streak_days}d` : ""}</div>
          </div>
          <div class="ha-glass-card agy-m-0">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div class="ha-kpi-value">${u?.cache_hit_rate_pct != null ? `${Number(u.cache_hit_rate_pct).toFixed(1)}%` : "—"}</div>
            <div class="ha-kpi-label">${u?.tps != null ? `${Number(u.tps).toFixed(1)} tok/s` : "Speed n/a"}</div>
          </div>
        </div>
        ${u?.daily_activity?.length
          ? html`
              <div class="agy-mt-12">
                <div class="ha-hero-eyebrow agy-mb-6">Activity (Last 14 Days)</div>
                ${renderActivitySparkBars(u.daily_activity)}
              </div>
            `
          : nothing}
      </div>

      <div class="ha-kpi-grid">
        <div class="ha-glass-card agy-m-0">
          <div class="ha-hero-eyebrow agy-mb-8">Top Projects</div>
          ${renderStatBreakdownList(topProjects, "No project activity recorded yet.")}
        </div>
        <div class="ha-glass-card agy-m-0">
          <div class="ha-hero-eyebrow agy-mb-8">Top Models</div>
          ${renderStatBreakdownList(topModels, "No model token stats recorded yet.")}
        </div>
      </div>

      ${s?.handoff
        ? html`
            <div class="ha-glass-card">
              <div class="ha-row-between agy-mb-8">
                <div>
                  <div class="ha-hero-eyebrow">Active Handoff (.quotanap/handoff.json)</div>
                  <strong class="agy-fs-md">${String(s.handoff.goal || "Saved Checkpoint")}</strong>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("resume")}>
                  Resume Handoff
                </button>
              </div>
              <pre class="ha-code-block">${JSON.stringify(s.handoff, null, 2)}</pre>
            </div>
          `
        : nothing}
    </div>
  `;
}
