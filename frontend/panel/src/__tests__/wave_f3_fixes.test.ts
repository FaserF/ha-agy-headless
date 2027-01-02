import { describe, expect, it, vi } from "vitest";
import { computeFleetCounts, subscribeFleet } from "../panel-fleet-actions";
import { subscribeState } from "../panel-state-sub";
import { loadAdminSettings } from "../admin-actions";
import type { FleetSessionItem } from "../types";

class FakeConnection {
  sendMessagePromise = Promise.resolve();
  calls: Record<string, unknown>[] = [];
  async subscribeMessage(cb: (ev: any) => void, msg: Record<string, unknown>): Promise<() => void> {
    await this.sendMessagePromise;
    this.calls.push(msg);
    cb({ type: "fleet_sessions_delta", session: { session_id: "s1", node_entry_id: "e1", triage_state: "running" }, counts: {} });
    return () => {};
  }
}

describe("Wave F3 frontend fixes", () => {
  it("does not double-count archived sessions or malformed total triage_state", () => {
    const sessions = [
      { session_id: "1", archived: true, triage_state: "error" },
      { session_id: "2", archived: false, triage_state: "total" },
      { session_id: "3", archived: false, triage_state: "running" },
    ] as unknown as FleetSessionItem[];
    const counts = computeFleetCounts(sessions);
    expect(counts.archived).toBe(1);
    expect(counts.error).toBe(0);
    expect(counts.total).toBe(2);
    expect(counts.running).toBe(1);
  });

  it("preserves connection `this` binding in subscribeFleet and subscribeState", async () => {
    const conn = new FakeConnection();
    const fleetHost: Record<string, any> = { hass: { connection: conn, callWS: vi.fn(), callApi: vi.fn(), callService: vi.fn() }, _fleetSessions: [] };
    await subscribeFleet(fleetHost);
    expect(fleetHost._fleetUnsub).toBeTypeOf("function");
    expect(fleetHost._fleetCounts.total).toBe(1);
    expect(fleetHost._fleetCounts.running).toBe(1);

    const stateHost: Record<string, any> = { hass: { connection: conn, callWS: vi.fn(), callApi: vi.fn(), callService: vi.fn() }, _load: vi.fn() };
    await subscribeState(stateHost);
    expect(stateHost._stateUnsub).toBeTypeOf("function");
    expect(conn.calls).toHaveLength(2);
  });

  it("resets stale CLI JSON and rename draft when node switch returns ok: false", async () => {
    const host: Record<string, any> = {
      _selectedEntryId: "n1",
      _adminSettings: { entry_id: "n1" },
      _adminCliJson: '{"model":"old"}',
      _adminRenameDraft: "Node 1",
      _providersStatus: { providers: {} },
      hass: {
        callWS: vi.fn().mockResolvedValue({ ok: false, error: "offline" }),
        callApi: vi.fn(),
        callService: vi.fn(),
      },
    };
    await loadAdminSettings(host, "n2");
    expect(host._adminSettings).toBeNull();
    expect(host._adminCliJson).toBe("{}");
    expect(host._adminRenameDraft).toBe("");
    expect(host._providersStatus).toBeNull();
    expect(host._adminError).toBe("offline");
  });
});
