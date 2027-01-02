# Smart Switching & Node Priorities

The cluster treats your Google accounts as a single shared quota pool while keeping subscription tiers, 7-day rolling windows, Google Family groups, and dead tokens balanced across nodes.

See also: [Quota & Auto-Switch Overview](quota-and-autoswitch.md) · [ToS Lifecycle & Recovery](tos-lifecycle-and-recovery.md) · [Live Refresh & UI](live-refresh-and-ui.md).

## Node Priority (`node_priority`)

Every configured node exposes `node_priority`:

- **Allowed values:** `"low"`, `"normal"` (default), or `"high"`.
- **No hardcoded hostnames:** Assign priorities per node in **Settings → Devices & Services → Antigravity Headless → Configure** or live from the Cluster tab (`Low` / `Normal` / `High`, backed by `agy_headless/set_node_priority`).
- **Typical pattern:** Set primary interactive workstations to `high` and background workers or secondary devices to `normal`.

## Decision Matrix (`high` vs `normal`)

Candidates are first filtered for eligibility (not excluded, not dead-token, not ToS-banned, not exhausted with `gemini_rem <= 5.0%` or `gemini_weekly_rem <= 5.0%`, not inside the `1800s` recent exclusion window unless no alternative exists). Eligible candidates are then ranked strictly in tuple order:

| Rank Step | `node_priority: "high"` | `node_priority: "normal"` |
| :--- | :--- | :--- |
| **1. Tier preference** | Highest subscription tier first (`Ultra > Pro > Pro Trial > Plus > Free`) | **Soft-avoid Ultra** (prefer non-Ultra; fall back to Ultra only when no non-Ultra candidate is available) |
| **2. 7-day window urgency** | Active/started 7d window with soonest `gemini_weekly_reset` before unstarted pools | Active/started 7d window with soonest `gemini_weekly_reset` before unstarted pools |
| **3. 5-hour window urgency** | Soonest `gemini_reset` timestamp (spend expiring quota first) | Soonest `gemini_reset` timestamp (spend expiring quota first) |
| **4. Remaining headroom** | Highest remaining 5h / weekly percentage | Highest remaining 5h / weekly percentage |

### Switch Score Reason Codes

Every switch writes `switch_score_reason` into node state and into the `agy_headless_account_switched` event payload:

| Reason Code | Meaning |
| :--- | :--- |
| `high_tier_7d_urgent` | High-priority node picked the highest tier with an active/soonest-resetting 7d window. |
| `high_tier_headroom` | High-priority node picked the highest tier by remaining headroom (no active 7d reset ahead). |
| `normal_7d_urgent` | Normal-priority node picked a non-Ultra account whose 7d window resets soonest. |
| `normal_ultra_fallback` | Normal-priority node fell back to an Ultra account because no non-Ultra candidate was eligible. |
| `shared_last_survivor` | Multiple nodes temporarily share the single remaining healthy account (or family pool). |

## Cluster Fairness & Safety Guards

- **Google Family Shared-Group Anti-Collision:** Accounts sharing a `family_group` (manual `/data/family_groups.json` or identical `gemini_weekly_reset` within `<= 2s`) are treated as one quota pool so two nodes do not simultaneously drain the same shared pool unless only one pool remains (`shared_last_survivor`).
- **TTL Claim Leases:** Before HA instructs a node to switch, `cluster_ops.py` coordinates account claims (`claim_account` / `release_claim`) with TTL expiration so simultaneous low-quota events on two nodes never pick the same target.
- **Dead-Token Exclusion:** Accounts marked `expired_no_refresh`, `corrupt`, or `missing` by `is_token_dead()` are skipped automatically before scoring so nodes never waste a switch cooldown on a broken OAuth token.
- **Opt-In Primary Fallback (`is_primary_node`):** When enabled on one node, the primary node takes priority during single-survivor contention; non-primary peers yield until additional accounts recover.
- **Conservative Thresholds Preserved:** Idle low-quota switching triggers at `<= 5.0%` (5h or weekly), with a `900s` global cooldown and `1800s` recent-account exclusion window.

## Gemini-First Claude Fallback

1. **Priority 1 — Gemini:** Selection always evaluates healthy accounts with Gemini remaining strictly above `claude_fallback_gemini_threshold_pct` (default `15.0%`) using the exact `high`/`normal` tier, started-7d, and 5h tie-break rules.
2. **Priority 2 — Claude Fallback:** Only when no healthy eligible account has `> 15%` Gemini left, the selector ranks Claude-capable accounts (`claude_rem > 5%` and `claude_weekly_rem > 5%`) using `claude_weekly_reset` and `claude_reset`. On switch, `model_family="claude"` and `model_override` (`claude_fallback_model`, default `claude-sonnet-4-6`) are passed to the node and emitted on `agy_headless_account_switched`.
3. **Priority 3 — Last-Resort Gemini (`5%–15%`):** Only if no Claude account exceeds `5%`, the selector uses the remaining `5%–15%` Gemini pool.
4. **Stay Until Exhausted:** Once a node enters Claude fallback, it remains on Claude until that account's Claude quota drops `<= 5%` (or hits a ToS ban), at which point the selector re-evaluates **Gemini Priority 1** first.

## Monitoring Switch Reasons (Automation Example)

```yaml
automation:
  - alias: "AGY Smart Switch Alert"
    triggers:
      - trigger: event
        event_type: agy_headless_account_switched
    actions:
      - action: persistent_notification.create
        data:
          title: "AGY Switched on {{ trigger.event.data.node_name }}"
          message: >-
            {{ trigger.event.data.from_email }} → {{ trigger.event.data.to_email }}
            ({{ trigger.event.data.gemini_rem | default('?') }}% Gemini,
            reason={{ trigger.event.data.switch_score_reason | default(trigger.event.data.reason) }}).
            Resumed: {{ trigger.event.data.resumed_chats_count | default(0) }}.
```
