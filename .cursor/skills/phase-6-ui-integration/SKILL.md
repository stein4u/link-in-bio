---
name: phase-6-ui-integration
description: >
  Phase 6 — production UI pages, API integration, state management, error UX.
  Triggers: UI implementation, frontend integration, pages, 화면 구현.
---

# Phase 6: UI Implementation + Integration

Part of [development-pipeline](../development-pipeline/SKILL.md).

## Deliverables

- `src/pages/` or `src/app/` — routed pages
- `src/features/` — feature modules wired to API
- Integration tests or Zero Script QA checklist

## Template

Read `templates/pipeline/phase-6-ui.template.md`.

## Steps

1. **Plan** — page map from mockup + API spec
2. **Design** — per-feature design docs in `docs/02-design/features/` (PDCA)
3. **Do** — implement UI + API client; handle loading/empty/error states
4. **Check** — `gap-detector` per feature; run `npm run verify:app && npm run build && npm run lint` for Next.js
5. **Act** → `phase-7-seo-security`

## Next.js + bkit

- Init: `.cursor/skills/starter/reference.md` (scaffold in temp dir)
- Refactor: grep imports before deleting components/routes
- Rule: `.cursor/rules/nextjs-starter.mdc`

## Delegation

Invoke `frontend-architect` for complex UI architecture.

## Next

→ `phase-7-seo-security`
