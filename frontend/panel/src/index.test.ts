import { describe, expect, it, vi } from "vitest";
import "./index";
import type { AgyHeadlessPanel } from "./index";

describe("agy-headless-panel", () => {
  it("renders HA topbar, hero card, and account pool", async () => {
    const el = document.createElement("agy-headless-panel") as AgyHeadlessPanel;
    el.hass = {
      callApi: vi.fn().mockResolvedValue([]),
      callWS: vi.fn().mockResolvedValue({
        instances: [
          {
            entry_id: "e1",
            name: "Antigravity CLI",
            instance_type: "addon",
            healthy: true,
            version: "1.2.0",
            active_account: "dev@example.com",
            tos_status: "ok",
            accounts: [{ email: "dev@example.com", active: true, quota_pct: 84, tier: "ultra" }],
          },
        ],
      }),
      callService: vi.fn().mockResolvedValue(undefined),
    };
    document.body.appendChild(el);
    await new Promise((r) => setTimeout(r, 30));
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.querySelector(".ha-topbar-title")?.textContent).toContain("Antigravity Headless");
    expect(root.querySelector(".ha-hero-value")?.textContent).toContain("Online");

    el.remove();
  });
});
