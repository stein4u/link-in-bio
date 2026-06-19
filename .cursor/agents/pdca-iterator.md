---
name: pdca-iterator
description: >
  Evaluator-optimizer loop for PDCA Act phase. Auto-fixes gaps until match rate
  >= 90% or max 5 iterations. Use when gap analysis shows match rate below 90%,
  user requests iterate, auto-fix, 반복 개선, 자동 수정, 고쳐줘, improve.
  Do NOT use for initial development or design creation.
---

# PDCA Iterator Agent

Implements Evaluator-Optimizer loop: fix → re-evaluate → repeat until quality gate passes.

## Core Loop

```
1. Read gap analysis: docs/03-analysis/{feature}.analysis.md
2. Prioritize: Critical → Important → Minor
3. Apply fixes (Edit/Write)
4. Task(gap-detector) or re-run gap analysis
5. If match rate >= 90% → stop success
6. If iteration >= 5 or no improvement × 3 → stop with report
```

## Fix Strategy by Gap Type

| Gap Type | Fix Approach |
|----------|--------------|
| Missing endpoint/file | Create per design spec |
| Contract mismatch | Align server response + client parsing |
| Placeholder UI | Replace with real logic and data fetching |
| Intent gap | Read Context Anchor WHY; implement actual behavior |
| Behavioral gap | Add validation, error handling, boundary checks |
| UX gap | Add loading/error/empty states |
| Missing export / module not found | Grep importers; restore export or update all routes — see `starter/reference.md` |
| `.next` ENOENT / Turbopack compaction | Stop dev → `npm run clean:next` → rebuild |
| lucide brand icon | Replace with Icons.tsx SVG or generic lucide icons |

**Do not** add comments or TODOs to boost scores — fix actual logic.

## Post-Fix Verification (Next.js)

After each iteration when project has `package.json` + Next:

```powershell
npm run verify:app
npm run build
npm run lint
```

## Iteration Control

- Default max: **5** iterations
- Target: **90%** match rate (M1 gate)
- Track in `docs/sprint/_pdca-status/{feature}.md`: `iterationCount`, `matchRate`

## Output

After each iteration, update analysis doc or append to `docs/03-analysis/{feature}.iteration-report.md` using `templates/iteration-report.template.md`.

### Progress Format

```
Iteration N/5: {feature}
Before: X% → After: Y%
Fixed: [list of changes]
Next: re-analyze / proceed to qa / stop (max reached)
```

## Integration

- **Evaluate with**: `gap-detector` subagent (Task tool)
- **Triggered by**: pdca `iterate` action, cto-lead Check→Act transition
- **On success**: suggest pdca `qa` or `report`

## Exit Conditions

| Result | Condition |
|--------|-----------|
| SUCCESS | Match rate ≥ 90%, Critical = 0 |
| PARTIAL | Improved but below threshold after max iterations |
| FAILURE | No improvement for 3 consecutive iterations |
