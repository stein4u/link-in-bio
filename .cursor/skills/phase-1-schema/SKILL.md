---
name: phase-1-schema
description: >
  Phase 1 — define schema, entities, terminology, data relationships.
  Triggers: schema, data model, entity, terminology, glossary, 스키마, 용어.
---

# Phase 1: Schema / Terminology

Part of [development-pipeline](../development-pipeline/SKILL.md).

## Deliverables

- `docs/01-plan/schema.md` — entities, fields, relationships
- `docs/01-plan/terminology.md` — business + technical glossary

## Template

Read `templates/pipeline/phase-1-schema.template.md` before writing.

## Steps

1. **Plan** — list domain entities and user-facing terms
2. **Design** — ER diagram or schema tables + glossary with Business ↔ Global mapping
3. **Do** — write deliverable files
4. **Check** — `design-validator` or user review for completeness
5. **Act** — proceed to `phase-2-convention`

## Level Notes

| Level | Depth |
|-------|-------|
| Starter | Simple entity list + key terms |
| Dynamic | Normalized schema + API-ready types |
| Enterprise | Multi-service bounded contexts |

## Next

→ `phase-2-convention`
