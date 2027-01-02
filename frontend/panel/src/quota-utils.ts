import type { AccountQuota } from "./types";

export const TIER_ORDER: Record<string, number> = {
  ultra: 0,
  pro: 1,
  plus: 2,
  pro_trial: 3,
  free: 4,
  unknown: 5,
};

export const TIER_LABEL: Record<string, string> = {
  ultra: "Ultra",
  pro: "Pro",
  plus: "Plus",
  pro_trial: "Pro Trial",
  free: "Free",
};

export function isUnknownAccount(a: AccountQuota): boolean {
  return (
    (a.status === "unknown" || a.quota_pct === null || a.quota_pct === undefined) &&
    a.tos_healthy !== false &&
    !a.rate_limited
  );
}

export function isExhaustedAccount(a: AccountQuota): boolean {
  return (
    a.tos_healthy !== false &&
    (Boolean(a.rate_limited) ||
      a.status === "quota_exhausted" ||
      (a.quota_pct !== null && a.quota_pct !== undefined && Number(a.quota_pct) <= 0.01))
  );
}

export function isHealthyAccount(a: AccountQuota): boolean {
  return a.tos_healthy !== false && !isExhaustedAccount(a) && !isUnknownAccount(a);
}

export function formatTierLabel(a: AccountQuota): string {
  return (
    TIER_LABEL[a.plan_tier ?? ""] ||
    (a.tier && a.tier !== "Unknown" ? a.tier : "Unknown")
  );
}

export function fmtFutureCountdown(prefix: string, iso?: string | null, nowMs = Date.now()): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms) || ms <= nowMs) return "";
  const diffMin = Math.round((ms - nowMs) / 60000);
  if (diffMin <= 0) return "";
  if (diffMin < 60) return `${prefix} ${diffMin}m`;
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return `${prefix} ${hrs}h ${diffMin % 60}m`;
  return `${prefix} ${Math.floor(hrs / 24)}d ${hrs % 24}h`;
}

export function safeHttpUrl(raw?: string | null): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  try {
    const parsed = new URL(s);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? s : "";
  } catch {
    return "";
  }
}

export function formatAccountReset(acc: AccountQuota, nowMs = Date.now()): string {
  if (acc.tos_healthy === false) {
    return acc.tos_source_account ? `Via: ${acc.tos_source_account}` : "";
  }
  if (isExhaustedAccount(acc)) {
    return (
      fmtFutureCountdown("Available in", acc.available_at || acc.gemini_weekly_reset || acc.cooldown_until, nowMs) ||
      "Reset due · refresh"
    );
  }
  return fmtFutureCountdown("7d reset in", acc.gemini_weekly_reset, nowMs);
}
