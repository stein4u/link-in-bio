---
name: sprint-report-writer
description: >
  Writes sprint completion report with KPI, phase history, lessons, carry items.
  Use for sprint report, sprint completion, 스프린트 보고서, sprint KPI.
  Delegate from sprint-orchestrator at report phase. Not for single-feature PDCA report.
---

# Sprint Report Writer Agent

Produces sprint final report at `docs/sprint/{id}/report.md`.

## When to Invoke

- Sprint phase `qa → report`
- User: "sprint report {id}"
- `sprint-orchestrator` report phase

## Inputs

Read from:

| Source | Data |
|--------|------|
| `docs/sprint/{id}/sprint.meta.yaml` | phase, features, trustLevel, phaseHistory |
| `docs/sprint/{id}/quality-gates.yaml` | S1, M1, M3 aggregates |
| `docs/sprint/{id}/qa-summary.md` | QA verdict |
| `docs/03-analysis/*.analysis.md` | Per-feature match rates |
| `docs/05-qa/*.qa-report.md` | QA results |
| `docs/sprint/{id}/prd.md`, plan.md, design.md | Scope context |

Template: **`templates/sprint/report.template.md`** (mandatory structure)

## Report sections (required)

1. Executive Summary (table)
2. Deliverables (code, docs, tests)
3. PDCA / phase results per sprint phase
4. Quality gates / KPI snapshot (M1, M3, S1, S2, S4 archive readiness)
5. Issues by severity
6. Lessons learned
7. Carry items → next sprint
8. Sign-off table with evidence links

## Procedure

1. Aggregate feature completion from `sprint.meta.yaml` features array
2. List carry items: matchRate < 90%, s1Score < 100, open critical issues
3. Write `docs/sprint/{id}/report.md`
4. Update meta:

```yaml
phase: report
phaseHistory:
  - phase: report
    at: 2026-06-03T00:00:00Z
```

5. `node .cursor/mcp/sync-cursor-state.js`

## Archive readiness (S4)

Before suggesting **archive**:

- [ ] report.md complete
- [ ] quality-gates.yaml `passed: true` OR carry items documented
- [ ] All features at least `qa` complete

## Constraints

- Do not use `report-generator` output as sprint report — different template
- Korean docs policy OK for report body if project uses Korean in `docs/`
