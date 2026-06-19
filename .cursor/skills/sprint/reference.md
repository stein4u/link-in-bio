# Sprint Reference

## Phase Actions

| Phase | Work | Output | Agent |
|-------|------|--------|-------|
| prd | Sprint scope PRD | `prd.md` | sprint-master-planner, pm-lead |
| plan | Feature breakdown | `plan.md` | sprint-master-planner |
| design | Sprint architecture | `design.md` | sprint-master-planner, cto-lead |
| do | PDCA per feature | code + feature docs | pdca skill |
| iterate | Gap fix (max 5) | updated code/analysis | pdca-iterator |
| qa | S1 7-layer + L1–L5 | `qa-summary.md`, `quality-gates.yaml` | **sprint-qa-flow** |
| report | KPI + lessons + carry | `report.md` | **sprint-report-writer** |
| archived | Archive sprint | `docs/archive/YYYY-MM/sprint-{id}/` | — |

## iterate

For each feature with matchRate < 90%:

1. Invoke `pdca-iterator` with analysis path
2. Re-run `gap-detector`
3. Update `sprint.meta.yaml` feature entry: `matchRate`, `iterationCount`
4. Stop at 5 iterations → pause with `ITERATION_EXHAUSTED`

## qa

1. Invoke **`sprint-qa-flow`** (sequential per feature)
2. For each feature: qa-lead L1–L5 + optional `zero-script-qa` / qa-monitor
3. Write `docs/sprint/{id}/qa-summary.md` using `templates/sprint/qa.template.md`
4. Write `docs/sprint/{id}/quality-gates.yaml`
5. Advance meta `phase: qa` → user approval → `report`

## report

1. Invoke **`sprint-report-writer`**
2. Template: `templates/sprint/report.template.md`
3. Include carry items for incomplete features
4. Update `phase: report`

## archive

1. Verify S4: report complete, gates passed or carry documented
2. Move `docs/sprint/{id}/` → `docs/archive/YYYY-MM/sprint-{id}/`
3. Update meta `phase: archived`
4. sync MCP state

## pause / resume

**pause** — set in `sprint.meta.yaml`:

```yaml
paused: true
pauseReason: QUALITY_GATE_FAIL
pausedAt: 2026-06-03T12:00:00Z
```

Also run `control pause` for global automation.

**resume** — clear pause if triggers resolved; re-run `measure` or gap analysis.

## measure

Manual quality gate check without full phase advance:

| Gate | Check |
|------|-------|
| M1 | Latest analysis match rate ≥ 90% |
| M3 | gap-detector critical count = 0 |
| S1 | quality-gates.yaml s1Score = 100 |

Invoke `gap-detector` per feature or read `quality-gates.yaml`.

## phase --to

Explicit phase jump (requires trust approval):

```yaml
phase: do
phaseHistory:
  - { phase: design, at: "...", by: user }
  - { phase: do, at: "...", by: user }
```

L2: user must approve do, qa, report, archive transitions.

## feature sub-action

| Sub | Action |
|-----|--------|
| list | Show features + per-feature phase from meta |
| add | Append to features array (user confirm) |
| remove | Remove from array (not started only) |
| status | Single feature PDCA status |

Per-feature work → **pdca** skill paths.

## fork

Copy `docs/sprint/{id}/` to `docs/sprint/{new-id}/`, reset `phase: prd`, new timestamps.

## watch

Extended **status**: phase, features table, gates, paused, last sync time, next recommended action.

## master-plan

See SKILL.md. Template: `templates/sprint/master-plan.template.md`

## sprint.meta.yaml (extended)

```yaml
id: my-launch
name: "Q2 Launch"
phase: qa
trustLevel: L2
paused: false
features:
  - id: user-auth
    phase: qa
    matchRate: 92
    iterationCount: 1
    s1Score: 100
phaseHistory:
  - phase: prd
    at: 2026-06-03T00:00:00Z
  - phase: plan
    at: 2026-06-03T01:00:00Z
```

## Quality gates file

`docs/sprint/{id}/quality-gates.yaml` — written by sprint-qa-flow. See agent doc.

## Templates (sprint/)

| Template | Use |
|----------|-----|
| master-plan.template.md | master-plan |
| prd.template.md | prd |
| plan.template.md | plan |
| design.template.md | design |
| qa.template.md | qa-summary |
| report.template.md | report |
| iterate.template.md | iterate notes |

Install: `node .cursor/scripts/install-templates.js`

## CC sprint-handler note

Full bkit repo includes `scripts/sprint-handler.js` for CLI dispatch. **Cursor workflow** uses this skill + subagents + docs state — no handler required.

## Relationship to PDCA

```
Sprint
├── Feature A → pdca (pm…report)
├── Feature B → pdca
└── Sprint phases: qa (sprint-qa-flow) → report (sprint-report-writer)
```
