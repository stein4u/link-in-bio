---
name: bkit-mcp
description: >
  Uses bkit MCP tools (bkit-pdca, bkit-analysis) for PDCA status, document reads,
  gap analysis, sprint state, and audit search. Use when MCP servers are enabled
  and user asks for pdca status, read plan/design, gap analysis, sprint list,
  quality metrics, or audit logs.
---

# bkit MCP Skill

Use MCP tools when **bkit-pdca** and **bkit-analysis** servers are connected in Cursor.

Run `node .cursor/mcp/sync-cursor-state.js` before status queries if using Cursor docs-based state (also runs on sessionStart).

## bkit-pdca server

| Tool | Use when |
|------|----------|
| `bkit_pdca_status` | Current phase, active features |
| `bkit_feature_list` | List features by phase/status |
| `bkit_feature_detail` | Single feature metadata |
| `bkit_plan_read` | Read plan doc |
| `bkit_design_read` | Read design doc |
| `bkit_analysis_read` | Read analysis doc |
| `bkit_report_read` | Read report doc |
| `bkit_sprint_status` | Sprint phase/status |
| `bkit_sprint_list` | All sprints |
| `bkit_metrics_get` | Quality metrics M1–M10 |

## bkit-analysis server

| Tool | Use when |
|------|----------|
| `bkit_gap_analysis` | Latest match rate and gap list |
| `bkit_code_quality` | Code quality scan results |
| `bkit_regression_rules` | List/add regression rules |
| `bkit_checkpoint_list` | PDCA checkpoints |
| `bkit_audit_search` | Search audit log entries |

## Workflow integration

### pdca analyze

1. `bkit_design_read({ feature })`
2. Task(**gap-detector**) with design + code context
3. Write `docs/03-analysis/{feature}.analysis.md`
4. `node .cursor/mcp/sync-cursor-state.js`
5. `bkit_gap_analysis({ feature })` to confirm stored metrics

### pdca status

1. Sync state
2. `bkit_pdca_status({ feature })` or without feature for summary

### sprint status

1. Sync state
2. `bkit_sprint_status({ sprintId })` or `bkit_sprint_list()`

## Fallback

If MCP unavailable, read files directly from `docs/` paths in AGENTS.md.
