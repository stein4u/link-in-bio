---
name: sprint
description: >
  Sprint lifecycle — init, start, status, master-plan, phase, iterate, qa, report,
  archive, pause, resume, measure, list, next. Use for sprint, master plan, 스프린트,
  multi-feature release. Full 16 actions — see reference.md.
---

# Sprint Skill

Sprint = meta-container above PDCA. Groups features under shared scope, budget, and timeline.

## 8-Phase Lifecycle

```
prd → plan → design → do → iterate → qa → report → archived
```

## Actions (16)

| Action | Description | Delegate |
|--------|-------------|----------|
| `init <id>` | Create sprint | — |
| `start <id>` | Auto-run by trust level | `sprint-orchestrator` (L3+) |
| `status <id>` | Show state | MCP `bkit_sprint_status` or meta yaml |
| `list` | All sprints | MCP `bkit_sprint_list` |
| `master-plan <id>` | Multi-feature roadmap | `sprint-master-planner` |
| `phase <id> --to <phase>` | Jump/advance phase | user approval per trust |
| `iterate <id>` | Match-rate fix loop | `pdca-iterator` per feature |
| `qa <id>` | Sprint QA + S1 gates | **`sprint-qa-flow`** |
| `report <id>` | Completion report | **`sprint-report-writer`** |
| `archive <id>` | Terminal archive | move to `docs/archive/` |
| `pause <id>` | Pause auto-run | update meta + `control pause` |
| `resume <id>` | Resume | clear pause, re-check gates |
| `measure <id>` | Quality gate check | gap-detector / manual M1–M3 |
| `feature <id>` | Per-feature ops | pdca skill |
| `watch <id>` | Snapshot dashboard | same as status (extended) |
| `next <id>` | Suggest next step | — |

Natural language: "sprint qa my-launch", "스프린트 보고서 작성", "sprint pause"

Full details: [reference.md](reference.md)

## Quick Start

```
sprint init my-launch --name "Q2 Launch"
sprint master-plan my-launch --features auth,billing
sprint start my-launch
sprint qa my-launch
sprint report my-launch
sprint archive my-launch
```

## State (`docs/sprint/{id}/`)

```
sprint.meta.yaml       # phase, trustLevel, features, phaseHistory, paused
master-plan.md
prd.md, plan.md, design.md
qa-summary.md          # Phase 7 — sprint QA aggregate
quality-gates.yaml     # M1/M3/S1 snapshot
report.md
features/{feature}/
```

Sync: `node .cursor/mcp/sync-cursor-state.js`

## Trust Level (default L2)

| Level | Auto-run until | Manual at |
|-------|----------------|-----------|
| L0–L1 | prd | every phase |
| L2 | design | do, qa, report, archive |
| L3 | report | archive |
| L4 | archived | initial approval only |

Set `trustLevel` in `sprint.meta.yaml` or `control level`.

## Auto-pause triggers

| Trigger | Condition |
|---------|-----------|
| QUALITY_GATE_FAIL | M3 > 0 or S1 < 100 |
| ITERATION_EXHAUSTED | iter ≥ 5 and matchRate < 90% |
| BUDGET_EXCEEDED | (document in meta if tracking) |
| PHASE_TIMEOUT | phase stuck > 4h — manual |

Record in meta: `paused: true`, `pauseReason`, `pausedAt`

## Specialist agents

| Phase | Agent |
|-------|-------|
| prd–design | sprint-master-planner |
| orchestration | sprint-orchestrator |
| iterate | pdca-iterator + gap-detector |
| qa | **sprint-qa-flow**, qa-lead, zero-script-qa |
| report | **sprint-report-writer** |
| strategy | qa-strategist |

## When NOT to Use

- Single feature → pdca skill
- Starter trivial scope
