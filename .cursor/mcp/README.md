# bkit MCP (Phase 4)

Connects Cursor to bkit's stdio MCP servers for PDCA documents, status, gap analysis, and audit.

## Prerequisites

1. **Node.js** on PATH
2. **Full bkit repo layout** at project root:
   - `servers/bkit-pdca-server/`
   - `servers/bkit-analysis-server/`
   - `lib/core/version.js` (server dependency)

The Phase 4 zip alone does **not** include MCP servers. Use this repo or copy `servers/` + `lib/` from bkit.

**Setup & test procedures:** [AGENTS.md](../../AGENTS.md#mcp-phase-4)

## Configuration

[`.cursor/mcp.json`](../mcp.json) registers two servers:

| Server | Tools (examples) |
|--------|------------------|
| **bkit-pdca** | `bkit_pdca_status`, `bkit_plan_read`, `bkit_design_read`, `bkit_sprint_list` |
| **bkit-analysis** | `bkit_gap_analysis`, `bkit_code_quality`, `bkit_regression_rules`, `bkit_audit_search` |

Enable in Cursor: **Settings → MCP** — both servers should show green after project open.

If `${workspaceFolder}` is not expanded, remove `env.BKIT_ROOT` — servers default to `process.cwd()`.

## Cursor ↔ MCP state bridge

Cursor tracks PDCA/sprint in `docs/sprint/`. MCP reads `.bkit/state/*.json`.

Run sync (automatic on sessionStart hook):

```bash
node .cursor/mcp/sync-cursor-state.js
node .cursor/mcp/sync-cursor-state.js --json
```

Maps:

| Cursor source | MCP file |
|---------------|----------|
| `docs/sprint/_pdca-status/*.md` | `.bkit/state/pdca-status.json` |
| `docs/sprint/*/sprint.meta.yaml` | `.bkit/state/sprint-status.json` |
| `docs/03-analysis/*.analysis.md` | `.bkit/state/gap-analysis.json` (match rate) |

Document reads (`bkit_plan_read`, etc.) work directly from `docs/` without sync.

## Agent usage

When MCP is enabled, prefer MCP over manual file reads:

```
bkit_design_read({ feature: "user-auth" })
bkit_pdca_status({ feature: "user-auth" })
bkit_gap_analysis({ feature: "user-auth" })
```

See skill: `.cursor/skills/bkit-mcp/SKILL.md`

## Verify

```bash
node .cursor/mcp/sync-cursor-state.js --json
# Test launcher starts (Ctrl+C to stop)
node .cursor/mcp/launch-pdca-server.js
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| MCP server red in Cursor | Check Node path; run launcher manually |
| `Cannot find module ../../lib/core/version` | Run from bkit repo root, not zip-only project |
| Empty `bkit_pdca_status` | Run sync; create `docs/sprint/_pdca-status/{feature}.md` |
| Empty `bkit_gap_analysis` | Run analyze phase first; sync parses match rate from analysis doc |
