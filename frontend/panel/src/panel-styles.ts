import { css } from "lit";
import {
  haAboutStyles,
  haChatStyles,
  haCommandPaletteStyles,
  haConfigStyles,
  haControlStyles,
  haPanelShellStyles,
  haQuotaStatsStyles,
  haUiPrimitiveStyles,
  haUiTokens,
} from "@faserf/ha-ui";
import { busyProgressCss } from "./busy-progress";

export const panelStyles = [
  haUiTokens,
  haPanelShellStyles,
  haUiPrimitiveStyles,
  haControlStyles,
  haCommandPaletteStyles,
  haAboutStyles,
  haConfigStyles,
  haQuotaStatsStyles,
  ...haChatStyles,
  busyProgressCss,
  css`
    .agy-badge-dim { opacity: 0.7; margin-left: 4px; }
    .agy-dim { opacity: 0.8; }
    .agy-center { text-align: center; }
    .agy-m-0 { margin: 0; }
    .agy-mb-0 { margin-bottom: 0; }
    .agy-mb-4 { margin-bottom: 4px; }
    .agy-mb-6 { margin-bottom: 6px; }
    .agy-mb-8 { margin-bottom: 8px; }
    .agy-mb-10 { margin-bottom: 10px; }
    .agy-mb-12 { margin-bottom: 12px; }
    .agy-mt-2 { margin-top: 2px; }
    .agy-mt-4 { margin-top: 4px; }
    .agy-mt-8 { margin-top: 8px; }
    .agy-mt-12 { margin-top: 12px; }
    .agy-mt-16 { margin-top: 16px; }
    .agy-ml-6 { margin-left: 6px; }
    .agy-my-reset { margin: 4px 0 10px; }
    .agy-fs-xs { font-size: 0.74rem; }
    .agy-fs-xs2 { font-size: 0.78rem; }
    .agy-fs-sm { font-size: 0.86rem; }
    .agy-fs-sm2 { font-size: 0.84rem; }
    .agy-fs-sm3 { font-size: 0.8rem; }
    .agy-fs-md { font-size: 0.95rem; }
    .agy-fs-md2 { font-size: 0.88rem; }
    .agy-fw-600 { font-weight: 600; }
    .agy-fw-700 { font-weight: 700; }
    .agy-lh { line-height: 1.45; }
    .agy-gap-5 { display: flex; gap: 5px; }
    .agy-gap-10 { gap: 10px; }
    .agy-wrap { flex-wrap: wrap; }
    .agy-flex-90 { flex: 1 1 90px; }
    .agy-flex-140 { flex: 2 1 140px; }
    .agy-flex-180 { flex: 1 1 180px; }
    .agy-basis-180 { flex: 1 1 180px; }
    .agy-divider-lg { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--ha-ui-glass-border); }
    .agy-list-row { padding: 6px 0; border-top: 1px solid var(--ha-ui-glass-border); }
    .agy-body-text { margin: 8px 0 0; font-size: 0.88rem; line-height: 1.45; }
    .agy-card-eq { justify-content: space-between; margin: 0; }
    .agy-card-compact { padding: 10px 14px; margin: 0; }
    .agy-card-stats { padding: 12px 16px; margin: 0; }
    .agy-card-title { display: block; font-size: 0.98rem; margin-top: 4px; }
    .pool-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
    @media (min-width: 680px) {
      .pool-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .quota-track {
      height: 8px;
      border-radius: 999px;
      background: var(--surface-2);
      overflow: hidden;
      margin-top: 10px;
    }
    .quota-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--accent);
      transition: width 320ms var(--ha-ui-spring);
    }
    .quota-fill.warn {
      background: var(--warn);
    }
    :is(button, a, input, select, textarea, [tabindex]):focus-visible {
      outline: 2px solid var(--accent, #3b82f6);
      outline-offset: 2px;
    }
    .quota-fill.neg {
      background: var(--neg);
    }
    .ha-row-between {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .instance-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 10px;
      margin-bottom: 8px;
    }
    .pool-card.is-active {
      border-color: color-mix(in srgb, var(--accent) 45%, var(--ha-ui-glass-border));
    }
    .pool-card.is-banned {
      opacity: 0.78;
    }
    .pool-card-head {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .pool-email {
      font-size: 0.9rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .pool-pills {
      display: flex;
      gap: 5px;
      align-items: center;
      flex-wrap: wrap;
    }
    .pool-card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--ha-ui-glass-border);
    }
    .ha-topbar-right {
      flex-shrink: 0;
      flex-wrap: nowrap;
      gap: 2px;
    }
    .ha-theme-pills {
      flex-wrap: nowrap;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .desktop-theme-wrap {
      display: none;
    }
    .mobile-theme-btn {
      display: inline-flex;
    }
    @media (min-width: 720px) {
      .desktop-theme-wrap {
        display: inline-flex;
      }
      .mobile-theme-btn {
        display: none;
      }
    }
    @media (max-width: 519px) {
      .pulse-wrap {
        display: inline-flex;
        align-items: center;
        font-size: 0;
      }
      .ha-dock .ha-nav-strip {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        justify-content: flex-start;
        scrollbar-width: none;
        background: var(--faserf-surface, var(--surface));
        gap: 2px;
        padding-inline: 6px;
      }
      .ha-dock .ha-nav-strip button,
      .ha-dock .ha-nav-strip .ha-nav-btn {
        flex: 0 0 auto;
        min-width: max-content;
        white-space: nowrap;
        padding-inline: 10px;
      }
      .ha-dock .ha-nav-strip span {
        overflow: visible;
        text-overflow: clip;
        white-space: nowrap;
      }
      .ha-dock-action {
        background: var(--faserf-surface, var(--surface));
      }
      .ha-main,
      .ha-content {
        padding-bottom: 96px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
    }
    .cc-root { display: flex; flex-direction: column; gap: 12px; }
    .cc-num { font-variant-numeric: tabular-nums; }
    .cc-hero-strip { display: flex; flex-wrap: wrap; gap: 8px; }
    .cc-triage-chip, .cc-pill-btn, .cc-opt-btn, .cc-mini-btn, .cc-icon-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      min-height: var(--faserf-tap-min, 44px); padding: 0 12px; border-radius: 10px;
      border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.28)));
      background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e));
      color: var(--faserf-text, var(--primary-text-color)); font: inherit; font-size: 0.85rem;
      font-weight: 500; cursor: pointer;
      transition: background var(--faserf-spring-snappy-duration, 150ms) ease, border-color 150ms ease;
    }
    .cc-mini-btn, .cc-pill-btn { min-height: 36px; padding: 0 10px; font-size: 0.78rem; }
    .cc-triage-chip:focus-visible, .cc-pill-btn:focus-visible, .cc-opt-btn:focus-visible,
    .cc-mini-btn:focus-visible, .cc-icon-btn:focus-visible, .cc-card-main:focus-visible,
    .cc-search:focus-visible, .cc-select:focus-visible, .cc-input:focus-visible {
      outline: 2px solid var(--faserf-accent, var(--primary-color)); outline-offset: 2px;
    }
    .cc-triage-chip.is-active, .cc-pill-btn.is-active, .cc-opt-btn.is-recommended {
      background: var(--faserf-accent, var(--primary-color));
      color: var(--faserf-on-accent, #fff);
      border-color: var(--faserf-accent, var(--primary-color));
    }
    .cc-triage-chip.tone-warn { border-color: var(--warning-color, #f59e0b); }
    .cc-triage-count { opacity: 0.88; font-weight: 700; }
    .cc-opt-btn.is-danger, .cc-mini-btn.is-danger { border-color: var(--error-color, #ef4444); color: var(--error-color, #ef4444); }
    .cc-filter-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .cc-source-pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .cc-search, .cc-select, .cc-input {
      min-height: var(--faserf-tap-min, 44px); padding: 8px 12px; border-radius: 10px;
      border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.28)));
      background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e));
      color: var(--faserf-text, var(--primary-text-color)); font: inherit; font-size: 0.88rem;
    }
    .cc-search { flex: 1 1 200px; min-width: 160px; }
    .cc-split { display: grid; grid-template-columns: minmax(290px, 420px) 1fr; gap: 14px; align-items: start; }
    @media (max-width: 900px) { .cc-split { grid-template-columns: 1fr; } }
    .cc-list { display: flex; flex-direction: column; gap: 10px; max-height: 70dvh; overflow-y: auto; padding-right: 2px; }
    .cc-card {
      background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e));
      border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.24)));
      border-left: 4px solid var(--faserf-border, rgba(128,128,128,0.4));
      border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px;
    }
    .cc-card.is-selected { border-color: var(--faserf-accent, var(--primary-color)); border-left-color: var(--faserf-accent, var(--primary-color)); }
    .cc-card.is-child { margin-left: 14px; padding: 8px 10px; }
    .cc-state-needs_input, .cc-state-waiting_approval { border-left-color: var(--warning-color, #f59e0b); }
    .cc-state-error, .cc-state-blocked_quota { border-left-color: var(--error-color, #ef4444); }
    .cc-state-running { border-left-color: var(--faserf-accent, var(--primary-color)); }
    .cc-state-done { border-left-color: var(--success-color, #10b981); }
    .cc-card-head { display: flex; gap: 6px; align-items: flex-start; }
    .cc-card-main { flex: 1; min-width: 0; background: transparent; border: none; padding: 0; text-align: left; color: inherit; font: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 4px; }
    .cc-title-row { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
    .cc-title { font-weight: 600; font-size: 0.92rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cc-meta-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
    .cc-badge { font-size: 0.7rem; font-weight: 600; padding: 2px 6px; border-radius: 6px; background: var(--faserf-surface-2, rgba(128,128,128,0.14)); color: inherit; }
    .cc-badge-dim { opacity: 0.78; }
    .cc-badge-source { letter-spacing: 0.03em; }
    .cc-summary { font-size: 0.82rem; opacity: 0.88; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .cc-steps { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; opacity: 0.85; }
    .cc-progress-track { flex: 0 0 64px; height: 5px; border-radius: 999px; background: rgba(128,128,128,0.24); overflow: hidden; }
    .cc-progress-fill { height: 100%; background: var(--faserf-accent, var(--primary-color)); border-radius: 999px; }
    .cc-steps-active { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
    .cc-question-box, .cc-question-bar { border-radius: 10px; padding: 8px 10px; background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.35); display: flex; flex-direction: column; gap: 6px; }
    .cc-question-prompt { font-size: 0.82rem; font-weight: 500; }
    .cc-question-actions, .cc-actions-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .cc-children { display: flex; flex-direction: column; gap: 6px; border-top: 1px solid var(--faserf-border, rgba(128,128,128,0.2)); padding-top: 8px; }
    .cc-detail { background: var(--faserf-surface-elevated, var(--card-background-color, #1e1e2e)); border: 1px solid var(--faserf-border, var(--divider-color, rgba(128,128,128,0.24))); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; min-height: 420px; max-height: 70dvh; }
    .cc-detail-head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; border-bottom: 1px solid var(--faserf-border, rgba(128,128,128,0.2)); padding-bottom: 10px; }
    .cc-detail-title { font-weight: 600; font-size: 1rem; }
    .cc-detail-sub { font-size: 0.8rem; opacity: 0.78; }
    .cc-messages { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
    .cc-msg { padding: 8px 10px; border-radius: 10px; font-size: 0.86rem; line-height: 1.4; white-space: pre-wrap; word-break: break-word; background: rgba(128,128,128,0.1); }
    .cc-msg-user { align-self: flex-end; max-width: 85%; border: 1px solid var(--faserf-accent, var(--primary-color)); }
    .cc-msg-author { font-size: 0.7rem; font-weight: 700; opacity: 0.7; margin-bottom: 2px; text-transform: uppercase; }
    .cc-composer { display: flex; gap: 8px; align-items: flex-end; }
    .cc-input { flex: 1; resize: vertical; }
    .cc-icon-btn.is-recording { border-color: var(--error-color, #ef4444); color: var(--error-color, #ef4444); }
  `,
];
