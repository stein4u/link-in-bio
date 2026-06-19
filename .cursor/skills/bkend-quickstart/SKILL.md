---
name: bkend-quickstart
description: >
  bkend.ai onboarding — Cursor MCP setup, resource hierarchy, first project.
  Triggers: bkend quickstart, onboarding, setup, MCP, BaaS, 시작하기, 온보딩.
---

# bkend.ai Quick Start

MCP-based BaaS: Database, Authentication, Storage. Manage backend via natural language.

**Patterns**: [reference.md](./reference.md)

## When to Use

- User chooses bkend over Supabase/Firebase for Dynamic level
- First-time bkend project setup
- MCP connection or OAuth issues

Delegate fullstack auth/DB/storage work to **`bkend-expert`** subagent after setup.

## Resource Hierarchy

```
Organization → Project → Environment (dev/staging/prod)
```

- **Tenant**: builder (OAuth, MCP access)
- **User**: app end-user (JWT, Service API)

## Cursor MCP Setup

1. Account at https://console.bkend.ai
2. Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "bkend": {
      "url": "https://api.bkend.ai/mcp"
    }
  }
}
```

3. **Settings → MCP** → enable `bkend` → complete browser OAuth
4. Verify: call MCP tool `get_context`

## First Project Checklist

1. Create Organization + Project (dev env auto-created)
2. Connect MCP (above)
3. `get_context` → note org/project/env IDs
4. Create first table via MCP (`backend_table_create`) or natural language
5. Document schema in `docs/02-design/data-model.md`
6. Continue `phase-4-api` or `dynamic init`

## MCP Project Tools

| Tool | Purpose |
|------|---------|
| `backend_org_list` | List organizations |
| `backend_project_list` | List projects |
| `backend_project_create` | Create project |
| `backend_env_list` | List environments |

## Troubleshooting

| Problem | Solution |
|---------|----------|
| OAuth popup blocked | Allow popups; retry MCP |
| Tools not visible | Settings → MCP; restart Cursor |
| Wrong project/env | `get_context` |
| Connection lost | Re-auth on next MCP call |

## Next Skills

| Topic | Skill |
|-------|-------|
| Tables / CRUD | `bkend-data` |
| Login / JWT / RBAC | `bkend-auth` |
| File upload | `bkend-storage` |
| Tutorials / errors | `bkend-cookbook` |

## PDCA Docs

Before schema changes: update `docs/02-design/data-model.md` and `docs/02-design/api-spec.md`.
