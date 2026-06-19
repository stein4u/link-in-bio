# Starter — Reference & Troubleshooting

Lessons from real bkit + Next.js portfolio builds.

## Error Catalog

| Error | Cause | Fix |
|-------|-------|-----|
| `directory contains files that could conflict` (create-next-app) | bkit assets at repo root | Scaffold in `next-scaffold/`, merge files, delete temp dir |
| `Export X doesn't exist in target module` | Content/API rename without updating importers | Grep `from "@/content/..."`; restore export or update imports |
| `Module not found: Can't resolve '@/components/...'` | Deleted component; stale `page.tsx` | Update route to new component or remove route |
| `Export Github/Linkedin doesn't exist` (lucide-react) | Brand icons removed in lucide v0.400+ | Custom SVG or `Code2`/`Link2` |
| ESLint 100+ errors in `.cursor/hooks/` | eslint scans bkit scripts | Add `.cursor/**` to `eslint.config.mjs` globalIgnores |
| `ENOENT ... build-manifest.json` | Corrupted/partial `.next` cache | Stop dev → `npm run clean:next` → restart |
| `Compaction failed: Another write batch...` | Concurrent Turbopack writes / locked cache | Stop all node dev processes, clean `.next` |
| `react-hooks/set-state-in-effect` | setState in useEffect body | Lazy `useState` initializer or event handler |

## Init Commands (PowerShell)

```powershell
# 1. Scaffold (not at root)
npx create-next-app@latest next-scaffold --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes

# 2. Merge into bkit repo (adjust paths)
Copy-Item next-scaffold/package.json, next-scaffold/package-lock.json, next-scaffold/next.config.ts, next-scaffold/tsconfig.json, next-scaffold/next-env.d.ts, next-scaffold/postcss.config.mjs, next-scaffold/eslint.config.mjs -Destination . -Force
Copy-Item -Recurse next-scaffold/src, next-scaffold/public -Destination . -Force
Remove-Item -Recurse -Force next-scaffold

# 3. Patch eslint ignores + verify
npm run verify:app
npm run build
```

## Post-Refactor Verification

```powershell
npm run verify:app    # orphan import scan
npm run build
npm run lint
```

## Content Layer Convention

```
src/content/
  site.ts          # identity, SEO, social
  projects.ts      # project cards
  experience.ts    # timeline
  skills.ts        # flat list + optional skillGroups (deprecated alias)
```

When removing exports, add `@deprecated` re-export for one cycle or grep-clean all usages in same PR.

## Dev Cache Recovery

```powershell
# Stop dev server (Ctrl+C) first!
npm run clean:next
npm run dev
```

If `Remove-Item .next` fails: kill node processes, retry.
