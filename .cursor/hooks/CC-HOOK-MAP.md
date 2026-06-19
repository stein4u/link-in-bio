# CC ↔ Cursor Hook Map (Phase 9)

Mapping between Claude Code bkit hooks and Cursor project hooks.

## Registered in `.cursor/hooks.json`

| CC event | Cursor event | Script |
|----------|--------------|--------|
| SessionStart | sessionStart | session-start.js |
| InstructionsLoaded | sessionStart (2nd) | instructions-loaded.js |
| SessionEnd | sessionEnd | session-end.js |
| CwdChanged | workspaceOpen | workspace-open.js |
| UserPromptSubmit | beforeSubmitPrompt | before-prompt.js |
| PostCompact | beforeSubmitPrompt (1st) | post-compact.js |
| PreCompact | preCompact | pre-compact.js |
| PermissionRequest | beforeShellExecution + preToolUse | permission-request.js |
| PreToolUse Write/Edit | preToolUse | pre-write.js |
| ConfigChange | preToolUse | config-change.js |
| PostToolUse Write | postToolUse | post-tool.js |
| PostToolUse Bash | postToolUse (Shell) | post-shell.js |
| PostToolUseFailure | postToolUseFailure | post-tool-failure.js |
| FileChanged | afterFileEdit | after-file-edit.js |
| SubagentStart | subagentStart | subagent-start.js |
| SubagentStop | subagentStop | subagent-stop.js |
| Stop | stop | stop.js |
| StopFailure | stop (2nd) | stop-failure.js |
| TaskCreated | subagentStart + cc/task-created.js | lite + adapter |
| TaskCompleted | subagentStop + afterAgentResponse + cc/task-completed.js | lite + adapter |
| Notification | cc/notification.js | adapter only |
| TeammateIdle | cc/teammate-idle.js | adapter only |

## Not ported (CC-only or N/A)

| CC event | Reason |
|----------|--------|
| PostToolUse Skill | Cursor has no Skill tool matcher |
| lint-skill-md.js | CC skills/** path only |

## Cursor vs CC behavior notes

- **PreCompact**: Cursor hook is observational only (cannot block). bkit saves snapshot + `user_message` warning; CC can block manual compact during do/check/act.
- **PostCompact**: No native Cursor event; validated on next `beforeSubmitPrompt` via `compact-pending.json` flag.
- **TaskCreated/Completed**: Full CC automation (`lib/pdca/automation`) not wired; lite naming hints + cc adapters.
