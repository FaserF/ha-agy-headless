import { html, nothing, type TemplateResult } from "lit";
import { renderEmptyState, renderHeroCard, renderSkeletonCards, renderStatusPill } from "@faserf/ha-ui";
import type { NormalizedAdminSettings } from "./admin-actions";
import { renderOsUpdatesCard } from "./os-updates-card";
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
  onOsCheck?: (entryId: string) => void;
  onOsInstall?: (entryId: string) => void;
  onOsSkip?: (entryId: string, clear: boolean) => void;
  providersStatus?: Record<string, any> | null;
  onSyncProviders?: (entryId: string) => void;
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
    <div class="ha-tab-enter ha-stack">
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
          ${opts.onSyncProviders
            ? html`<button class="ha-ui-btn" ?disabled=${disabled || !inst.healthy} @click=${() => opts.onSyncProviders?.(inst.entry_id)}>Sync Providers</button>`
            : nothing}
          <button class="ha-ui-btn primary" ?disabled=${disabled || !inst.healthy} @click=${() => opts.onForceQuota(inst.entry_id)}>Force Quota</button>
        `,
      })}

      <div class="instance-bar" role="tablist" aria-label="Select Node">
        ${opts.instances.map(
          (node) => html`
            <button
              class="ha-chip ${node.entry_id === inst.entry_id ?"active" : ""}"
              @click=${() => opts.onSelectNode(node.entry_id)}
            >
              ${node.healthy ? "●" : "○"} ${node.name}
              ${node.active_account ? html`<span class="agy-badge-dim">${node.active_account.split("@")[0]}</span>` : nothing}
            </button>
          `,
        )}
      </div>

      ${opts.error
        ? html`<div class="ha-glass-card ha-card-danger">
            <strong class="ha-text-neg agy-fs-sm">Settings error:</strong>
            <span class="agy-fs-sm agy-ml-6">${opts.error}</span>
          </div>`
        : nothing}

      ${opts.providersStatus?.providers
        ? html`<div class="ha-glass-card ha-row-wrap">
            <span class="agy-fs-xs agy-fw-600">Providers:</span>
            ${Object.entries(opts.providersStatus.providers as Record<string, any>).map(([key, info]) => {
              const status = String(info?.status || "unknown");
              const tone = status === "online" ? "pos" : status === "sleeping_on_demand" ? "warn" : "neg";
              return renderStatusPill(`${key}: ${status}`, tone);
            })}
            ${opts.providersStatus.proxyUp !== undefined
              ? renderStatusPill(
                  `proxy: ${opts.providersStatus.proxyUp ? "up" : "down"}`,
                  opts.providersStatus.proxyUp ? "pos" : "neg",
                )
              : nothing}
          </div>`
        : nothing}

      <div class="pool-grid">
        <div class="ha-glass-card">
          <div class="ha-hero-eyebrow">Identity & Rename</div>
          <div class="ha-hero-sub agy-my-reset">Syncs remote name across AGY Remote Control and Home Assistant.</div>
          <div class="ha-row-wrap">
            <input
              type="text"
              class="ha-input agy-flex-180"
              placeholder="e.g. Dell Worker"
              .value=${opts.renameDraft}
              @input=${(e: Event) => opts.onRenameDraft((e.target as HTMLInputElement).value)}
            />
            <button class="ha-ui-btn primary" ?disabled=${disabled || !opts.renameDraft.trim()} @click=${opts.onRenameSave}>Rename</button>
          </div>
          <div class="ha-row-between agy-divider-lg">
            <div>
              <div class="agy-fs-sm agy-fw-600">Cluster Participation</div>
              <div class="ha-hero-sub agy-fs-xs">Include node in cluster token sync & smart rebalance</div>
            </div>
            <button
              class="ha-ui-btn ${st?.cluster_enabled === false ?"" : "primary"}"
              ?disabled=${disabled}
              @click=${() => opts.onToggleCluster(st?.cluster_enabled === false)}
            >
              ${st?.cluster_enabled === false ? "Disabled" : "Enabled"}
            </button>
          </div>
          ${opts.onTogglePrimary
            ? html`
                <div class="ha-row-between ha-divider-top">
                  <div>
                    <div class="agy-fs-sm agy-fw-600">Primary Cluster Server</div>
                    <div class="ha-hero-sub agy-fs-xs">Highest priority for sole ready account & top tier (Ultra &gt; Pro &gt; Trial &gt; Plus &gt; Free)</div>
                  </div>
                  <button
                    class="ha-ui-btn ${st?.is_primary_node ?"primary" : ""}"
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
          <div class="ha-hero-sub agy-my-reset">Switch active account, probe live quotas, or rebalance fleet.</div>
          ${accounts.length
            ? html`
                <select
                  class="ha-input full agy-mb-10"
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
            : html`<div class="ha-hero-sub agy-mb-10">No pooled accounts reported for this node.</div>`}
          <div class="ha-row-wrap">
            <button class="ha-ui-btn primary" ?disabled=${disabled || !inst.healthy} @click=${() => opts.onForceQuota(inst.entry_id)}>Force Quota Check</button>
            <button class="ha-ui-btn" ?disabled=${disabled} @click=${opts.onSyncCluster}>Cluster Sync</button>
            <button class="ha-ui-btn" ?disabled=${disabled} @click=${opts.onRebalanceCluster}>Rebalance</button>
          </div>
        </div>
      </div>

      ${opts.onOsCheck && opts.onOsInstall && opts.onOsSkip
        ? renderOsUpdatesCard({
            instance: inst,
            busy: disabled,
            onCheck: opts.onOsCheck,
            onInstall: opts.onOsInstall,
            onSkip: opts.onOsSkip,
          })
        : nothing}

      ${opts.loading && !st
        ? renderSkeletonCards(2, 110)
        : html`
            <div class="ha-glass-card">
              <div class="ha-row-between agy-mb-10">
                <div>
                  <div class="ha-hero-eyebrow">AGY CLI Settings</div>
                  <div class="ha-hero-sub agy-fs-xs2">~/.gemini/antigravity-cli/settings.json</div>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${disabled || !inst.healthy} @click=${opts.onSaveCliJson}>Save JSON</button>
              </div>
              <div class="ha-kpi-grid agy-mb-10">
                <label class="ha-stack-xs agy-fs-xs2">
                  Model
                  <input class="ha-input" .value=${String(agy.model || "")} @change=${(e: Event) => opts.onSaveCliField({ model: (e.target as HTMLInputElement).value })} />
                </label>
                <label class="ha-stack-xs agy-fs-xs2">
                  Mode
                  <select class="ha-ui-btn" .value=${String(agy.mode || "")} @change=${(e: Event) => opts.onSaveCliField({ mode: (e.target as HTMLSelectElement).value })}>
                    <option value="">default</option>
                    <option value="auto">auto</option>
                    <option value="plan">plan</option>
                    <option value="accept-edits">accept-edits</option>
                  </select>
                </label>
                <label class="ha-stack-xs agy-fs-xs2">
                  Effort
                  <select class="ha-ui-btn" .value=${String(agy.effort || "")} @change=${(e: Event) => opts.onSaveCliField({ effort: (e.target as HTMLSelectElement).value })}>
                    <option value="">default</option>
                    <option value="low">low</option>
                    <option value="medium">medium</option>
                    <option value="high">high</option>
                  </select>
                </label>
                <label class="ha-row agy-fs-sm2 agy-mt-16">
                  <input type="checkbox" ?checked=${Boolean(agy.disableTelemetry)} @change=${(e: Event) => opts.onSaveCliField({ disableTelemetry: (e.target as HTMLInputElement).checked })} />
                  Disable Telemetry
                </label>
              </div>
              <textarea class="ha-ui-input-code"
                rows="6"
                .value=${opts.cliJson}
                @input=${(e: Event) => opts.onCliJsonChange((e.target as HTMLTextAreaElement).value)}
              ></textarea>
            </div>

            ${opts.providersStatus?.providers
        ? html`<div class="ha-glass-card ha-row-wrap">
            <span class="agy-fs-xs agy-fw-600">Providers:</span>
            ${Object.entries(opts.providersStatus.providers as Record<string, any>).map(([key, info]) => {
              const status = String(info?.status || "unknown");
              const tone = status === "online" ? "pos" : status === "sleeping_on_demand" ? "warn" : "neg";
              return renderStatusPill(`${key}: ${status}`, tone);
            })}
            ${opts.providersStatus.proxyUp !== undefined
              ? renderStatusPill(
                  `proxy: ${opts.providersStatus.proxyUp ? "up" : "down"}`,
                  opts.providersStatus.proxyUp ? "pos" : "neg",
                )
              : nothing}
          </div>`
        : nothing}

      <div class="pool-grid">
              <div class="ha-glass-card">
                <div class="ha-row-between agy-mb-8">
                  <div class="ha-hero-eyebrow">Plugins (${st?.plugins.length ?? 0}) & Skills (${st?.skills.length ?? 0})</div>
                  <button class="ha-ui-btn sm" ?disabled=${disabled} @click=${opts.onReload}>Refresh</button>
                </div>
                ${(st?.plugins ?? []).length
                  ? st!.plugins.map(
                      (p) => html`
                        <div class="ha-row-between agy-list-row">
                          <div class="ha-flex-1">
                            <div class="agy-fs-sm2 agy-fw-600">${p.name} ${p.version ? html`<span class="agy-dim">v${p.version}</span>` : nothing}</div>
                            <div class="ha-hero-sub agy-fs-xs">${p.description || p.source || ""}</div>
                          </div>
                          <div class="agy-gap-5">
                            <button class="ha-ui-btn sm" ?disabled=${disabled} @click=${() => opts.onAction(p.enabled ? "plugin_disable" : "plugin_enable", { name: p.name })}>
                              ${p.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn sm danger" ?disabled=${disabled} @click=${() => opts.onAction("plugin_uninstall", { name: p.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `,
                    )
                  : html`<div class="ha-hero-sub agy-fs-sm3">No plugins reported.</div>`}
                ${(st?.skills ?? []).length
                  ? html`
                      <div class="ha-divider-top ha-btn-row">
                        ${st!.skills.map((sk) => renderStatusPill(typeof sk === "string" ? sk : String(sk.name || sk.id || "skill"), "neutral"))}
                      </div>
                    `
                  : nothing}
              </div>

              <div class="ha-glass-card">
                <div class="ha-hero-eyebrow agy-mb-8">MCP Servers (${st?.mcp.length ?? 0})</div>
                ${(st?.mcp ?? []).length
                  ? st!.mcp.map(
                      (m) => html`
                        <div class="ha-row-between agy-list-row">
                          <div class="ha-flex-1">
                            <div class="agy-fs-sm2 agy-fw-600">${m.name} ${renderStatusPill(m.type || "mcp", "accent")}</div>
                            <div class="ha-hero-sub ha-truncate agy-fs-xs">${m.target || ""}</div>
                          </div>
                          <div class="agy-gap-5">
                            <button class="ha-ui-btn sm" ?disabled=${disabled} @click=${() => opts.onAction(m.enabled ? "mcp_disable" : "mcp_enable", { name: m.name })}>
                              ${m.enabled ? "Disable" : "Enable"}
                            </button>
                            <button class="ha-ui-btn sm danger" ?disabled=${disabled} @click=${() => opts.onAction("mcp_remove", { name: m.name })}>
                              Remove
                            </button>
                          </div>
                        </div>
                      `,
                    )
                  : html`<div class="ha-hero-sub agy-fs-sm3">No MCP servers configured.</div>`}
                <div class="ha-divider-top ha-btn-row">
                  <input class="ha-input agy-flex-90" placeholder="name" .value=${opts.mcpName} @input=${(e: Event) => opts.onMcpField("name", (e.target as HTMLInputElement).value)} />
                  <select class="ha-ui-btn" .value=${opts.mcpType} @change=${(e: Event) => opts.onMcpField("type", (e.target as HTMLSelectElement).value)}>
                    <option value="http">http</option>
                    <option value="stdio">stdio</option>
                  </select>
                  <input class="ha-input agy-flex-140" placeholder="URL or command" .value=${opts.mcpTarget} @input=${(e: Event) => opts.onMcpField("target", (e.target as HTMLInputElement).value)} />
                  <button class="ha-ui-btn primary" ?disabled=${disabled || !opts.mcpName.trim() || !opts.mcpTarget.trim()} @click=${opts.onAddMcp}>Add</button>
                </div>
              </div>
            </div>
          `}
    </div>
  `;
}
