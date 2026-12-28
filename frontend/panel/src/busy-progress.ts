import { css, html, nothing, type TemplateResult } from "lit";

export interface ActionProgressState {
  label: string;
  detail?: string;
  step?: number;
  totalSteps?: number;
  elapsedSec?: number;
  tone?: "info" | "ok" | "warn" | "err";
}

export const busyProgressCss = css`
  @keyframes ha-indeterminate {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }
  .ha-action-banner {
    display: flex; flex-direction: column; gap: 6px; padding: 10px 12px;
    border-radius: 10px; margin-bottom: 10px;
    border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
    background: color-mix(in srgb, var(--primary-color) 10%, var(--card-background-color, transparent));
  }
  .ha-action-banner.tone-ok { border-color: color-mix(in srgb, var(--success-color, #10b981) 45%, transparent); }
  .ha-action-banner.tone-warn { border-color: color-mix(in srgb, var(--warning-color, #f59e0b) 45%, transparent); }
  .ha-action-banner.tone-err { border-color: color-mix(in srgb, var(--error-color, #ef4444) 45%, transparent); }
  .ha-action-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.85rem; }
  .ha-action-meta { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; opacity: 0.85; }
  .ha-action-step { padding: 1px 6px; border-radius: 999px; background: rgba(128, 128, 128, 0.2); font-weight: 600; }
  .ha-action-detail { font-size: 0.78rem; opacity: 0.82; }
  .ha-action-bar { position: relative; height: 4px; border-radius: 999px; overflow: hidden; background: rgba(128, 128, 128, 0.2); }
  .ha-action-bar-fill { position: absolute; inset: 0 auto 0 0; width: 35%; border-radius: 999px; background: var(--primary-color); animation: ha-indeterminate 1.2s ease-in-out infinite; }
  .ha-action-banner.tone-ok .ha-action-bar-fill,
  .ha-action-banner.tone-warn .ha-action-bar-fill,
  .ha-action-banner.tone-err .ha-action-bar-fill { width: 100%; animation: none; }
  .ha-btn-busy { display: inline-flex; align-items: center; gap: 6px; }
  .ha-btn-busy .ha-nl-spinner { width: 14px; height: 14px; border-width: 2px; }
  @media (prefers-reduced-motion: reduce) {
    .ha-action-bar-fill { width: 100%; animation: none; opacity: 0.65; }
  }
`;

export function renderActionBanner(state: ActionProgressState | null | undefined): TemplateResult | typeof nothing {
  if (!state) return nothing;
  const tone = state.tone ?? "info";
  const hasStep = typeof state.step === "number" && typeof state.totalSteps === "number" && state.totalSteps > 0;
  return html`
    <div class="ha-action-banner tone-${tone}" role="status" aria-live=${tone === "err" ? "assertive" : "polite"}>
      <div class="ha-action-head">
        <strong>${state.label}</strong>
        <span class="ha-action-meta">
          ${hasStep ? html`<span class="ha-action-step">Step ${state.step}/${state.totalSteps}</span>` : nothing}
          ${typeof state.elapsedSec === "number" ? html`<span>${Math.floor(state.elapsedSec)}s</span>` : nothing}
        </span>
      </div>
      ${state.detail ? html`<div class="ha-action-detail">${state.detail}</div>` : nothing}
      <div class="ha-action-bar"><div class="ha-action-bar-fill"></div></div>
    </div>
  `;
}

export function renderBusyButtonLabel(busy: boolean, idleLabel: string, busyLabel: string): TemplateResult | string {
  if (!busy) return idleLabel;
  return html`<span class="ha-btn-busy"><span class="ha-nl-spinner" aria-hidden="true"></span>${busyLabel}</span>`;
}

export class ToastTimer {
  static readonly INFO_MS = 3500;
  static readonly WARN_MS = 6000;
  private _timer?: ReturnType<typeof setTimeout>;

  show(onClear: () => void, durationMs?: number, tone: NonNullable<ActionProgressState["tone"]> = "info"): void {
    this.clear();
    const ms = durationMs ?? (tone === "warn" || tone === "err" ? ToastTimer.WARN_MS : ToastTimer.INFO_MS);
    this._timer = globalThis.setTimeout(() => {
      this._timer = undefined;
      onClear();
    }, ms);
  }

  clear(): void {
    if (this._timer !== undefined) {
      globalThis.clearTimeout(this._timer);
      this._timer = undefined;
    }
  }
}
