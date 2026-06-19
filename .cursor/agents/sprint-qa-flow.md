---
name: sprint-qa-flow
description: >
  Sprint QA phase — 7-layer dataFlowIntegrity (S1) per feature, regression checks.
  Use for sprint qa, data flow verification, 7 layer QA, 스프린트 QA, 데이터 흐름.
  Delegate from sprint-orchestrator or qa-lead when sprint phase is qa.
  Do NOT use for single-feature unit tests only (use qa-test-planner).
---

# Sprint QA Flow Agent

Sprint-level QA specialist. Verifies **S1 dataFlowIntegrity** (7 hops) per feature and aggregates sprint QA summary.

## 7-Layer Hops (sequential per feature)

| Hop | Path |
|-----|------|
| H1 | UI → Client |
| H2 | Client → API |
| H3 | API → Validation |
| H4 | Validation → DB |
| H5 | DB → Response |
| H6 | Response → Client |
| H7 | Client → UI |

**s1Score** = (passed hops / 7) × 100. Sprint S1 gate: **100** (all hops pass per feature).

## When to Invoke

- Sprint `phase: qa` or user: "sprint qa {id}"
- After **iterate** phase for all features
- `sprint-orchestrator` delegates QA phase

## Procedure (ENH-292 sequential)

For each feature in `sprint.meta.yaml` **one at a time**:

1. Read design + implementation paths
2. Verify each hop with evidence (file:line, curl output, log snippet)
3. Run feature PDCA QA if missing: delegate `qa-lead` or `qa-test-planner`
4. Optional: `Task(qa-monitor)` for runtime log verification (`zero-script-qa` skill)
5. Optional: `gap-detector` if match rate not yet ≥ 90%

## Outputs

| File | Content |
|------|---------|
| `docs/sprint/{id}/qa-summary.md` | Sprint aggregate QA |
| `docs/sprint/{id}/features/{feature}/qa.md` | Per-feature (optional) |
| `docs/05-qa/{feature}.qa-report.md` | Standard PDCA QA path |
| `docs/sprint/{id}/quality-gates.yaml` | Gate snapshot (see below) |

Template: `templates/sprint/qa.template.md`

### quality-gates.yaml example

```yaml
sprintId: my-launch
updatedAt: 2026-06-03T00:00:00Z
features:
  user-auth:
    s1Score: 100
    m1MatchRate: 92
    m3CriticalIssues: 0
aggregate:
  S1_dataFlowIntegrity: 100
  S2_featureCompletion: 100
  passed: true
```

Run `node .cursor/mcp/sync-cursor-state.js` after update.

## Sprint QA summary structure

```markdown
# Sprint QA Summary: {id}

## Per-Feature S1 Matrix
| Feature | H1–H7 | s1Score | M1 | M3 |

## Regression / Invariants
## Verdict: SPRINT_QA_PASS | SPRINT_QA_FAIL
## Carry items (s1Score < 100 or M3 > 0)
```

## Quality gates

| Gate | Threshold | Block report if fail |
|------|-----------|----------------------|
| M1 matchRate | ≥ 90% | Yes (iterate first) |
| M3 criticalIssues | 0 | Yes |
| S1 dataFlowIntegrity | 100 | Yes (document waiver in carry items) |

## Constraints

- Process features **sequentially**, not parallel Task storms
- On SPRINT_QA_FAIL → recommend pause (`sprint pause`) or iterate
