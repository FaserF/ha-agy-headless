import type { HassLike } from "./types";

export interface AdminHost {
  hass?: HassLike;
  [key: string]: any;
}

function notify(host: AdminHost, msg: string, tone: "info" | "ok" | "warn" | "err" = "ok"): void {
  if (typeof host._showToast === "function") {
    host._showToast(msg, tone);
    return;
  }
  if (tone === "err") { host._err = msg; host._msg = ""; }
  else { host._msg = msg; host._err = ""; }
}

function normalizeSettings(raw: Record<string, any>) {
  const inner = (raw.settings && typeof raw.settings === "object" ? raw.settings : raw) as Record<string, any>;
  const agy = (inner.agy ?? inner.agy_settings ?? {}) as Record<string, any>;
  const addon = (inner.addon ?? inner.addon_options ?? {}) as Record<string, any>;
  const mcp = (Array.isArray(inner.mcp) ? inner.mcp : Array.isArray(inner.mcp_servers) ? inner.mcp_servers : []) as Array<Record<string, any>>;
  const plugins = (Array.isArray(inner.plugins) ? inner.plugins : []) as Array<Record<string, any>>;
  const harness = (inner.harness && typeof inner.harness === "object" ? inner.harness : {}) as Record<string, any>;
  const skills = (Array.isArray(harness.skills) ? harness.skills : Array.isArray(inner.skills) ? inner.skills : []) as Array<Record<string, any> | string>;
  return {
    ok: Boolean(raw.ok ?? true),
    entry_id: String(raw.entry_id || ""),
    title: String(raw.title || ""),
    remote_name: String(inner.remote_name || raw.remote_name || raw.title || ""),
    cluster_enabled: Boolean(raw.cluster_enabled ?? addon.cluster_enabled ?? true),
    is_primary_node: Boolean(raw.is_primary_node ?? false),
    version: String(inner.version || ""),
    active_account: String(inner.active_account || ""),
    agy,
    addon,
    mcp,
    plugins,
    skills,
    remote: (inner.remote && typeof inner.remote === "object" ? inner.remote : {}) as Record<string, any>,
    errors: (inner.errors && typeof inner.errors === "object" ? inner.errors : {}) as Record<string, string>,
  };
}

export type NormalizedAdminSettings = ReturnType<typeof normalizeSettings>;

export async function loadAdminSettings(host: AdminHost, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  const seq = (Number(host._adminLoadSeq || 0) + 1);
  host._adminLoadSeq = seq;
  if (host._selectedEntryId !== target || host._adminSettings?.entry_id !== target) {
    host._providersLoadSeq = Number(host._providersLoadSeq || 0) + 1;
    host._adminSettings = null;
    host._providersStatus = null;
    host._adminCliJson = "{}";
    host._adminRenameDraft = "";
  }
  host._selectedEntryId = target;
  host._adminLoading = true;
  host._adminError = "";
  try {
    const res = await host.hass.callWS<Record<string, any>>({
      type: "agy_headless/node_settings_get",
      entry_id: target,
    });
    if (host._adminLoadSeq !== seq) return;
    const norm = normalizeSettings(res ?? {});
    if (!norm.ok) {
      host._adminSettings = null;
      host._providersStatus = null;
      host._adminCliJson = "{}";
      host._adminRenameDraft = "";
      host._adminError = String(res?.error || "Failed to load node settings.");
      return;
    }
    host._adminSettings = norm;
    host._adminRenameDraft = norm.remote_name || host._activeInst?.name || "";
    host._adminCliJson = JSON.stringify(norm.agy, null, 2);
    void loadProvidersStatus(host, target, false);
  } catch (err) {
    if (host._adminLoadSeq !== seq) return;
    host._providersLoadSeq = Number(host._providersLoadSeq || 0) + 1;
    host._adminSettings = null;
    host._providersStatus = null;
    host._adminCliJson = "{}";
    host._adminRenameDraft = "";
    host._adminError = err instanceof Error ? err.message : String(err);
  } finally {
    if (host._adminLoadSeq === seq) host._adminLoading = false;
  }
}

export async function renameNode(host: AdminHost, entryId?: string, newName?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  const name = (newName ?? host._adminRenameDraft ?? "").trim();
  if (!host.hass || !target || !name) return;
  host._adminSaving = true;
  host._err = "";
  try {
    await host.hass.callWS({
      type: "agy_headless/node_rename",
      entry_id: target,
      remote_name: name,
    });
    notify(host, `Renamed node to "${name}".`, "ok");
    await host._load(true);
    if (!host._selectedEntryId || host._selectedEntryId === target) await loadAdminSettings(host, target);
  } catch (err) {
    notify(host, `Rename failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._adminSaving = false;
  }
}

export async function saveAdminSettings(host: AdminHost, patch: Record<string, unknown>, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._adminSaving = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string; result?: { ok?: boolean; error?: string } }>({
      type: "agy_headless/node_settings_set",
      entry_id: target,
      patch,
    });
    if (res?.ok === false || res?.result?.ok === false || res?.result?.error) {
      notify(host, `Update failed: ${String(res?.result?.error || res?.error || "error")}`, "err");
      return;
    }
    notify(host, "Node settings updated.", "ok");
    if ("cluster_enabled" in patch || "is_primary_node" in patch) await host._load(true);
    if (!host._selectedEntryId || host._selectedEntryId === target) await loadAdminSettings(host, target);
  } catch (err) {
    notify(host, `Update failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._adminSaving = false;
  }
}

export async function runAdminAction(
  host: AdminHost,
  action: string,
  args: Record<string, unknown> = {},
  entryId?: string,
): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._adminSaving = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string; result?: { ok?: boolean; error?: string; settings?: { action_output?: string } } }>({
      type: "agy_headless/node_settings_set",
      entry_id: target,
      patch: { action, args },
    });
    if (res?.ok === false || res?.result?.ok === false || res?.result?.error) {
      notify(host, `Action failed: ${String(res?.result?.error || res?.error || "error")}`, "err");
      return;
    }
    const out = res?.result?.settings?.action_output;
    notify(host, out ? String(out) : `Action ${action} completed.`, "ok");
    if (!host._selectedEntryId || host._selectedEntryId === target) await loadAdminSettings(host, target);
  } catch (err) {
    notify(host, `Action failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._adminSaving = false;
  }
}

export function setBusyAction(
  host: AdminHost,
  action: { label: string; detail?: string; step?: number; totalSteps?: number; tone?: "info" | "ok" | "warn" | "err" } | null,
): void {
  if (action === null) {
    if (host._busyTimer) { globalThis.clearInterval(host._busyTimer); host._busyTimer = undefined; }
    host._busyAction = null;
    return;
  }
  const startedAt = host._busyAction?.startedAt ?? Date.now();
  host._busyAction = { ...action, startedAt, elapsedSec: Math.floor((Date.now() - startedAt) / 1000) };
  if (!host._busyTimer) {
    host._busyTimer = globalThis.setInterval(() => {
      if (host._busyAction) {
        host._busyAction = { ...host._busyAction, elapsedSec: Math.floor((Date.now() - host._busyAction.startedAt) / 1000) };
      }
    }, 1000);
  }
}

export async function refreshNode(host: AdminHost, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._busy = true;
  host._err = "";
  setBusyAction(host, { label: "Refreshing node…", detail: "Fetching latest cached quota & health", step: 1, totalSteps: 2 });
  try {
    await host.hass.callWS({ type: "agy_headless/refresh_node", entry_id: target, force: false });
    setBusyAction(host, { label: "Updating view…", step: 2, totalSteps: 2 });
    await host._load(true);
    host._showToast?.("Node refreshed.");
  } catch (err) {
    host._showToast?.(`Refresh failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    setBusyAction(host, null);
    host._busy = false;
  }
}

export async function refreshAllNodes(host: AdminHost, force = false): Promise<void> {
  if (!host.hass) return;
  host._busy = true;
  host._err = "";
  setBusyAction(host, {
    label: force ? "Probing all cluster nodes…" : "Refreshing all cluster nodes…",
    detail: force ? "Running live quota probes across fleet" : "Fetching cached snapshots across fleet",
    step: 1, totalSteps: 2,
  });
  try {
    const res = await host.hass.callWS<{ ok?: boolean; errors?: Record<string, string> }>({ type: "agy_headless/refresh_all", force });
    setBusyAction(host, { label: "Updating cluster view…", step: 2, totalSteps: 2 });
    await host._load(true);
    const errs = res?.errors ? Object.values(res.errors).filter(Boolean) : [];
    if (res?.ok === false || errs.length > 0) {
      host._showToast?.(`Refresh completed with errors: ${errs.join("; ") || "failed"}`, "err");
    } else {
      host._showToast?.(force ? "All nodes probed." : "All nodes refreshed.");
    }
  } catch (err) {
    host._showToast?.(`Refresh all failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    setBusyAction(host, null);
    host._busy = false;
  }
}

export async function setNodePriority(host: AdminHost, entryId: string, priority: "low" | "normal" | "high"): Promise<void> {
  if (!host.hass || !entryId) return;
  host._busy = true;
  try {
    await host.hass.callWS({ type: "agy_headless/set_node_priority", entry_id: entryId, priority });
    await host._load(true);
    host._showToast?.(`Priority set to ${priority}.`);
  } catch (err) {
    host._showToast?.(`Priority update failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._busy = false;
  }
}

export async function setAccountTier(host: AdminHost, email: string, planTier: string): Promise<void> {
  if (!host.hass || !email) return;
  host._busy = true;
  try {
    const res = await host.hass.callWS<{ ok?: boolean; errors?: Record<string, string> }>({
      type: "agy_headless/set_account_tier", email, plan_tier: planTier || "auto",
    });
    await host._load(true);
    const errEntries = Object.values(res?.errors || {}).filter(Boolean);
    if (res?.ok === false) {
      notify(host, `Tier update failed: ${errEntries.join("; ") || "error"}`, "err");
    } else if (errEntries.length > 0) {
      notify(host, `Tier updated with warnings: ${errEntries.join("; ")}`, "warn");
    } else {
      notify(host, `Tier updated for ${email}.`, "ok");
    }
  } catch (err) {
    notify(host, `Tier update failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._busy = false;
  }
}

export async function recheckTos(host: AdminHost, email: string, manualUnban = false, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target || !email) return;
  host._busy = true;
  setBusyAction(host, {
    label: manualUnban ? `Unbanning ${email}…` : `Checking ToS status for ${email}…`,
    detail: manualUnban ? "Clearing ban & refreshing family pool" : "Running live non-cached health check",
    step: 1, totalSteps: 2,
  });
  try {
    const res = await host.hass.callWS<{ ok?: boolean; tos_healthy?: boolean; error?: string }>({
      type: "agy_headless/recheck_tos", entry_id: target, account: email, manual_unban: manualUnban,
    });
    setBusyAction(host, { label: "Updating account pool…", step: 2, totalSteps: 2 });
    await host._load(true);
    if (res?.ok === false) host._showToast?.(`ToS check failed: ${res.error || "error"}`, "err");
    else if (res?.tos_healthy) host._showToast?.(`${email} is healthy again!`, "ok");
    else host._showToast?.(`${email} is still ToS-restricted.`, "warn");
  } catch (err) {
    host._showToast?.(`ToS check failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    setBusyAction(host, null);
    host._busy = false;
  }
}

export async function forceQuotaProbe(host: AdminHost, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._busy = true;
  host._err = "";
  setBusyAction(host, { label: "Running live quota probe…", detail: "Querying accounts (may take 10–30s)", step: 1, totalSteps: 2 });
  try {
    await host.hass.callWS({ type: "agy_headless/node_force_quota", entry_id: target });
    setBusyAction(host, { label: "Syncing updated quotas…", step: 2, totalSteps: 2 });
    await host._load(true);
    host._showToast?.("Live quota check completed.");
  } catch (err) {
    host._showToast?.(`Quota check failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    setBusyAction(host, null);
    host._busy = false;
  }
}

export async function checkOsUpdates(host: AdminHost, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._busy = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ os_updates?: { pending_count?: number } }>({
      type: "agy_headless/os_updates_check",
      entry_id: target,
    });
    const pending = Number(res?.os_updates?.pending_count ?? 0);
    notify(host, pending > 0 ? `OS update check complete: ${pending} pending.` : "OS & packages are up to date.", "ok");
    await host._load(true);
  } catch (err) {
    notify(host, `OS update check failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._busy = false;
  }
}

export async function installOsUpdates(host: AdminHost, entryId?: string): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._busy = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; error?: string; os_updates?: { ok?: boolean; error?: string } }>({
      type: "agy_headless/os_updates_install",
      entry_id: target,
    });
    if (res?.ok === false || res?.os_updates?.ok === false) {
      const errMsg = res?.error || res?.os_updates?.error || "unknown error";
      notify(host, `OS update install failed: ${errMsg}`, "err");
    } else {
      notify(host, "OS & package upgrades completed.", "ok");
    }
    await host._load(true);
  } catch (err) {
    notify(host, `OS update install failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._busy = false;
  }
}

export async function skipOsUpdates(host: AdminHost, entryId?: string, clear = false): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._busy = true;
  host._err = "";
  try {
    await host.hass.callWS({
      type: "agy_headless/os_updates_skip",
      entry_id: target,
      clear,
    });
    notify(host, clear ? "Cleared skipped OS updates." : "Current OS update set skipped.", "ok");
    await host._load(true);
  } catch (err) {
    notify(host, `OS update skip failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._busy = false;
  }
}

export async function loadProvidersStatus(host: AdminHost, entryId?: string, refresh = false): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  const seq = (Number(host._providersLoadSeq || 0) + 1);
  host._providersLoadSeq = seq;
  try {
    const res = await host.hass.callWS<Record<string, any>>({
      type: "agy_headless/providers_status",
      entry_id: target,
      refresh,
    });
    if (host._providersLoadSeq !== seq) return;
    host._providersStatus = res && typeof res === "object" ? res : null;
  } catch {
    if (host._providersLoadSeq === seq) host._providersStatus = null;
  }
}

export async function syncProviders(host: AdminHost, entryId?: string, force = false): Promise<void> {
  const target = entryId || host._selectedEntryId || host._activeInst?.entry_id;
  if (!host.hass || !target) return;
  host._busy = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<Record<string, any>>({
      type: "agy_headless/sync_providers",
      entry_id: target,
      force,
      restart_acp: true,
    });
    if (res?.ok) {
      notify(host, `Providers synced (${Number(res.count ?? 0)} models).`, "ok");
    } else {
      notify(
        host,
        `Provider sync skipped: ${String(res?.reason || res?.error || "unknown")}`,
        res?.error ? "err" : "warn",
      );
    }
    await loadProvidersStatus(host, target, true);
  } catch (err) {
    notify(host, `Provider sync failed: ${err instanceof Error ? err.message : String(err)}`, "err");
  } finally {
    host._busy = false;
  }
}
