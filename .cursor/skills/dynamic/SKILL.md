---
name: dynamic
description: >
  Dynamic level — fullstack with BaaS (Supabase, Firebase, bkend). Use for
  web app, login, database, fullstack, init dynamic, 풀스택, 인증.
---

# Dynamic Level

Fullstack apps with backend-as-a-service or lightweight API. Full pipeline 1–9 (with BaaS in Phase 4).

## Actions

| Action | Description |
|--------|-------------|
| `init [name]` | Next.js + Tailwind + docs/ + BaaS config |
| `guide` | Full pipeline next-step from project state |
| `help` | Auth, DB, API integration patterns |

Natural language: "dynamic init my-saas", "풀스택 앱 시작"

## init Checklist

1. Next.js + Tailwind project structure
2. Configure BaaS (Supabase/Firebase) or project `.cursor/mcp.json` for bkend if used
3. `docs/` PDCA structure + `Level: Dynamic` in AGENTS.md
4. `src/lib/` client helpers for auth/data
5. Start `phase-1-schema`

## Pipeline Path

```
Phase 1 → 2 → 3 → 4 (BaaS/API) → 5 → 6 → 7 → 8 → 9
```

## Detection

Dynamic level when: `supabase/`, `firebase.json`, BaaS in MCP config, or user declares Dynamic.

## Delegation

- **bkend BaaS**: `bkend-expert` subagent + `bkend-*` skills (see bundle below)
- API phase: `phase-4-api` skill → `bkend-expert` when using bkend
- UI: `frontend-architect`
- Feature cycles: `pdca` + `gap-detector`
- Sprint releases: `sprint` skill

## bkend Skill Bundle (Phase 10)

When bkend is in `.cursor/mcp.json` or user requests bkend:

| Skill | Use |
|-------|-----|
| `bkend-quickstart` | MCP OAuth, first project |
| `bkend-data` | Tables, CRUD, indexes |
| `bkend-auth` | Login, JWT, RBAC |
| `bkend-storage` | File upload |
| `bkend-cookbook` | Tutorials, errors |

Spawn **`bkend-expert`** for auth/DB/storage implementation work.

## Templates

- `templates/design.template.md`
- `templates/pipeline/phase-4-api.template.md`
