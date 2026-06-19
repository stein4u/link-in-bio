---
name: starter
description: >
  Starter level — static web, HTML/CSS/JS or Next.js for beginners. Use for
  portfolio, landing page, beginner project, init starter, 정적 웹, 초보자.
  Next.js in bkit workspace: see reference.md and nextjs-starter rule.
---

# Starter Level

Beginner-friendly static web development. Pairs with [development-pipeline](../development-pipeline/SKILL.md) phases 1→2→3→(5)→6→7→9.

## Actions

| Action | Description |
|--------|-------------|
| `init [name]` | Create project structure + docs/ + AGENTS.md level note |
| `guide` | Suggest next pipeline phase from current files |
| `help` | Explain HTML/CSS/JS basics |
| `verify` | Run `npm run verify:app` + build/lint (Next.js) |

Natural language: "starter init my-portfolio", "초보자용 웹사이트 시작"

## init Checklist

1. Choose stack: pure HTML/CSS/JS **or** Next.js + Tailwind
2. Create `src/` or root HTML structure
3. Create `docs/` PDCA folders (sessionStart hook also creates these)
4. Add level note to AGENTS.md: `Level: Starter`
5. Run `phase-1-schema` → glossary + simple schema

### Next.js inside existing bkit repo

If `.cursor/` or `AGENTS.md` already exists at root:

1. Scaffold in **`next-scaffold/`** (not `.`) — see [reference.md](./reference.md)
2. Merge `src/`, `public/`, config files; **never overwrite** `.cursor/`, `docs/`
3. Add `globalIgnores([".cursor/**", "templates/**"])` to `eslint.config.mjs`
4. Add scripts: `clean:next`, `verify:app` (see root `package.json` example)
5. Run `npm run verify:app && npm run build && npm run lint`

Cursor rule: `.cursor/rules/nextjs-starter.mdc` (auto-applies when editing Next.js files).

## Pipeline Path

```
Phase 1 → 2 → 3 → 5 (optional) → 6 (static) → 7 (SEO) → 9
```

Skips Phase 4 (API) and Phase 8 (formal review).

## Tech Options

| Option | Stack |
|--------|-------|
| A | HTML5, CSS3, vanilla JS |
| B | Next.js 14+, Tailwind CSS |

## Refactor Safety (Option B)

After layout or content changes:

1. `rg` all imports before deleting components or content exports
2. Update every `src/app/**/page.tsx` or remove the route
3. `npm run verify:app` → `npm run build` → `npm run lint`
4. Cache errors → stop dev, `npm run clean:next`, restart

Full error catalog: [reference.md](./reference.md)

## Delegation

- Pipeline guidance: `pipeline-guide` subagent
- Design validation: `design-validator`
- Feature PDCA: `pdca` skill
- UI structure: `frontend-architect`

## Templates

- `templates/design-starter.template.md` (if present; run `install-templates.js`)
- Pipeline: `templates/pipeline/phase-*.template.md`
