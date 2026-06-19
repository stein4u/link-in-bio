# bkit Cursor Hooks (Phase 3–11)

Project hooks registered in [`.cursor/hooks.json`](../hooks.json).

## Trust score (Phase 11)

`lib/control-trust.js` reads/writes `docs/sprint/_control/trust-score.yaml`.

Hooks that **update** trust: `before-shell`, `pre-write`, `post-tool`, `post-shell`, `post-tool-failure`.

Hooks that **report** trust: `session-start`, `stop`.

Sync with full bkit engine: `node .cursor/scripts/sync-control-trust.js`

See `control` skill for event Δ table.

## Events (20 hook types, 28 scripts)

| Event | Script(s) | CC parity |
|-------|-----------|-----------|
| `sessionStart` | `session-start.js`, `instructions-loaded.js` | SessionStart, InstructionsLoaded |
| `sessionEnd` | `session-end.js` | SessionEnd |
| `workspaceOpen` | `workspace-open.js` | CwdChanged |
| `beforeSubmitPrompt` | `post-compact.js`, `before-prompt.js` | PostCompact, UserPromptSubmit |
| `beforeShellExecution` | `permission-request.js`, `before-shell.js` | PermissionRequest, Bash pre |
| `afterShellExecution` | `after-shell.js` | — |
| `beforeMCPExecution` | `before-mcp.js` | — |
| `afterMCPExecution` | `after-mcp.js` | — |
| `preToolUse` | `permission-request.js`, `config-change.js`, `pre-write.js` | PermissionRequest, ConfigChange |
| `postToolUse` | `post-shell.js`, `post-tool.js` | PostToolUse Bash/Write |
| `postToolUseFailure` | `post-tool-failure.js` | PostToolUseFailure |
| `afterFileEdit` | `after-file-edit.js` | FileChanged |
| `preCompact` | `pre-compact.js` | PreCompact |
| `afterAgentResponse` | `after-agent-response.js` | TaskCompleted (lite) |
| `afterAgentThought` | `after-agent-thought.js` | — |
| `subagentStart` | `subagent-start.js` | SubagentStart, TaskCreated (lite) |
| `subagentStop` | `subagent-stop.js` | SubagentStop, TaskCompleted (lite) |
| `stop` | `stop.js`, `stop-failure.js` | Stop, StopFailure |

## CC-only adapters (`cc/`)

Scripts for CC stdin format — verified via `verify-bkit-cursor.js` 9-M~9-P:

| CC event | Script |
|----------|--------|
| TaskCreated | `cc/task-created.js` |
| TaskCompleted | `cc/task-completed.js` |
| Notification | `cc/notification.js` |
| TeammateIdle | `cc/teammate-idle.js` |

See [CC-HOOK-MAP.md](./CC-HOOK-MAP.md) for full CC ↔ Cursor mapping.

## Testing

```powershell
node .cursor/scripts/verify-bkit-cursor.js
```

Full manual + UI checklist: [AGENTS.md](../../AGENTS.md#hooks-ui-check)

Phase 9 tests: **9-A ~ 9-Q**. Phase 11: **11-A ~ 11-F**. Total automated: **51** steps (with `--skip-mcp` if no MCP servers).
