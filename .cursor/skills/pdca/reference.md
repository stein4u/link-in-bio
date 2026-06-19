# PDCA Reference

## plan — Detailed Steps

1. Read `templates/plan.template.md`
2. If `docs/00-pm/{feature}.prd.md` exists, use as context
3. Check if plan already exists at `docs/01-plan/features/{feature}.plan.md`
4. **Checkpoint 1**: Confirm requirements understanding with user
5. **Checkpoint 2**: Ask clarifying questions on edge cases
6. Write plan with Executive Summary (Problem / Solution / UX / Core Value)
7. Add **Context Anchor** table (WHY / WHO / RISK / SUCCESS / SCOPE) after Executive Summary
8. Update status file: phase = plan
9. Output Executive Summary in response

## design — Detailed Steps

1. Read `templates/design.template.md`
2. Verify plan exists; read plan fully
3. Copy Context Anchor from plan to design header
4. Generate 3 options: Minimal / Clean Architecture / Pragmatic
5. Present comparison table
6. **Checkpoint 3**: User selects architecture via `AskQuestion`
7. Write design using selected option + template structure
8. Update status file: phase = design

## do — Detailed Steps

1. Read design document **fully** (not summary)
2. Load PRD + Plan for strategic context
3. Display Decision Record Chain (PRD → Plan → Design key decisions)
4. Show implementation scope (files to create/modify, estimated lines)
5. **Checkpoint 4**: Get user approval before coding
6. Implement following design order; add `// Design Ref: §N` comments on key decisions
7. Update status file: phase = do

Optional scope filter: `do [feature] --scope module-1` implements only matching modules from design Session Guide.

## analyze — gap-detector Workflow

1. Task(**gap-detector**): "Analyze {feature}. Design: docs/02-design/features/{feature}.design.md. Implementation: scan src/"
2. Receive report with Overall Match Rate and gap list
3. Write to `docs/03-analysis/{feature}.analysis.md`
4. Run Runtime Verification Plan (L1/L2/L3) from report
5. Update PDCA status file

### analyze — Manual Fallback

Use when Task subagent is unavailable:

1. Read PRD, Plan, Design fully
2. Compare on Structural / Functional / Contract axes
3. Calculate match rate; list gaps by severity
4. Write analysis doc using template

## analyze — Match Rate Formula

**Static only** (no running server):

```
Overall = (Structural × 0.2) + (Functional × 0.4) + (Contract × 0.4)
```

**With runtime tests**:

```
Overall = (Structural × 0.15) + (Functional × 0.25) + (Contract × 0.25) + (Runtime × 0.35)
```

Report each axis separately. Critical gaps block report phase regardless of overall rate.

## iterate — pdca-iterator Workflow

1. Task(**pdca-iterator**): "Iterate {feature} from docs/03-analysis/{feature}.analysis.md. Target 90%, max 5 cycles."
2. Iterator fixes code, Task(gap-detector) between cycles
3. Update status file after each cycle
4. Stop at ≥ 90% or max iterations

### iterate — Manual Fallback

1. Read gap list from analysis document
2. Fix Critical first, then Important
3. Re-run analyze (gap-detector or manual)
4. Increment iteration count; stop at ≥ 90% or 5 iterations

## qa — QA Phase

Delegate to `qa-lead` subagent. Output: `docs/05-qa/{feature}.qa-report.md`

Verdicts: QA_PASS → report | QA_FAIL → iterate | QA_SKIP → report (note skip reason)

## report — Completion Report

1. Read `templates/report.template.md`
2. Load all upstream docs (PRD, Plan, Design, Analysis)
3. Include Decision Record Summary and Success Criteria final status
4. Write `docs/04-report/features/{feature}.report.md`
5. Update status file: phase = completed
6. Output Executive Summary in response

## archive

1. Verify report complete
2. Create `docs/archive/YYYY-MM/{feature}/`
3. Move plan, design, analysis, report documents
4. Update archive index at `docs/archive/YYYY-MM/_INDEX.md`
5. Update status file: phase = archived

## status / next

**status**: Sync state, then `bkit_pdca_status` (MCP) or read `docs/sprint/_pdca-status/`.

**next**: Based on current phase from status, suggest next action.

## Document Path Fallbacks

From `bkit.config.json`:

- Plan: `docs/01-plan/features/{feature}.plan.md` → `docs/01-plan/{feature}.plan.md`
- Design: `docs/02-design/features/{feature}.design.md` → `docs/02-design/{feature}.design.md`
- Analysis: `docs/03-analysis/{feature}.analysis.md`
- Report: `docs/04-report/features/{feature}.report.md`
