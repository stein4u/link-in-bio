# Templates Base — Bundle + One-Shot Install

Base zip includes **42 template files** under `.cursor/bundles/templates/` — no external bkit repo required for document workflows.

---

## Quick Start (zip-only project)

```powershell
# Unzip bkit-cursor-phase12.zip at project root, then:
node .cursor/scripts/install-bkit-cursor.js

# With hook verification (skip MCP if servers/ missing):
node .cursor/scripts/install-bkit-cursor.js --verify --skip-mcp
```

**Steps performed:**

1. Install templates from bundle → `templates/`
2. Create `docs/` PDCA + sprint dirs
3. Initialize control trust YAML
4. `sync-cursor-state.js` + `sync-control-trust.js`
5. Verify `templates/plan.template.md` exists

---

## install-templates.js (improved)

```powershell
node .cursor/scripts/install-templates.js              # bundle first
node .cursor/scripts/install-templates.js --minimal  # PDCA + sprint core only
node .cursor/scripts/install-templates.js --force    # overwrite existing
node .cursor/scripts/install-templates.js --list     # show bundle inventory
node .cursor/scripts/install-templates.js --source E:\path\to\bkit-repo
```

**Source priority:** `--source` → bundle → `BKIT_SOURCE` → external repo

---

## Maintainer: refresh bundle

In full bkit repo after editing `templates/`:

```powershell
node .cursor/scripts/sync-templates-bundle.js
```

Updates `.cursor/bundles/templates/` + `MANIFEST.json`.

---

## Bundle contents

| Path | Purpose |
|------|---------|
| `*.template.md` | PDCA core |
| `pipeline/` | Phase 1–9 pipeline |
| `sprint/` | Sprint master-plan chain |
| `shared/` | bkend-patterns, naming, API patterns |
| `context/` | Scenario schemas |

---

## MCP vs templates

| Asset | Base zip | Full bkit repo |
|-------|--------------|----------------|
| `templates/` | ✅ via install script | ✅ |
| `.cursor/` | ✅ | ✅ |
| `servers/`, `lib/` | ❌ | ✅ for MCP |

---

## Verify

```powershell
node .cursor/scripts/verify-bkit-cursor.js
# 12-A ~ 12-D (Base) — total 51 steps
```

---

## Package

`cursor_phase12/bkit-cursor-base.zip`
