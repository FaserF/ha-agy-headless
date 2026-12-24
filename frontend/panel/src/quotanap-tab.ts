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
            <div class="row-between agy-u-761d3a">
              <div class="agy-u-73d754">
                ${renderStatusPill(
                  s?.is_carbon_model ? "Carbon Model Cap" : "Standard Model",
                  s?.is_carbon_model ? "warn" : "accent",
                )}
                <span class="agy-u-f26b54">
                  ${s?.breaker_reason || "Circuit breakers nominal"}
                </span>
              </div>
              <div class="agy-u-b32917">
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
            <div class="ha-glass-card agy-u-62aadd">
              ${renderProgressRing(rem5 ?? 0, rem5 != null ? "5h Bucket" : "5h (—)", tone, 76)}
              ${renderProgressRing(remW ?? 0, remW != null ? "Weekly Pool" : "7d (—)", (s?.session_weekly_burned_pct ?? 0) >= 15 ? "neg" : "pos", 76)}
              <div class="agy-u-91a870">
                <div class="ha-hero-eyebrow">Burn Velocity</div>
                <div class="agy-u-754007">${s?.burn_rate_pct_per_hr ?? 0}%/hr</div>
                <div class="agy-u-75292b">Dynamic Red Floor: ${s?.dynamic_red_floor_pct ?? 10}%</div>
              </div>
              <div class="agy-u-91a870">
                <div class="ha-hero-eyebrow">Session Weekly Burn</div>
                <div class="agy-u-754007">${s?.session_weekly_burned_pct ?? 0}%</div>
                <div class="agy-u-75292b">Grace turns: ${s?.red_grace_remaining ?? 2}</div>
              </div>
            </div>
          `}

      <div class="ha-glass-card">
        <div class="row-between agy-u-da12f2">
          <div>
            <div class="ha-hero-eyebrow">Usage & CLI Statistics</div>
            <div class="agy-u-01b096">
              <strong class="agy-u-b28f1d">Local-first telemetry</strong>
              ${u?.data_source ? renderStatusPill(u.data_source, "accent") : nothing}
            </div>
          </div>
          <div class="agy-u-b32917">
            ${opts.onRefreshUsage
              ? html`<button class="ha-ui-btn" ?disabled=${opts.busy} @click=${opts.onRefreshUsage}>Refresh</button>`
              : nothing}
            ${opts.onExportUsage
              ? html`<button class="ha-ui-btn" @click=${opts.onExportUsage}>Export JSON</button>`
              : nothing}
          </div>
        </div>
        <div class="ha-kpi-grid agy-u-761d3a">
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Conversations</div>
            <div class="agy-u-2718f7">${u?.total_sessions != null ? u.total_sessions.toLocaleString() : "—"}</div>
            <div class="agy-u-2964e2">${u?.total_conversations != null ? `${u.total_conversations} total in DB` : "Local DB"}</div>
          </div>
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Total Steps</div>
            <div class="agy-u-2718f7">${u?.total_steps != null ? u.total_steps.toLocaleString() : "—"}</div>
            <div class="agy-u-2964e2">${u?.total_projects != null ? `${u.total_projects} projects` : ""}</div>
          </div>
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Active Days</div>
            <div class="agy-u-2718f7">${u?.days_active != null ? u.days_active : "—"}</div>
            <div class="agy-u-2964e2">${u?.longest_streak_days != null ? `Best streak: ${u.longest_streak_days}d` : ""}</div>
          </div>
          <div class="ha-glass-card agy-u-116966">
            <div class="ha-hero-eyebrow">Cache Hit</div>
            <div class="agy-u-2718f7">${u?.cache_hit_rate_pct != null ? `${Number(u.cache_hit_rate_pct).toFixed(1)}%` : "—"}</div>
            <div class="agy-u-2964e2">${u?.tps != null ? `${Number(u.tps).toFixed(1)} tok/s` : "Speed n/a"}</div>
          </div>
        </div>
        ${u?.daily_activity?.length
          ? html`
              <div class="agy-u-56f435">
                <div class="ha-hero-eyebrow agy-u-4e420a">Activity (Last 14 Days)</div>
                ${renderActivitySparkBars(u.daily_activity)}
              </div>
            `
          : nothing}
      </div>

      <div class="ha-kpi-grid">
        <div class="ha-glass-card agy-u-116966">
          <div class="ha-hero-eyebrow agy-u-fdf33f">Top Projects</div>
          ${renderStatBreakdownList(topProjects, "No project activity recorded yet.")}
        </div>
        <div class="ha-glass-card agy-u-116966">
          <div class="ha-hero-eyebrow agy-u-fdf33f">Top Models</div>
          ${renderStatBreakdownList(topModels, "No model token stats recorded yet.")}
        </div>
      </div>

      ${s?.handoff
        ? html`
            <div class="ha-glass-card">
              <div class="row-between agy-u-fdf33f">
                <div>
                  <div class="ha-hero-eyebrow">Active Handoff (.quotanap/handoff.json)</div>
                  <strong class="agy-u-b28f1d">${String(s.handoff.goal || "Saved Checkpoint")}</strong>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${opts.busy} @click=${() => opts.onAction("resume")}>
                  Resume Handoff
                </button>
              </div>
              <pre class="agy-u-54dd53">${JSON.stringify(s.handoff, null, 2)}</pre>
            </div>
          `
        : nothing}
    </div>
  `;
}
