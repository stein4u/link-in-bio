---
name: phase-4-api
description: >
  Phase 4 — API design and implementation, auth, validation, Zero Script QA patterns.
  Triggers: API design, REST, endpoints, backend, API 구현. Skip for Starter level.
---

# Phase 4: API Design / Implementation

Part of [development-pipeline](../development-pipeline/SKILL.md). **Skipped at Starter level.**

## Deliverables

- `docs/02-design/api-spec.md` or `docs/02-design/api/{feature}.md`
- `src/api/` or service routes implementing spec

## Template

Read `templates/pipeline/phase-4-api.template.md`.

## Steps

1. **Plan** — endpoints from schema + mockup flows
2. **Design** — OpenAPI-style spec: routes, auth, errors, validation
3. **Do** — implement API; Dynamic may use BaaS (`dynamic` skill)
4. **Check** — `gap-detector` on API vs spec; L1 curl tests
5. **Act** → `phase-5-design-system`

## Delegation

| Level | Pattern |
|-------|---------|
| Dynamic + bkend | **`bkend-expert`** + `bkend-data` / `bkend-auth` / `bkend-storage` skills |
| Dynamic + Supabase/Firebase | BaaS client in `src/lib/` per provider docs |
| Enterprise | `infra-architect` for service boundaries |

## Next

→ `phase-5-design-system`
