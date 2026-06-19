---
name: phase-8-review
description: >
  Phase 8 — architecture review, convention compliance, API consistency audit.
  Triggers: architecture review, quality review, phase 8, 아키텍처 리뷰. Skip Starter.
---

# Phase 8: Review

Part of [development-pipeline](../development-pipeline/SKILL.md). **Skipped at Starter level.**

## Deliverables

- `docs/03-analysis/architecture-review.md`

## Template

Read `templates/pipeline/phase-8-review.template.md`.

## Steps

1. **Plan** — review scope (API, UI, infra, conventions)
2. **Design** — review checklist from Phase 2 conventions
3. **Do** — run reviews (read-only agents)
4. **Check** — invoke `code-analyzer` + `design-validator`; document findings
5. **Act** → `phase-9-deployment`

## Delegation

| Agent | Focus |
|-------|-------|
| `code-analyzer` | Code quality, security, performance |
| `design-validator` | Spec completeness |
| `infra-architect` | Enterprise infra alignment |

## Next

→ `phase-9-deployment`
