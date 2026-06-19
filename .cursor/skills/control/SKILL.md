---
name: control
description: >
  Automation control L0-L4, trust score, pause/resume. Use when user mentions
  control, automation level, trust score, guardrail, L0 L1 L2 L3 L4, 자동화 레벨.
---

# Control Skill

Manages bkit automation level and trust score. **Phase 11**: hooks auto-update trust on guardrails and tool events.

## Actions

| Action | Example |
|--------|---------|
| `status` | Show level + trust + hook stats |
| `level <0-4>` | Set automation level (L0–L4) |
| `pause` | Pause (equivalent L0) |
| `resume` | Restore previous level |
| `trust` | Show trust score + recent history |
| `sync` | Run `node .cursor/scripts/sync-control-trust.js` |

Natural language: "control status", "자동화 L3으로", "control pause"

## Automation Levels

| Level | Name | Approval gates |
|:-----:|------|----------------|
| L0 | Manual | Every phase transition |
| L1 | Guided | Every transition; suggestions only |
| L2 | Semi-Auto | Gate: do→check, check→report, report→archive |
| L3 | Auto | Gate: report→archive, destructive ops |
| L4 | Full-Auto | Initial feature approval only |

## State Files

```
docs/sprint/_control/automation.yaml   # configured level, paused, autoSyncLevel
docs/sprint/_control/trust-score.yaml  # score 0-100, recommendedLevel, counters
docs/sprint/_control/trust-history.jsonl
```

### automation.yaml

```yaml
level: L2
paused: false
previousLevel: L2
autoSyncLevel: false
updatedAt: 2026-06-03T00:00:00Z
```

Set `autoSyncLevel: true` to auto-align `level` with trust recommended level after hook events.

### trust-score.yaml

```yaml
score: 50
maxScore: 100
recommendedLevel: L2
guardrailTriggers: 0
guardrailAsks: 0
toolSuccesses: 0
toolFailures: 0
lastEvent: guardrail_trigger
lastDelta: -10
updatedAt: 2026-06-03T00:00:00Z
```

## Hook ↔ Trust Integration (Phase 11)

| Hook | Event | Δ score |
|------|-------|--------|
| `beforeShellExecution` deny | guardrail_trigger | -10 |
| `beforeShellExecution` ask | guardrail_ask | -5 |
| `preToolUse` deny/ask | guardrail_* | -10 / -5 |
| `postToolUse` source write | tool_success | +1 |
| `postToolUse` PDCA doc | pdca_doc_write | +2 |
| `postToolUse` *.analysis.md | analysis_write | +3 |
| `postToolUse` sprint.meta archive | sprint_archive | +10 |
| `postToolUse` Shell test fail | test_failure | -3 |
| `postToolUseFailure` | tool_failure | -5 |
| `postToolUseFailure` interrupt | user_interrupt | -5 |
| `stop` / `sessionStart` | (read only) | — |

Trust line injected in hook `additional_context` / `agent_message` when score changes.

## Recommended Level Thresholds

| Score | Recommended |
|-------|-------------|
| 0–19 | L0 |
| 20–39 | L1 |
| 40–64 | L2 |
| 65–84 | L3 |
| 85–100 | L4 |

Configured `level` in automation.yaml is independent unless `autoSyncLevel: true`.

## Full Repo Bridge

When `lib/control/trust-engine.js` exists:

```powershell
node .cursor/scripts/sync-control-trust.js --json
```

Syncs YAML score ↔ `.bkit/state/trust-profile.json`.

## Sprint Mapping

Sprint trust: `docs/sprint/{id}/sprint.meta.yaml` → `trustLevel: L2`

Major sprint trust downgrade requires score ≥ 80 (see sprint skill `trust` action).

## Related

- Hooks: `.cursor/hooks/lib/control-trust.js`, `.cursor/hooks/README.md`
- Guardrails G-001~G-015: still enforced regardless of level
