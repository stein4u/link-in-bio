---
name: bkend-cookbook
description: >
  bkend.ai tutorials (todo→SaaS) and troubleshooting FAQ.
  Triggers: bkend tutorial, cookbook, troubleshooting, 튜토리얼, 에러 해결.
---

# bkend.ai Cookbook & Troubleshooting

**Patterns**: [bkend-quickstart/reference.md](../bkend-quickstart/reference.md)

Use with **`bkend-expert`** for guided implementations.

## Project Ladder

| Project | Level | Features |
|---------|-------|----------|
| Todo / Note | Beginner | Basic CRUD |
| Blog / Chat | Intermediate | Files, categories |
| E-commerce / Booking | Intermediate | Orders, calendar |
| Social / Dashboard | Advanced | Roles, analytics |
| SaaS Starter | Advanced | Subscriptions, onboarding |

Full guides (Blog, Recipe, Shopping, Social): quick-start + 7 chapters each in bkend docs.

## Implementation Pattern

```
1. Auth (email + social)
2. Core CRUD tables
3. File upload (images)
4. Search / relations
5. Optimize indexes
```

## Error Quick Reference

| Error | Fix |
|-------|-----|
| 401 | POST /v1/auth/refresh |
| 403 | Check RBAC on table |
| 404 | Verify x-environment header |
| 409 | Unique field duplicate |
| 429 | Rate limit — wait Retry-After |
| CORS | Register domain in console |
| MCP failed | Re-auth OAuth |
| Slow queries | backend_index_manage |

## FAQ

| Question | Answer |
|----------|--------|
| Table not visible | Check environment (dev/staging/prod) |
| Social login fails | Provider settings in console |
| Upload fails | Size limits; Content-Type on PUT |

## Docs

- Troubleshooting: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/troubleshooting/01-common-errors.md
- Cookbooks TOC: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/SUMMARY.md
