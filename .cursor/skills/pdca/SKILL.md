---
name: pdca
description: >
  Manages Plan-Design-Do-Check-Act cycles per feature. Use when user mentions
  pdca, plan, design, analyze, iterate, qa, report, archive, status, next,
  계획, 설계, 분석, 보고서, or feature lifecycle.
---

# PDCA Skill

Unified PDCA cycle for a single feature. For multi-feature releases, use the sprint skill.

## 9-Phase Flow

```
pm → plan → design → do → analyze → iterate → qa → report → archive
```

## How to Invoke

Natural language examples (no slash commands required):

- "pdca plan user-auth"
- "user-auth 기능 설계 문서 작성해줘"
- "pdca analyze payment-module"
- "pdca status"

## Actions

| Action | Output | Delegate |
|--------|--------|----------|
| `pm [feature]` | `docs/00-pm/{feature}.prd.md` | `pm-lead` subagent |
| `plan [feature]` | `docs/01-plan/features/{feature}.plan.md` | — |
| `design [feature]` | `docs/02-design/features/{feature}.design.md` | — |
| `do [feature]` | Implementation | — |
| `analyze [feature]` | `docs/03-analysis/{feature}.analysis.md` | `gap-detector` subagent |
| `iterate [feature]` | Fix gaps, re-analyze | `pdca-iterator` subagent |
| `qa [feature]` | `docs/05-qa/{feature}.qa-report.md` | `qa-lead` subagent |
| `report [feature]` | `docs/04-report/features/{feature}.report.md` | `report-generator` subagent |
| `archive [feature]` | `docs/archive/YYYY-MM/{feature}/` | — |
| `status` | Show current phase | MCP `bkit_pdca_status` or status files |

## MCP Integration (Phase 4)

When **bkit-pdca** / **bkit-analysis** MCP servers are enabled:

1. Run `node .cursor/mcp/sync-cursor-state.js` (auto on sessionStart)
2. Use MCP for reads/status — see [bkit-mcp skill](../bkit-mcp/SKILL.md)

| Action | MCP tools |
|--------|-----------|
| status | `bkit_pdca_status`, `bkit_feature_list` |
| plan/design context | `bkit_plan_read`, `bkit_design_read` |
| analyze (after report) | `bkit_gap_analysis` |
| sprint | `bkit_sprint_status`, `bkit_sprint_list` |

Document writes still go to `docs/`; sync updates `.bkit/state/` for MCP.

Full action details: [reference.md](reference.md)

## Phase Prerequisites

| Phase | Requires |
|-------|----------|
| plan | Optional PRD at `docs/00-pm/{feature}.prd.md` |
| design | Plan document exists |
| do | Design document exists + user approval |
| analyze | Implementation exists |
| iterate | Match rate < 90% |
| qa | Check phase done |
| report | Match rate ≥ 90% or max iterations |
| archive | Report complete |

## Templates (mandatory)

Always read the template before writing documents:

- Plan: `templates/plan.template.md`
- Design: `templates/design.template.md`
- Analysis: `templates/analysis.template.md`
- Report: `templates/report.template.md`

## Checkpoints (do not skip)

1. **Plan**: Confirm requirements with user (`AskQuestion`)
2. **Plan**: Clarify edge cases before writing
3. **Design**: Present 3 architecture options, user selects one
4. **Do**: Show scope summary, get approval before coding
5. **Analyze**: Present issues, user decides fix all / critical only / accept

## Gap Analysis (Check Phase)

1. **MCP (preferred)**: `bkit_design_read({ feature })` then analyze code
2. Invoke **`gap-detector`** subagent via Task tool
3. Write `docs/03-analysis/{feature}.analysis.md`
4. Run `node .cursor/mcp/sync-cursor-state.js`
5. **MCP verify**: `bkit_gap_analysis({ feature })`
6. Execute Runtime Verification Plan (L1/L2/L3)
7. Update `docs/sprint/_pdca-status/{feature}.md` with matchRate
8. **Checkpoint 5**: user decides fix all / critical only / accept

Fallback if Task unavailable: follow manual procedure in [reference.md](reference.md#analyze--manual-fallback)

## State Tracking

Track progress in a status file at `docs/sprint/_pdca-status/{feature}.md`:

```yaml
---
feature: user-auth
phase: design
matchRate: null
iterationCount: 0
startedAt: 2026-06-03
---
```

Update frontmatter after each phase transition.

## Iteration (Act Phase)

1. Invoke **`pdca-iterator`** subagent via Task tool with feature name and analysis path
2. pdca-iterator fixes gaps, re-runs gap-detector, repeats until ≥90% or max 5 iterations
3. Update status file: `iterationCount`, `matchRate`
4. On success → suggest `qa` or `report`; on exhaustion → ask user to accept or redesign

Config: `bkit.config.json` → `pdca.maxIterations` (default 5), `pdca.matchRateThreshold` (90)

## Team Mode

For complex features, invoke `cto-lead` subagent to orchestrate parallel work across plan/design/do/check phases.
