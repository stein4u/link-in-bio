---
name: zero-script-qa
description: >
  Zero Script QA — verify via structured JSON logs and runtime monitoring without
  test scripts. Use with qa-monitor for docker logs, log analysis, request_id tracing,
  제로 스크립트 QA, 로그 테스트, runtime QA.
---

# Zero Script QA Skill

Verify behavior through **logs + manual UX checks** instead of maintaining test scripts.

## When to Use

- Sprint QA or PDCA **qa** phase with running app (Docker/local)
- User mentions log verification, docker logs, runtime QA
- Complement to L1/L2 automated tests

## Core flow

```
1. Ensure structured JSON logging (request_id propagated)
2. User or agent performs manual UX scenario
3. Stream/read logs (docker logs, terminal)
4. Task(qa-monitor) or agent analyzes log lines
5. Document in qa-report or sprint qa-summary
```

## Log standard

Required fields: `timestamp`, `level`, `service`, `request_id`, `message`, `data`

| Level | Use |
|-------|-----|
| DEBUG | Local/staging QA |
| INFO | Production default |
| ERROR | Failures — must include request_id |

## Request ID propagation

Client → API → DB — same `request_id` across hops (validates S1 H2–H6).

## Integration

| Context | Agent / doc |
|---------|-------------|
| Single feature | qa-lead → qa-monitor |
| Sprint | sprint-qa-flow + qa-monitor |
| Phase 4 API | phase-4-api skill |

## Sprint S1 hop evidence

Map hops to log/API checks:

| Hop | Evidence source |
|-----|-----------------|
| H2 | API access log with request_id |
| H3 | Validation error log on bad input |
| H4 | DB query log or ORM debug |
| H5–H6 | Response log + client receipt |

## Output

Add section to `docs/05-qa/{feature}.qa-report.md` or `docs/sprint/{id}/qa-summary.md`:

```markdown
## Zero Script QA
- Scenario: ...
- request_id: req_xxx
- Log evidence: ...
- Verdict: PASS/FAIL
```

## Constraints

- Does not replace L1 unit tests — combines with qa-test-planner
- Requires runnable environment (Docker compose, dev server)
