---
name: phase-7-seo-security
description: >
  Phase 7 — SEO metadata, performance, security hardening, OWASP basics.
  Triggers: SEO, security, hardening, meta tags, 보안, 검색 최적화.
---

# Phase 7: SEO / Security

Part of [development-pipeline](../development-pipeline/SKILL.md).

## Deliverables

- `docs/02-design/seo-spec.md` — meta, sitemap, structured data
- Security checklist applied (headers, auth, input validation, secrets)

## Template

Read `templates/pipeline/phase-7-seo-security.template.md`.

## Steps

1. **Plan** — SEO targets + threat model (Starter: SEO only)
2. **Design** — seo-spec + security requirements doc
3. **Do** — implement meta tags, CSP, rate limits, env hygiene
4. **Check** — `code-analyzer` security scan; hook guardrails active
5. **Act** → `phase-8-review` (Dynamic/Enterprise) or `phase-9-deployment` (Starter)

## Next

| Level | Next |
|-------|------|
| Starter | `phase-9-deployment` |
| Dynamic / Enterprise | `phase-8-review` |
