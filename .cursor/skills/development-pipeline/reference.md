# Development Pipeline Reference

## PDCA Within Each Phase

```
Phase N
├── Plan    — scope for this phase
├── Design  — detailed spec (use pipeline template)
├── Do      — implement deliverables
├── Check   — design-validator or code-analyzer as appropriate
└── Act     — confirm → next phase
```

## Starter Flow

```
Phase 1 → 2 → 3 → 5 (optional) → 6 (static UI) → 7 (SEO) → 9
Skips: 4 (API), 8 (formal review)
```

## Dynamic Flow

```
Phase 1 → 2 → 3 → 4 (BaaS/API) → 5 → 6 → 7 → 8 → 9
Use dynamic skill for bkend/BaaS patterns.
```

## Enterprise Flow

```
Phase 1 → 2 → 3 → 4 (direct API) → 5 → 6 → 7 → 8 → 9
Use enterprise skill + cto-lead for infra/architecture.
Multi-feature: wrap in sprint with trust level L2–L4.
```

## Phase Deliverable Paths

| Phase | Primary outputs |
|-------|-----------------|
| 1 | `docs/01-plan/schema.md`, `docs/01-plan/terminology.md` |
| 2 | `CONVENTIONS.md`, `docs/01-plan/naming.md` |
| 3 | `mockup/`, `docs/02-design/mockup-spec.md` |
| 4 | `docs/02-design/api-spec.md`, `src/api/` |
| 5 | `components/ui/`, `docs/02-design/design-system.md` |
| 6 | `src/pages/`, `src/features/` |
| 7 | `docs/02-design/seo-spec.md`, security hardening |
| 8 | `docs/03-analysis/architecture-review.md` |
| 9 | `docs/04-report/deployment-report.md` |

## Related Skills

| Skill | Role |
|-------|------|
| `starter` | Static / beginner projects |
| `dynamic` | Fullstack + BaaS |
| `enterprise` | Monorepo, K8s, Terraform |
| `control` | Automation L0–L4, trust score |
| `pdca` | Per-feature cycle inside any phase |
| `sprint` | Multi-feature container |

## Sprint + Pipeline

When multiple cohesive features share scope/budget/timeline:

1. `sprint init` + `master-plan`
2. Each feature runs PDCA during sprint **do**
3. `sprint-orchestrator` coordinates sprint phases when trust ≥ L3
