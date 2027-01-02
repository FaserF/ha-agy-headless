import { describe, expect, it, vi } from "vitest";
import { loadSnapshot } from "./panel-actions";
import { safeHttpUrl } from "./quota-utils";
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
            active_account: "alpha@example.com",
            quota_exhausted: true,
            tos_status: "rate_limited",
            healthy_accounts: 1,
            total_accounts: 2,
            accounts: [
              {
                email: "alpha@example.com",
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
    expect(root.textContent).toContain("alpha@example.com");
    expect(root.textContent).not.toContain("Available in now");

    el.remove();
  });

  it("renders Cluster tab with auth errors, shared survivor, and token badges", async () => {
    const el = document.createElement("agy-headless-panel") as AgyHeadlessPanel;
    el.hass = {
      callApi: vi.fn().mockResolvedValue([]),
      callWS: vi.fn().mockResolvedValue({
        instances: [
          {
            entry_id: "ha",
            name: "Home Assistant",
            instance_type: "addon",
            healthy: true,
            busy: true,
            version: "1.4.0",
            active_account: "primary@example.com",
            quota_exhausted: false,
            healthy_accounts: 1,
            total_accounts: 2,
            auto_switch_diagnostics: { state: "auth_error", error: "redirected to auth (302)" },
            cluster_summary: { peer_count: 1, last_sync_ts: Math.floor(Date.now() / 1000) - 60 },
            accounts: [
              {
                email: "primary@example.com",
                active: true,
                status: "ok",
                quota_pct: 96,
                gemini_5h_pct: 96,
                gemini_weekly_pct: 98,
                token_status: "valid",
                used_by_nodes: ["Home Assistant", "Oracle VM"],
              },
              {
                email: "old@example.com",
                active: false,
                status: "quota_exhausted",
                rate_limited: true,
                quota_pct: 0,
                token_status: "expired_refreshable",
              },
            ],
          },
          {
            entry_id: "oracle",
            name: "Oracle VM",
            instance_type: "remote",
            healthy: true,
            busy: false,
            version: "1.4.0",
            active_account: "primary@example.com",
            healthy_accounts: 1,
            total_accounts: 2,
            accounts: [],
          },
        ],
        fleet: {
          nodes_total: 2,
          nodes_online: 2,
          total_accounts: 2,
          healthy_accounts: 1,
          exhausted_accounts: 1,
          tos_banned_accounts: 0,
          expired_tokens: 1,
          shared_accounts: { "primary@example.com": ["Home Assistant", "Oracle VM"] },
          auth_error_nodes: ["Home Assistant"],
          usage_by_email: { "primary@example.com": ["Home Assistant", "Oracle VM"] },
          next_reset_at: "2099-01-01T00:00:00Z",
          next_reset_email: "old@example.com",
        },
      }),
      callService: vi.fn().mockResolvedValue(undefined),
    };
    document.body.appendChild(el);
    await new Promise((r) => setTimeout(r, 30));
    await el.updateComplete;
    (el as unknown as { _tab: string })._tab = "cluster";
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.textContent).toContain("Cluster Fleet Overview");
    expect(root.textContent).toContain("2/2 online");
    expect(root.textContent).toContain("Authentication blocked on: Home Assistant");
    expect(root.textContent).toContain("Last-Survivor Sharing");
    expect(root.textContent).toContain("Sync Tokens");
    expect(root.textContent).toContain("Rebalance Cluster");

    (el as unknown as { _tab: string })._tab = "quotapool";
    await el.updateComplete;
    expect(root.textContent).toContain("Token OK");
    expect(root.textContent).toContain("Token Expired (Refreshable)");
    expect(root.textContent).toContain("On: Home Assistant, Oracle VM");
    expect(root.textContent).toContain("Auto-switch:");

    (el as unknown as { _tab: string })._tab = "chat";
    await el.updateComplete;
    expect(root.textContent).toContain("Remote Workspace");
    expect(root.textContent).toContain("Built-in Chat");

    (el as unknown as { _chatSubTab: string })._chatSubTab = "builtin";
    await el.updateComplete;
    expect(root.textContent).toContain("Projects & Chats");
    expect(root.textContent).toContain("Cleanup & Archive");

    el.remove();
  });

  it("safeHttpUrl allows only http/https schemes", () => {
    expect(safeHttpUrl("https://example.com/a")).toBe("https://example.com/a");
    expect(safeHttpUrl("http://localhost:8123")).toBe("http://localhost:8123");
    expect(safeHttpUrl("javascript:alert(1)")).toBe("");
    expect(safeHttpUrl("data:text/html,hi")).toBe("");
    expect(safeHttpUrl("")).toBe("");
  });

  it("loadSnapshot(silent=true) preserves existing error banner", async () => {
    const host: any = {
      hass: { callWS: vi.fn().mockResolvedValue({ instances: [] }) },
      _err: "Previous error",
      _selectedEntryId: "",
      _tab: "overview",
      _sessions: [],
    };
    await loadSnapshot(host, true);
    expect(host._err).toBe("Previous error");
  });
});
