# bkend.ai Common Patterns (Cursor)

Shared reference for all `bkend-*` skills.

## MCP Fixed Tools (Always Available)

| Tool | Purpose |
|------|---------|
| `get_context` | Session context (org/project/env, API endpoint) — **call first** |
| `search_docs` | Search bkend docs (Auth/Storage guides, code examples) |
| `get_operation_schema` | Tool input/output schema |

## Cursor MCP Setup

Add to project `.cursor/mcp.json` (merge with existing bkit servers):

```json
{
  "mcpServers": {
    "bkend": {
      "url": "https://api.bkend.ai/mcp"
    }
  }
}
```

Enable in **Settings → MCP**, complete OAuth in browser. No API key required (OAuth 2.1 + PKCE).

## MCP Resources (Read-Only, 60s cache)

| URI | Description |
|-----|-------------|
| `bkend://orgs` | Organization list |
| `bkend://orgs/{orgId}/projects` | Projects |
| `bkend://orgs/{orgId}/projects/{pId}/environments` | Environments |
| `bkend://orgs/{orgId}/projects/{pId}/environments/{eId}/tables` | Tables + schema |

Prefer Resources over Tools for read-only listing.

## REST Service API

Base URL from `get_context` — do **not** hardcode. Typical: `https://api-client.bkend.ai/v1`

### Required Headers

```
x-project-id: {projectId}
x-environment: dev|staging|prod
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**ID field**: always `id` (NOT `_id`).

## Resource Hierarchy

```
Organization → Project → Environment (dev/staging/prod)
```

## Pagination

`?page=1&limit=20` (max 100), sort `?sort=field:asc`

## Error Status

| Status | Meaning |
|--------|---------|
| 401 | Token expired → POST /v1/auth/refresh |
| 403 | RBAC / permissions |
| 404 | Wrong env or ID |
| 409 | Unique constraint |
| 429 | Rate limit (check Retry-After) |

## Docs (Live)

- TOC: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/SUMMARY.md
- MCP Overview: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/mcp/01-overview.md
