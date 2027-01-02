import { html, nothing } from "lit";
import {
  renderCommandPalette,
  renderGlassModal,
  renderToast,
  type CommandPaletteItem,
} from "@faserf/ha-ui";
import { safeHttpUrl } from "./quota-utils";

export function renderPanelModals(host: any, inst: any) {
  const oauthHref = safeHttpUrl(host._oauthUrl);
  return html`
    ${host._oauthOpen
      ? renderGlassModal({
          open: true,
          title: "Sign in with Google",
          onClose: () => (host._oauthOpen = false),
          body: html`
            <div class="ha-stack">
              ${host._oauthStatus ? html`<div class="ha-muted">${host._oauthStatus}</div>` : nothing}
              ${host._oauthError
                ? html`
                    <div class="ha-text-neg agy-fs-sm">${host._oauthError}</div>
                    <div>
                      <button class="ha-ui-btn" ?disabled=${host._oauthBusy} @click=${() => void host._openOAuthModal()}>
                        Retry
                      </button>
                    </div>
                  `
                : nothing}
              ${oauthHref
                ? html`<a class="ha-ui-btn primary" href=${oauthHref} target="_blank" rel="noopener noreferrer">Open Google Sign-In ↗</a>`
                : nothing}
              <input
                type="text"
                class="ha-input full"
                placeholder="Paste authorization code or callback URL…"
                .value=${host._oauthCode}
                @input=${(e: Event) => (host._oauthCode = (e.target as HTMLInputElement).value)}
              />
              <div class="ha-btn-row end">
                <button class="ha-ui-btn" @click=${() => (host._oauthOpen = false)}>Cancel</button>
                <button class="ha-ui-btn primary" ?disabled=${host._oauthBusy || !host._oauthCode.trim()} @click=${() => void host._submitOAuthCode()}>Verify & Link</button>
              </div>
            </div>
          `,
        })
      : nothing}
    ${renderCommandPalette({
      open: host._cmdOpen,
      query: host._cmdQuery,
      onQuery: (q) => (host._cmdQuery = q),
      onClose: () => (host._cmdOpen = false),
      items: [
        { id: "tab-overview", title: "Overview", group: "Navigate", run: () => (host._tab = "overview") },
        { id: "tab-cluster", title: "Cluster Fleet Overview", group: "Navigate", run: () => (host._tab = "cluster") },
        { id: "tab-chat", title: "Remote Workspace", group: "Navigate", run: () => { host._tab = "chat"; host._chatSubTab = "remote"; } },
        { id: "tab-chat-builtin", title: "Built-in Chat & Sessions", group: "Navigate", run: () => { host._tab = "chat"; host._chatSubTab = "builtin"; void host._loadSessions(); } },
        { id: "tab-accounts", title: "Quota & Pool — Accounts", group: "Navigate", run: () => { host._tab = "quotapool"; host._quotaSubTab = "pool"; void host._loadQuotaNap("status"); } },
        { id: "tab-quotanap", title: "Quota & Pool — Guardrails & Usage", group: "Navigate", run: () => { host._tab = "quotapool"; host._quotaSubTab = "usage"; void host._loadQuotaNap("status"); void host._loadUsage(); } },
        { id: "tab-scrum", title: "Scrum Board", group: "Navigate", run: () => (host._tab = "scrum") },
        { id: "tab-admin", title: "Admin Control Center", group: "Navigate", run: () => { host._tab = "admin"; void host._loadAdminSettings(); } },
        { id: "act-sync-tokens", title: "Sync Cluster Tokens", group: "Action", run: () => void host._clusterSyncTokens() },
        { id: "act-rebalance", title: "Rebalance Cluster Accounts", group: "Action", run: () => void host._clusterRebalance() },
        { id: "act-refresh", title: "Refresh Account Pool", group: "Action", run: () => void host._refreshQuota(inst?.entry_id) },
        { id: "act-oauth", title: "Add Google Account (OAuth)", group: "Action", run: () => void host._openOAuthModal() },
        { id: "act-poll", title: "Poll QuotaNap Now", group: "Action", run: () => void host._loadQuotaNap("poll") },
        { id: "act-update", title: "Force Update agy CLI", group: "Action", run: () => void host._forceUpdateAgy() },
      ] satisfies CommandPaletteItem[],
    })}
    ${renderToast(host._err || host._msg, host._err ? "err" : (host._toastTone || "ok"), undefined, undefined, () => {
      host._toastTimer?.clear();
      host._err = "";
      host._msg = "";
      host._toastTone = "ok";
    })}
  `;
}
