# Auto-Resume & Smart `/compact`

When an account switch interrupts an active Antigravity session, the add-on automatically resumes the conversation in its original working directory, verifies that the process actually started, and optionally compacts oversized contexts using a single `/compact <summary>` message to save tokens on the new account.

See also: [Quota & Auto-Switch Overview](quota-and-autoswitch.md) · [Smart Switching & Node Priorities](smart-switching-and-priorities.md) · [Live Refresh & UI](live-refresh-and-ui.md).

## End-to-End Auto-Resume Flow

1. **Working Directory (`cwd`) Capture:** Before switching, `switch_resume.py` resolves each active conversation's original `cwd` from `conversation_summaries.db` (never blindly falling back to `/homeassistant` when a repository path is recorded).
2. **Post-Switch Readiness Wait:** Waits until the new OAuth credential is active and the CLI environment is ready.
3. **Optional Threshold-Gated Smart `/compact`:** See [Smart `/compact` on Resume](#smart-compact-on-resume) below.
4. **Spawn & Startup Verification (`~2.0s`):** Launches the resume command writing stdout/stderr to `<data_dir>/logs/resume-<sid>.log`, then verifies after `~2.0s` that the session did not exit immediately with an error.
5. **One Bounded Retry:** If startup verification fails, executes at most **1** bounded retry.
6. **Failure Event (`agy_headless_resume_failed`):** If the retry also fails, the coordinator emits `agy_headless_resume_failed` (deduplicated by `event_id`) and surfaces `failed_session_ids` / `failed_sessions` in `agy_headless_account_switched`.

## Smart `/compact` on Resume

Large conversations consume extra prompt tokens immediately after switching accounts. Threshold-gated smart compaction avoids wasting API calls on small sessions while keeping long sessions lean without losing critical state.

### Configuration Options

| Option | Default | Range / Values | Description |
| :--- | :--- | :--- | :--- |
| `auto_resume_compact` | `true` | `bool` | Enable threshold-gated smart `/compact` before auto-resuming switched sessions. |
| `auto_resume_compact_kb` | `150` | `50..1000` (KB) | Minimum active transcript size since the last `CHECKPOINT` required to trigger `/compact`. |

### Zero-API Size Measurement & Fallback

1. **Zero-API Active-Bytes Check:** Measures transcript bytes accumulated **since the last `CHECKPOINT`** directly on disk — zero LLM tokens spent checking whether compaction is needed.
2. **Threshold Gate:** If active bytes are below `auto_resume_compact_kb * 1024`, the session resumes directly with no compaction overhead.
3. **Single-Message `/compact <summary>`:** When over threshold, builds a structured Preserve summary from local state (active task, touched paths, pending steps, key constraints) and sends it as a single `/compact <summary>` message.
4. **Automatic Fallback:** If CLI print mode rejects `/compact`, the runner logs the fallback and immediately executes a normal plain resume so continuity is never broken.
5. **Event Visibility:** Successfully compacted sessions are listed in `compacted_session_ids` on the `agy_headless_account_switched` bus event.

## Monitoring Resume Failures (Automation Example)

```yaml
automation:
  - alias: "AGY Auto-Resume Failed Alert"
    triggers:
      - trigger: event
        event_type: agy_headless_resume_failed
    actions:
      - action: persistent_notification.create
        data:
          title: "AGY Auto-Resume Failed on {{ trigger.event.data.node_name }}"
          message: >-
            Sessions failed to resume after switch:
            {{ trigger.event.data.failed_session_ids | join(', ') }}.
            Check <data_dir>/logs/resume-<sid>.log on the node.
```
