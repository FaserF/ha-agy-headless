import { html, nothing, type TemplateResult } from "lit";
import { renderStatusPill } from "@faserf/ha-ui";
import type { AgyInstance, OsUpdateItem, OsUpdatesInfo } from "./types";

export interface OsUpdatesCardOptions {
  instance: AgyInstance;
  busy: boolean;
  onCheck: (entryId: string) => void;
  onInstall: (entryId: string) => void;
  onSkip: (entryId: string, clear: boolean) => void;
}

const SOURCE_LABELS: Record<string, string> = {
  apt: "APT",
  pip: "pip",
  npm: "npm",
  tool: "CLI",
};

const SOURCE_ORDER = ["apt", "tool", "npm", "pip"] as const;
const MAX_VISIBLE_ROWS = 20;

function isMajorBump(current?: string, latest?: string): boolean {
  const parse = (v?: string): number | null => {
    const m = /v?(\d+)(?:\.\d+)?/.exec(String(v ?? ""));
    return m ? Number(m[1]) : null;
  };
  const c = parse(current);
  const l = parse(latest);
  return c !== null && l !== null && l > c;
}

function formatAge(checkedAt?: number): string {
  if (!checkedAt || checkedAt <= 0) return "never checked";
  const mins = Math.max(0, Math.round((Date.now() / 1000 - checkedAt) / 60));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function renderSourcePills(info: OsUpdatesInfo | null | undefined): TemplateResult | typeof nothing {
  if (!info) return nothing;
  const src = info.sources ?? {};
  const adv = info.advisory_sources ?? {};
  const pills: TemplateResult[] = [];
  for (const key of SOURCE_ORDER) {
    const count = Number(src[key] ?? 0);
    if (count > 0) pills.push(renderStatusPill(`${SOURCE_LABELS[key] || key} ${count}`, "warn"));
    const advCount = Number(adv[key] ?? 0);
    if (advCount > 0) {
      pills.push(renderStatusPill(`${SOURCE_LABELS[key] || key} ${advCount} advisory`, "neutral"));
    }
  }
  if (!pills.length) return nothing;
  return html`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${pills}</div>`;
}

function renderUpdateTable(items: OsUpdateItem[]): TemplateResult {
  const sorted = [...items].sort((a, b) => {
    const ma = isMajorBump(a.current, a.latest) ? 0 : 1;
    const mb = isMajorBump(b.current, b.latest) ? 0 : 1;
    return ma !== mb ? ma - mb : String(a.name).localeCompare(String(b.name));
  });
  return html`
    <div style="margin-top:8px;overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:0.8rem">
        <thead>
          <tr style="text-align:left;opacity:0.85;border-bottom:1px solid var(--ha-ui-glass-border)">
            <th style="padding:5px 8px">Source</th>
            <th style="padding:5px 8px">Package</th>
            <th style="padding:5px 8px">Version</th>
          </tr>
        </thead>
        <tbody>
          ${sorted.slice(0, MAX_VISIBLE_ROWS).map((item) => {
            const major = isMajorBump(item.current, item.latest);
            return html`
              <tr style="border-bottom:1px solid color-mix(in srgb,var(--ha-ui-glass-border) 50%,transparent)">
                <td style="padding:5px 8px">
                  ${renderStatusPill(SOURCE_LABELS[item.source] || item.source, item.advisory ? "neutral" : "warn")}
                </td>
                <td style="padding:5px 8px;font-family:monospace">
                  ${item.name} ${major ? renderStatusPill("⚠ major", "neg") : nothing}
                </td>
                <td style="padding:5px 8px;font-family:monospace;white-space:nowrap">
                  ${item.current} → <strong>${item.latest}</strong>
                </td>
              </tr>
            `;
          })}
        </tbody>
      </table>
      ${sorted.length > MAX_VISIBLE_ROWS
        ? html`<div class="ha-hero-sub" style="margin-top:6px;font-size:0.76rem">
            … and ${sorted.length - MAX_VISIBLE_ROWS} more packages (see HA Update entity changelog for full list).
          </div>`
        : nothing}
    </div>
  `;
}

export function renderOsUpdatesBadge(info: OsUpdatesInfo | null | undefined): TemplateResult {
  if (!info || !info.checked_at) return renderStatusPill("OS Unknown", "neutral");
  if (info.in_progress) return renderStatusPill("OS Updating…", "accent");
  const pending = Number(info.actionable_count ?? info.pending_count ?? 0);
  if (pending <= 0) return renderStatusPill("OS Up to date", "pos");
  if (info.skipped) return renderStatusPill(`${pending} OS Skipped`, "neutral");
  return renderStatusPill(pending === 1 ? "1 OS Update" : `${pending} OS Updates`, "warn");
}

export function renderOsUpdatesCard(opts: OsUpdatesCardOptions): TemplateResult {
  const { instance, busy } = opts;
  const info = instance.os_updates;
  const actionable = ((info?.updates ?? []) as OsUpdateItem[]).filter((i) => !i.advisory && i.source !== "pip");
  const advisory = [
    ...((info?.advisory_updates ?? []) as OsUpdateItem[]),
    ...((info?.updates ?? []) as OsUpdateItem[]).filter((i) => i.advisory || i.source === "pip"),
  ];
  const pending = actionable.length || Number(info?.actionable_count ?? 0);
  const skipped = Boolean(info?.skipped);
  const inProgress = Boolean(info?.in_progress);
  const warnings = info?.warnings ?? [];
  const lastInstall = info?.last_install;
  const disabled = busy || inProgress || !instance.healthy;

  const badge = inProgress
    ? renderStatusPill("Updating…", "accent")
    : pending <= 0
      ? renderStatusPill("Up to date", "pos")
      : skipped
        ? renderStatusPill(`${pending} skipped`, "neutral")
        : renderStatusPill(`${pending} pending`, "warn");

  return html`
    <div class="ha-glass-card">
      <div class="ha-row-between" style="gap:10px;flex-wrap:wrap">
        <div style="min-width:180px;flex:1">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="ha-hero-eyebrow">System & Packages</div>
            ${badge}
          </div>
          <div class="ha-hero-sub" style="margin-top:4px">
            ${info?.os_name || "OS packages"} · Checked ${formatAge(info?.checked_at)}${info?.fingerprint
              ? ` · #${info.fingerprint}`
              : ""}
          </div>
          ${renderSourcePills(info)}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="ha-ui-btn" ?disabled=${disabled} @click=${() => opts.onCheck(instance.entry_id)}>
            Check Now
          </button>
          ${pending > 0 && info?.entity_id
            ? html`
                <button class="ha-ui-btn" ?disabled=${disabled} @click=${() => opts.onSkip(instance.entry_id, skipped)}>
                  ${skipped ? "Clear Skip" : "Skip"}
                </button>
              `
            : nothing}
          <button
            class="ha-ui-btn primary"
            ?disabled=${disabled || pending <= 0}
            @click=${() => opts.onInstall(instance.entry_id)}
          >
            ${inProgress ? "Installing…" : "Install System"}
          </button>
        </div>
      </div>

      ${warnings.length
        ? html`
            <div
              style="margin-top:10px;padding:8px 10px;border-radius:8px;font-size:0.78rem;background:color-mix(in srgb,var(--warn,#f59e0b) 12%,transparent)"
            >
              ${warnings.join(" · ")}
            </div>
          `
        : nothing}

      ${actionable.length
        ? renderUpdateTable(actionable)
        : html`<div class="ha-hero-sub" style="margin-top:8px;font-size:0.82rem">
            ${info?.checked_at
              ? "All monitored APT, global npm, and CLI tool packages are up to date."
              : "No OS update check has completed yet. Click Check Now to scan packages."}
          </div>`}

      ${advisory.length
        ? html`
            <details style="margin-top:10px">
              <summary style="cursor:pointer;font-size:0.8rem;opacity:0.85">
                Python Dev Venv (${advisory.length} advisory — not auto-installed)
              </summary>
              ${renderUpdateTable(advisory.map((u) => ({ ...u, advisory: true })))}
            </details>
          `
        : nothing}

      ${lastInstall?.at
        ? html`
            <div class="ha-hero-sub" style="margin-top:8px;font-size:0.74rem;opacity:0.85">
              Last install ${formatAge(lastInstall.at)}:
              ${lastInstall.ok ? "succeeded" : `error (${lastInstall.error || "unknown"})`}
              ${lastInstall.upgraded?.length ? ` · ${lastInstall.upgraded.length} upgraded` : ""}
              ${lastInstall.services_restarted?.length
                ? ` · restarted ${lastInstall.services_restarted.join(", ")}`
                : ""}
            </div>
          `
        : nothing}
    </div>
  `;
}
