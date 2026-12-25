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
  css`
    .agy-badge-dim { opacity: 0.7; margin-left: 4px; }
    .agy-dim { opacity: 0.65; }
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
    .quota-fill.neg {
      background: var(--neg);
    }
    @media (prefers-reduced-motion: reduce) {
      .quota-fill {
        transition: none;
      }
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
      .quota-fill,
      .ha-spin {
        transition: none;
        animation: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .quota-fill {
        transition: none;
      }
    }
  `,
];
