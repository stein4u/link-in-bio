---
name: development-pipeline
description: >
  9-phase development pipeline from schema to deployment. Use when user asks
  where to start, development order, pipeline, phase, new project setup,
  개발 파이프라인, 뭐부터, 순서, or has little dev experience.
---

# Development Pipeline

Optional guidance for greenfield projects. Each pipeline phase runs its **own mini-PDCA** (plan → design → do → check → act). Orthogonal to feature PDCA (`pdca` skill) and sprint containers (`sprint` skill).

## When to Use

- New project, unclear starting point
- User asks "what order?", "where do I start?"
- Invoking a specific `phase-N-*` skill

**Skip** when: bug fixes, maintenance, experienced dev wants free-form work.

## 9 Phases

| Phase | Skill | Key deliverables |
|-------|-------|------------------|
| 1 | `phase-1-schema` | `docs/01-plan/schema.md`, terminology |
| 2 | `phase-2-convention` | `CONVENTIONS.md`, naming rules |
| 3 | `phase-3-mockup` | `mockup/`, mockup spec |
| 4 | `phase-4-api` | API spec, backend routes |
| 5 | `phase-5-design-system` | UI components, design system doc |
| 6 | `phase-6-ui-integration` | pages, API integration |
| 7 | `phase-7-seo-security` | SEO + security specs |
| 8 | `phase-8-review` | architecture review |
| 9 | `phase-9-deployment` | deployment report |

## Level Flows

| Level | Path |
|-------|------|
| **Starter** | 1 → 2 → 3 → 5 (opt) → 6 (static) → 7 → 9 |
| **Dynamic** | 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 |
| **Enterprise** | Full 1–9 |

Detect level via `bkit-core` rule (file structure) or user statement. See [reference.md](reference.md).

## Delegation

| Need | Subagent / skill |
|------|------------------|
| Step-by-step pipeline guide | `pipeline-guide` (read-only) |
| Multi-feature release | `sprint` skill + `sprint-master-planner` |
| Design doc validation | `design-validator` |
| Code quality (phase 8) | `code-analyzer` |
| Level-specific init | `starter`, `dynamic`, or `enterprise` skill |

## Templates

Pipeline templates: `templates/pipeline/phase-{N}-*.template.md`

Install templates if missing: `node .cursor/scripts/install-templates.js`

Full level tables and phase details: [reference.md](reference.md)
