---
name: enterprise
description: >
  Enterprise level — monorepo, microservices, K8s, Terraform, AI Native.
  Use for microservices, k8s, terraform, monorepo, init enterprise, MSA.
---

# Enterprise Level

Large-scale systems: Turborepo, multi-service, infra-as-code. Combine with `sprint` for multi-feature releases.

## Actions

| Action | Description |
|--------|-------------|
| `init [name]` | Monorepo skeleton + infra/ + docs/ |
| `guide` | Enterprise pipeline + sprint orchestration |
| `help` | MSA, K8s, Terraform patterns |

Natural language: "enterprise init my-platform", "마이크로서비스 프로젝트 시작"

## init Checklist

1. Turborepo or pnpm workspace: `apps/`, `packages/`, `services/`
2. `infra/terraform/`, `infra/k8s/` base templates
3. CI workflow stub (`.github/workflows/`)
4. `docs/` 5-category structure + `Level: Enterprise`
5. `phase-1-schema` with bounded contexts

## Pipeline Path

Full phases 1–9. Phase 4 = direct API/service implementation (not BaaS-only).

## Sprint Integration

Multi-feature initiatives:

```
sprint init + master-plan → sprint-orchestrator (trust L3+)
```

Trust levels: see `control` skill (default L2).

## Delegation

| Agent | Role |
|-------|------|
| `cto-lead` | Team orchestration |
| `infra-architect` | Terraform, K8s, CI/CD |
| `frontend-architect` | App architecture |
| `code-analyzer` | Phase 8 review |
| `sprint-orchestrator` | Sprint lifecycle |

## Templates

- `templates/design-enterprise.template.md`
- `templates/sprint/` for master-plan
