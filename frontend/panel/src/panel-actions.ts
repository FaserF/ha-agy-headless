import repoMeta from "virtual:ha-repo-meta";
import type { AgySnapshot, HassLike } from "./types";
import {
  extractFlowValues,
  fetchOpenGitHubIssues,
  loadIntegrationOptionsFlow,
  reloadIntegrationConfigEntry,
  submitIntegrationOptionsFlow,
} from "@faserf/ha-ui";

export async function loadConfig(host: { hass?: HassLike; [key: string]: any }, entryId?: string): Promise<void> {
  if (!host.hass) return;
  host._cfg = { ...host._cfg, loading: true, error: "", savedMsg: "" };
  try {
    const patch = await loadIntegrationOptionsFlow(host.hass, repoMeta.domain, entryId);
    host._cfg = { ...host._cfg, ...patch };
  } catch (err) {
    host._cfg = { ...host._cfg, loading: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function saveConfig(host: { hass?: HassLike; [key: string]: any }, overrideValues?: Record<string, unknown>): Promise<void> {
  const flowId = host._cfg.flow?.flow_id;
  if (!host.hass || !flowId) return;
  host._cfg = { ...host._cfg, saving: true, error: "", savedMsg: "" };
  try {
    const next = await submitIntegrationOptionsFlow(
      host.hass as any,
      flowId,
      overrideValues ?? host._cfg.values,
    );
    if (next.type === "form" || next.type === "menu") {
      const hist = [...(host._cfg.stepHistory ?? []), next.step_id || next.type];
      host._cfg = {
        ...host._cfg,
        saving: false,
        flow: next,
        stepHistory: hist,
        values: next.type === "form" ? extractFlowValues(next) : host._cfg.values,
      };
    } else {
      host._cfg = { ...host._cfg, saving: false, flow: next, savedMsg: "Options saved." };
    }
  } catch (err) {
    host._cfg = { ...host._cfg, saving: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function runCleanup(host: { hass?: HassLike; [key: string]: any }, dryRun: boolean): Promise<void> {
  const entryId = host._activeInst?.entry_id || host._selectedEntryId;
  if (!host.hass || !entryId) return;
  host._cleanupBusy = true;
  host._cleanupResult = dryRun ? "Previewing…" : "Cleaning…";
  try {
    const res = await host.hass.callWS<Record<string, unknown>>({
      type: "agy_headless/cleanup_sessions",
      entry_id: entryId,
      dry_run: dryRun,
      older_than_days: 7,
      delete_spam: true,
      delete_archived_repos: true,
      include_desktop_store: true,
      ingest_to_pgvector: host._cleanupIngestPgvector,
      require_ingest_success: true,
    });
    const matched = Number(res?.matched ?? 0);
    const deleted = Number(res?.deleted ?? 0);
    const ingested = Number(res?.ingested ?? 0);
    const by = (res?.by_reason ?? {}) as Record<string, number>;
    host._cleanupResult = dryRun
      ? `Preview: ${matched} matched (spam=${by.spam ?? 0}, >7d=${by.expired ?? 0}, archived=${by.archived_repo ?? 0})`
      : `Deleted ${deleted} (ingested=${ingested}, spam=${by.spam ?? 0}, >7d=${by.expired ?? 0}, archived=${by.archived_repo ?? 0})`;
    if (!dryRun) void host._loadSessions();
  } catch (err) {
    host._cleanupResult = `Error: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._cleanupBusy = false;
  }
}

export async function reloadEntry(host: { hass?: HassLike; [key: string]: any }, entryId: string): Promise<void> {
  if (!host.hass) return;
  host._cfg = { ...host._cfg, reloadingEntry: true, error: "" };
  try {
    await reloadIntegrationConfigEntry(host.hass as any, entryId);
    await host._loadConfig(entryId);
  } catch (err) {
    host._cfg = { ...host._cfg, error: err instanceof Error ? err.message : String(err) };
  } finally {
    host._cfg = { ...host._cfg, reloadingEntry: false };
  }
}

export async function loadIssues(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  host._about = { ...host._about, issuesLoading: true, issuesError: "" };
  try {
    const issues = await fetchOpenGitHubIssues(repoMeta.githubRepo);
    host._about = { ...host._about, issues, issuesLoading: false };
  } catch (err) {
    host._about = { ...host._about, issuesLoading: false, issuesError: err instanceof Error ? err.message : String(err) };
  }
}

export async function loadSnapshot(host: { hass?: HassLike; [key: string]: any }, silent = false): Promise<void> {
  if (!host.hass) return;
  if (!silent) {
    host._busy = true;
    host._err = "";
  }
  try {
    host._snap = await host.hass.callWS<AgySnapshot>({ type: "agy_headless/snapshot" });
    if (!host._selectedEntryId && host._snap.instances.length) {
      host._selectedEntryId = host._snap.instances[0].entry_id;
    }
    if (host._tab === "quotapool") {
      void host._loadQuotaNap("status");
      void host._loadUsage();
    }
    if (host._tab === "chat" && host._chatSubTab === "builtin" && !host._sessions.length) void host._loadSessions();
  } catch (err) {
    if (!silent) host._err = `Failed to load snapshot: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    if (!silent) host._busy = false;
  }
}

export async function clusterSyncTokens(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  if (!host.hass) return;
  host._busy = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; imported?: string[]; errors?: Record<string, string> }>({
      type: "agy_headless/cluster_sync_tokens",
    });
    const imp = res?.imported?.length ?? 0;
    const errCnt = Object.keys(res?.errors ?? {}).length;
    if (errCnt > 0 && !res?.ok) {
      host._err = `Token sync failed on ${errCnt} node(s).`;
    } else {
      host._msg = `Cluster sync complete (${imp} token update(s)${errCnt ? `, ${errCnt} warning(s)` : ""}).`;
    }
    await host._load(true);
  } catch (err) {
    host._err = `Cluster sync failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._busy = false;
  }
}

export async function clusterRebalance(host: { hass?: HassLike; [key: string]: any }): Promise<void> {
  if (!host.hass) return;
  host._busy = true;
  host._err = "";
  try {
    const res = await host.hass.callWS<{ ok?: boolean; switched?: Array<{ node: string; to: string }>; errors?: Record<string, string> }>({
      type: "agy_headless/cluster_rebalance",
    });
    const sw = res?.switched?.length ?? 0;
    const errCnt = Object.keys(res?.errors ?? {}).length;
    if (errCnt > 0) {
      host._err = `Rebalance finished with ${errCnt} error(s) (${sw} switched).`;
    } else {
      host._msg = sw > 0 ? `Rebalanced ${sw} node(s).` : "Cluster already optimally balanced.";
    }
    await host._load(true);
  } catch (err) {
    host._err = `Rebalance failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._busy = false;
  }
}

export async function clusterSwitchNode(host: { hass?: HassLike; [key: string]: any }, entryId: string): Promise<void> {
  if (!host.hass) return;
  host._busy = true;
  host._err = "";
  try {
    await host.hass.callService("agy_headless", "rotate_account", { entry_id: entryId });
    host._msg = "Account rotation requested.";
    await host._load(true);
  } catch (err) {
    host._err = `Switch failed: ${err instanceof Error ? err.message : String(err)}`;
  } finally {
    host._busy = false;
  }
}
