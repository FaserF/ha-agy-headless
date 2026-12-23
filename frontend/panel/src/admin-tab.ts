import { html, nothing, type TemplateResult } from "lit";
import { renderEmptyState, renderHeroCard, renderSkeletonCards, renderStatusPill } from "@faserf/ha-ui";
import type { NormalizedAdminSettings } from "./admin-actions";
import type { AgyInstance } from "./types";

export interface AdminTabOptions {
  loaded: boolean;
  instances: AgyInstance[];
  selected?: AgyInstance;
  settings?: NormalizedAdminSettings | null;
  loading: boolean;
  saving: boolean;
  busy: boolean;
  error: string;
  renameDraft: string;
  cliJson: string;
  mcpName: string;
  mcpType: "http" | "stdio";
  mcpTarget: string;
  onSelectNode: (entryId: string) => void;
  onReload: () => void;
  onRenameDraft: (v: string) => void;
  onRenameSave: () => void;
  onToggleCluster: (enabled: boolean) => void;
  onTogglePrimary?: (enabled: boolean) => void;
  onForceQuota: (entryId: string) => void;
  onSwitchAccount: (email: string) => void;
  onSyncCluster: () => void;
  onRebalanceCluster: () => void;
  onCliJsonChange: (v: string) => void;
  onSaveCliField: (patch: Record<string, unknown>) => void;
  onSaveCliJson: () => void;
  onAction: (action: string, args?: Record<string, unknown>) => void;
  onMcpField: (field: "name" | "type" | "target", value: string) => void;
  onAddMcp: () => void;
}

export function renderAdminTab(opts: AdminTabOptions): TemplateResult {
  if (!opts.loaded) return renderSkeletonCards(3, 100);
  if (!opts.instances.length) {
    return renderEmptyState({
      title: "No Nodes Available",
      subtitle: "Configure at least one Antigravity Headless instance to manage fleet settings.",
    });
  }
  const inst = opts.selected ?? opts.instances[0];
  const st = opts.settings;
  const agy = st?.agy ?? {};
  const accounts = inst.accounts ?? [];
  const activeEmail = st?.active_account || inst.active_account || "";
  const disabled = opts.saving || opts.busy;

  return html`
    <div class="ha-tab-enter" style="display:flex;flex-direction:column;gap:12px">
      ${renderHeroCard({
        eyebrow: "Fleet Admin Control Center",
        value: inst.name,
        subtitle: `${inst.healthy ? "Online" : "Offline"} · ${activeEmail || "no active account"}${st?.version ? ` · CLI ${st.version}` : ""}`,
        badge: renderStatusPill(
          st?.cluster_enabled === false ? "Cluster Off" : inst.healthy ? "Managed" : "Unreachable",
          !inst.healthy ? "neg" : st?.cluster_enabled === false ? "warn" : "pos",
        ),
        actions: html`
          <button class="ha-ui-btn" ?disabled=${opts.loading || disabled} @click=${opts.onReload}>Reload</button>
          <button class="ha-ui-btn primary" ?disabled=${disabled || !inst.healthy} @click=${() => opts.onForceQuota(inst.entry_id)}>Force Quota</button>
        `,
      })}

      <div class="instance-bar" role="tablist" aria-label="Select Node">
        ${opts.instances.map(
          (node) => html`
            <button
              class="ha-chip ${node.entry_id === inst.entry_id ? "active" : ""}"
              @click=${() => opts.onSelectNode(node.entry_id)}
            >
              ${node.healthy ? "●" : "○"} ${node.name}
              ${node.active_account ? html`<span style="opacity:0.7;margin-left:4px">${node.active_account.split("@")[0]}</span>` : nothing}
            </button>
          `,
        )}
      </div>

      ${opts.error
        ? html`<div class="ha-glass-card" style="border-color:color-mix(in srgb,var(--neg) 45%,transparent)">
            <strong style="color:var(--neg);font-size:0.86rem">Settings error:</strong>
            <span style="font-size:0.84rem;margin-left:6px">${opts.error}</span>
          </div>`
        : nothing}

      <div class="pool-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Identity & Rename</div>
          <div class="ha-hero-sub" style="margin:4px 0 10px">Syncs remote name across AGY Remote Control and Home Assistant.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <input
              type="text"
              class="ha-ui-btn"
              style="flex:1 1 180px;text-align:left;font-weight:400"
              placeholder="e.g. Dell Worker"
              .value=${opts.renameDraft}
              @input=${(e: Event) => opts.onRenameDraft((e.target as HTMLInputElement).value)}
            />
            <button class="ha-ui-btn primary" ?disabled=${disabled || !opts.renameDraft.trim()} @click=${opts.onRenameSave}>Rename</button>
          </div>
          <div class="row-between" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--ha-ui-glass-border)">
            <div>
              <div style="font-size:0.86rem;font-weight:600">Cluster Participation</div>
              <div class="ha-hero-sub" style="font-size:0.76rem">Include node in cluster token sync & smart rebalance</div>
            </div>
            <button
              class="ha-ui-btn ${st?.cluster_enabled === false ? "" : "primary"}"
              ?disabled=${disabled}
              @click=${() => opts.onToggleCluster(st?.cluster_enabled === false)}
            >
              ${st?.cluster_enabled === false ? "Disabled" : "Enabled"}
            </button>
          </div>
          ${opts.onTogglePrimary
            ? html`
                <div class="row-between" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--ha-ui-glass-border)">
                  <div>
                    <div style="font-size:0.86rem;font-weight:600">Primary Cluster Server</div>
                    <div class="ha-hero-sub" style="font-size:0.76rem">Highest priority for sole ready account & top tier (Ultra &gt; Pro &gt; Trial &gt; Plus &gt; Free)</div>
                  </div>
                  <button
                    class="ha-ui-btn ${st?.is_primary_node ? "primary" : ""}"
                    ?disabled=${disabled}
                    @click=${() => opts.onTogglePrimary!(!st?.is_primary_node)}
                  >
                    ${st?.is_primary_node ? "★ Primary" : "Set Primary"}
                  </button>
                </div>
              `
            : nothing}
        </div>

        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Accounts & Cluster Actions</div>
          <div class="ha-hero-sub" style="margin:4px 0 10px">Switch active account, probe live quotas, or rebalance fleet.</div>
          ${accounts.length
            ? html`
                <select
                  class="ha-ui-btn"
                  style="width:100%;text-align:left;margin-bottom:10px"
                  ?disabled=${disabled || !inst.healthy}
                  .value=${activeEmail}
                  @change=${(e: Event) => {
                    const em = (e.target as HTMLSelectElement).value;
                    if (em && em !== activeEmail) opts.onSwitchAccount(em);
                  }}
                >
                  ${accounts.map((a) => html`<option value=${a.email} ?selected=${a.email === activeEmail}>${a.email}${a.status ? ` (${a.status})` : ""}</option>`)}
                </select>
              `
            : html`<div class="ha-hero-sub" style="margin-bottom:10px">No pooled accounts reported for this node.</div>`}
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn primary" ?disabled=${disabled || !inst.healthy} @click=${() => opts.onForceQuota(inst.entry_id)}>Force Quota Check</button>
            <button class="ha-ui-btn" ?disabled=${disabled} @click=${opts.onSyncCluster}>Cluster Sync</button>
            <button class="ha-ui-btn" ?disabled=${disabled} @click=${opts.onRebalanceCluster}>Rebalance</button>
          </div>
        </div>
      </div>

      ${opts.loading && !st
        ? renderSkeletonCards(2, 110)
        : html`
            <div class="ha-glass-card">
              <div class="row-between" style="margin-bottom:10px">
                <div>
                  <div class="ha-hero-eyebrow">AGY CLI Settings</div>
                  <div class="ha-hero-sub" style="font-size:0.78rem">~/.gemini/antigravity-cli/settings.json</div>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${disabled || !inst.healthy} @click=${opts.onSaveCliJson}>Save JSON</button>
              </div>
              <div class="ha-kpi-grid" style="margin-bottom:10px">
                <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem">
                  Model
                  <input class="ha-ui-btn" style="text-align:left;font-weight:400" .value=${String(agy.model || "")} @change=${(e: Event) => opts.onSaveCliField({ model: (e.target as HTMLInputElement).value })} />
                </label>
                <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem">
                  Mode
                  <select class="ha-ui-btn" .value=${String(agy.mode || "")} @change=${(e: Event) => opts.onSaveCliField({ mode: (e.target as HTMLSelectElement).value })}>
                    <option value="">default</option>
                    <option value="auto">auto</option>
                    <option value="plan">plan</option>
                    <option value="accept-edits">accept-edits</option>
                  </select>
                </label>
                <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem">
                  Effort
                  <select class="ha-ui-btn" .value=${String(agy.effort || "")} @change=${(e: Event) => opts.onSaveCliField({ effort: (e.target as HTMLSelectElement).value })}>
                    <option value="">default</option>
                    <option value="low">low</option>
                    <option value="medium">medium</option>
                    <option value="high">high</option>
                  </select>
                </label>
                <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;margin-top:16px">
                  <input type="checkbox" ?checked=${Boolean(agy.disableTelemetry)} @change=${(e: Event) => opts.onSaveCliField({ disableTelemetry: (e.target as HTMLInputElement).checked })} />
                  Disable Telemetry
                </label>
              </div>
              <textarea
                rows="6"
                style="width:100%;box-sizing:border-box;font-family:monospace;font-size:0.78rem;padding:8px;border-radius:10px;border:1px solid var(--ha-ui-glass-border);background:var(--surface-2);color:inherit"
                .value=${opts.cliJson}
                @input=${(e: Event) => opts.onCliJsonChange((e.target as HTMLTextAreaElement).value)}
              ></textarea>
            </div>

            <div class="pool-grid">
              <div class="ha-glass-card">
                <div class="row-between" style="margin-bottom:8px">
                  <div class="ha-hero-eyebrow">Plugins (${st?.plugins.length ?? 0}) & Skills (${st?.skills.length ?? 0})</div>
                  <button class="ha-ui-btn" style="min-height:28px;padding:2px 8px;font-size:0.74rem" ?disabled=${disabled} @click=${opts.onReload}>Refresh</button>
                </div>
                ${(st?.plugins ?? []).length
                  ? st!.plugins.map(
                      (p) => html`
                        <div class="row-between" style="padding:6px 0;border-top:1px solid var(--ha-ui-glass-border)">
                          <div style="min-width:0;flex:1">
                            <div style="font-size:0.84rem;font-weight:600">${p.name} ${p.version ? html`<span style="opacity:0.65">v${p.version}</span>` : nothing}</div>
                            <div class="ha-hero-sub" style="font-size:0.74rem">${p.description || p.source || ""}</div>
                          </div>
                          <div style="display:flex;gap:5px">
                            <button class="ha-ui-btn" style="min-height:28px;padding:2px 8px;font-size:0.72rem" ?disabled=${disabled} @click=${() => opts.onAction(p.enabled ? "plugin_disable" : "plugin_enable", { name: p.name })}>
                              ${p.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn" style="min-height:28px;padding:2px 8px;font-size:0.72rem;color:var(--neg)" ?disabled=${disabled} @click=${() => opts.onAction("plugin_uninstall", { name: p.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `,
                    )
                  : html`<div class="ha-hero-sub" style="font-size:0.8rem">No plugins reported.</div>`}
                ${(st?.skills ?? []).length
                  ? html`
                      <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--ha-ui-glass-border);display:flex;gap:6px;flex-wrap:wrap">
                        ${st!.skills.map((sk) => renderStatusPill(typeof sk === "string" ? sk : String(sk.name || sk.id || "skill"), "neutral"))}
                      </div>
                    `
                  : nothing}
              </div>

              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow" style="margin-bottom:8px">MCP Servers (${st?.mcp.length ?? 0})</div>
                ${(st?.mcp ?? []).length
                  ? st!.mcp.map(
                      (m) => html`
                        <div class="row-between" style="padding:6px 0;border-top:1px solid var(--ha-ui-glass-border)">
                          <div style="min-width:0;flex:1">
                            <div style="font-size:0.84rem;font-weight:600">${m.name} ${renderStatusPill(m.type || "mcp", "accent")}</div>
                            <div class="ha-hero-sub" style="font-size:0.74rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.target || ""}</div>
                          </div>
                          <div style="display:flex;gap:5px">
                            <button class="ha-ui-btn" style="min-height:28px;padding:2px 8px;font-size:0.72rem" ?disabled=${disabled} @click=${() => opts.onAction(m.enabled ? "mcp_disable" : "mcp_enable", { name: m.name })}>
                              ${m.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn" style="min-height:28px;padding:2px 8px;font-size:0.72rem;color:var(--neg)" ?disabled=${disabled} @click=${() => opts.onAction("mcp_remove", { name: m.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `,
                    )
                  : html`<div class="ha-hero-sub" style="font-size:0.8rem">No MCP servers configured.</div>`}
                <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--ha-ui-glass-border);display:flex;gap:6px;flex-wrap:wrap">
                  <input class="ha-ui-btn" style="flex:1 1 90px;text-align:left;font-weight:400" placeholder="name" .value=${opts.mcpName} @input=${(e: Event) => opts.onMcpField("name", (e.target as HTMLInputElement).value)} />
                  <select class="ha-ui-btn" .value=${opts.mcpType} @change=${(e: Event) => opts.onMcpField("type", (e.target as HTMLSelectElement).value)}>
                    <option value="http">http</option>
                    <option value="stdio">stdio</option>
                  </select>
                  <input class="ha-ui-btn" style="flex:2 1 140px;text-align:left;font-weight:400" placeholder="URL or command" .value=${opts.mcpTarget} @input=${(e: Event) => opts.onMcpField("target", (e.target as HTMLInputElement).value)} />
                  <button class="ha-ui-btn primary" ?disabled=${disabled || !opts.mcpName.trim() || !opts.mcpTarget.trim()} @click=${opts.onAddMcp}>Add</button>
                </div>
              </div>
            </div>
          `}
    </div>
  `;
}
