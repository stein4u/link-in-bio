---
name: phase-9-deployment
description: >
  Phase 9 — production deployment, CI/CD, smoke tests, deployment report.
  Triggers: deploy, production, release, hosting, 배포, 릴리스.
---

# Phase 9: Deployment

Part of [development-pipeline](../development-pipeline/SKILL.md). Final pipeline phase.

## Deliverables

- `docs/04-report/deployment-report.md`
- Deployed environment (Vercel, static host, K8s, etc.)

## Template

Read `templates/pipeline/phase-9-deployment.template.md`.

## Steps

1. **Plan** — target environment + rollback plan (`control` skill L0–L1 for first deploy)
2. **Design** — deployment checklist, env vars, migrations
3. **Do** — CI/CD run, deploy, smoke tests
4. **Check** — post-deploy verification; `qa-monitor` for logs if applicable
5. **Act** — archive docs; suggest sprint report if multi-feature

## Level Targets

| Level | Typical target |
|-------|----------------|
| Starter | Static hosting (GitHub Pages, Netlify) |
| Dynamic | Vercel / managed platform |
| Enterprise | K8s + Terraform via `infra-architect` |

## Next

Pipeline complete. Use `pdca report` or `report-generator` for feature summaries.
