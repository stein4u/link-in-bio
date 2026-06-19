---
name: bkend-auth
description: >
  bkend.ai authentication — email/social login, JWT, RBAC, sessions.
  Triggers: bkend auth, login, signup, JWT, RBAC, OAuth, 인증, 로그인, 회원가입.
---

# bkend.ai Authentication

**Patterns**: [bkend-quickstart/reference.md](../bkend-quickstart/reference.md)

Use with **`bkend-expert`** subagent for auth implementation.

## Auth Methods

Email/password, Google/GitHub OAuth, Magic Link

## JWT

- Access: ~1 hour
- Refresh: 7 days
- Refresh: `POST /v1/auth/refresh`

Password: 8+ chars, upper, lower, number, special

## MCP Workflow (no dedicated auth MCP tools)

1. `search_docs` query `"auth implementation"` or `"email signup"`
2. Doc IDs: `3_howto_implement_auth`, `6_code_examples_auth`
3. Generate client code against Service API from `get_context`

## Core REST Endpoints

| Method | Endpoint |
|--------|----------|
| POST | /v1/auth/email/signup |
| POST | /v1/auth/email/signin |
| GET | /v1/auth/me |
| POST | /v1/auth/refresh |
| POST | /v1/auth/signout |
| GET/POST | /v1/auth/:provider/callback |

## RBAC Groups

| Group | Scope |
|-------|-------|
| admin | Full CRUD |
| user | Authenticated, own writes |
| self | createdBy only |
| guest | Usually read-only |

RLS: row-level policies per table (admin/user/self/guest).

## Client Integration (Dynamic / Next.js)

- Store tokens securely (httpOnly cookies or secure storage pattern)
- Attach `Authorization` + `x-project-id` + `x-environment` on API calls
- Document flows in `docs/02-design/api-spec.md`

## Docs

- MCP Auth: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/mcp/06-auth-tools.md
- Auth Overview: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/authentication/01-overview.md
