import { render } from "lit";
import { describe, expect, it, vi } from "vitest";
import { renderOsUpdatesBadge, renderOsUpdatesCard } from "./os-updates-card";
import type { AgyInstance } from "./types";

function toText(tpl: unknown): string {
  const el = document.createElement("div");
  render(tpl, el);
  return (el.textContent || "").replace(/\s+/g, " ").trim();
}

const baseInstance: AgyInstance = {
  entry_id: "node-1",
  name: "Oracle VM",
  instance_type: "remote",
  healthy: true,
};

describe("os-updates-card", () => {
  it("renders up-to-date badge and empty state when 0 pending", () => {
    const inst: AgyInstance = {
      ...baseInstance,
      os_updates: {
        entity_id: "update.oracle_system_packages",
        pending_count: 0,
        checked_at: Date.now() / 1000 - 60,
        os_name: "Debian 13",
        updates: [],
      },
    };
    expect(toText(renderOsUpdatesBadge(inst.os_updates))).toContain("OS Up to date");
    const txt = toText(
      renderOsUpdatesCard({
        instance: inst,
        busy: false,
        onCheck: vi.fn(),
        onInstall: vi.fn(),
        onSkip: vi.fn(),
      }),
    );
    expect(txt).toContain("Up to date");
    expect(txt).toContain("Check Now");
    expect(txt).toContain("Install System");
  });

  it("renders pending package table and skipped toggle", () => {
    const inst: AgyInstance = {
      ...baseInstance,
      os_updates: {
        entity_id: "update.oracle_system_packages",
        pending_count: 1,
        actionable_count: 1,
        advisory_count: 1,
        fingerprint: "a1b2c3",
        checked_at: Date.now() / 1000 - 120,
        os_name: "Debian 13",
        skipped: true,
        skipped_version: "APT 1 · #a1b2c3",
        updates: [
          { source: "apt", name: "curl", current: "8.11.0", latest: "8.11.1" },
          { source: "pip", name: "ruff", current: "0.11.0", latest: "0.11.2", advisory: true },
        ],
        warnings: ["GitHub rate-limited"],
      },
    };
    expect(toText(renderOsUpdatesBadge(inst.os_updates))).toContain("1 OS Skipped");
    const txt = toText(
      renderOsUpdatesCard({
        instance: inst,
        busy: false,
        onCheck: vi.fn(),
        onInstall: vi.fn(),
        onSkip: vi.fn(),
      }),
    );
    expect(txt).toContain("1 skipped");
    expect(txt).toContain("Clear Skip");
    expect(txt).toContain("curl");
    expect(txt).toContain("ruff");
    expect(txt).toContain("advisory");
    expect(txt).toContain("GitHub rate-limited");
  });
});
