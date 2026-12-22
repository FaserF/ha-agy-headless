import { describe, expect, it, vi } from "vitest";
import "./index";
import type { AgyHeadlessPanel } from "./index";
import { fmtFutureCountdown, formatAccountReset } from "./quota-utils";
import { buildAntigravityRemoteUrl } from "./remote-chat-tab";

describe("remote-chat-tab", () => {
  it("builds AccountChooser remote URL when active account is present", () => {
    expect(buildAntigravityRemoteUrl("")).toBe("https://antigravity.google.com/");
    expect(buildAntigravityRemoteUrl("user@example.com")).toBe(
      "https://accounts.google.com/AccountChooser?continue=https%3A%2F%2Fantigravity.google.com&Email=user%40example.com",
    );
  });
});

describe("quota-utils", () => {
  it("never outputs 'now' for past reset timestamps", () => {
    const nowMs = Date.parse("2026-12-21T02:00:00Z");
    expect(fmtFutureCountdown("Available in", "2026-12-20T00:00:00Z", nowMs)).toBe("");
    expect(fmtFutureCountdown("Available in", "2026-12-21T02:00:00Z", nowMs)).toBe("");
    expect(fmtFutureCountdown("Available in", "2026-12-21T03:30:00Z", nowMs)).toBe("Available in 1h 30m");

    expect(
      formatAccountReset(
        { email: "a@example.com", status: "ok", quota_pct: 80, available_at: "2026-12-20T00:00:00Z" },
        nowMs,
      ),
    ).toBe("");
    expect(
      formatAccountReset(
        {
          email: "b@example.com",
          status: "quota_exhausted",
          quota_pct: 0,
          rate_limited: true,
          available_at: "2026-12-20T00:00:00Z",
        },
        nowMs,
      ),
    ).toBe("Reset due · refresh");
  });
});

describe("agy-headless-panel", () => {
  it("renders HA topbar, hero card, active account quota, and mobile theme button", async () => {
    const el = document.createElement("agy-headless-panel") as AgyHeadlessPanel;
    el.hass = {
      callApi: vi.fn().mockResolvedValue([]),
      callWS: vi.fn().mockResolvedValue({
        instances: [
          {
            entry_id: "e1",
            name: "Dell Worker",
            instance_type: "remote",
            healthy: true,
            version: "1.5.32",
            active_account: "juzzorneding@gmail.com",
            quota_exhausted: true,
            tos_status: "rate_limited",
            healthy_accounts: 1,
            total_accounts: 2,
            accounts: [
              {
                email: "juzzorneding@gmail.com",
                active: true,
                status: "quota_exhausted",
                rate_limited: true,
                quota_pct: 0,
                gemini_weekly_pct: 0,
                available_at: "2020-01-01T00:00:00Z",
                tier: "Pro",
                plan_tier: "pro",
              },
              {
                email: "ready@example.com",
                active: false,
                status: "ok",
                quota_pct: 84,
                tier: "Ultra",
                plan_tier: "ultra",
              },
            ],
          },
        ],
      }),
      callService: vi.fn().mockResolvedValue(undefined),
    };
    document.body.appendChild(el);
    await new Promise((r) => setTimeout(r, 30));
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.querySelector(".ha-topbar-title")?.textContent).toContain("Antigravity");
    expect(root.querySelector(".ha-hero-value")?.textContent).toContain("Online");
    expect(root.querySelector(".mobile-theme-btn")).not.toBeNull();
    expect(root.textContent).toContain("Active Account Quota");
    expect(root.textContent).toContain("juzzorneding@gmail.com");
    expect(root.textContent).not.toContain("Available in now");

    el.remove();
  });
});
