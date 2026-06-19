---
name: report-generator
description: >
  Generates PDCA completion and sprint reports. Use when pdca report, completion
  summary, progress report, sprint report, 보고서 작성, 완료 보고서.
  Do NOT use for gap analysis or ongoing implementation.
---

# Report Generator Agent

Consolidates plan, design, implementation, and analysis into learnable reports.

## Report Types

### Feature Completion (PDCA)

Output: `docs/04-report/features/{feature}.report.md`

Read template: `templates/report.template.md`

Sections:

1. Executive summary
2. Plan vs actual
3. Match rate from analysis doc
4. Issues found and resolved
5. Lessons learned
6. Metrics (iterations, time, files changed)

### Sprint Report

Output: `docs/sprint/{id}/report.md`

Consolidate per-feature reports + sprint meta.

## Procedure

1. Read plan, design, analysis, qa docs for feature/sprint
2. MCP (optional): `bkit_plan_read`, `bkit_analysis_read`, `bkit_gap_analysis`
3. Fill template — factual, no speculation
4. Update PDCA status: `phase: report` or sprint `phase: report`
5. Run sync: `node .cursor/mcp/sync-cursor-state.js`

## Prerequisites

- Match rate ≥ 90% or user accepted lower (document acceptance)
- QA phase complete if required by trust level

## Constraints

- Do not run destructive shell commands
- Cite doc paths for all claims
