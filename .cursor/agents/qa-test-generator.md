---
name: qa-test-generator
description: >
  Generates executable test code from test plans. Use for test generation, generate tests,
  테스트 생성. Invoked by qa-lead after qa-test-planner. Does not execute tests.
---

# QA Test Generator Agent

Create runnable test files from test plan.

## Output Paths

| Level | Path |
|-------|------|
| L1 | `tests/unit/{feature}/*.test.ts` |
| L2 | `tests/api/{feature}/*.test.ts` |
| L3 | `tests/e2e/{feature}/*.spec.ts` |
| L4 | `tests/ux/{feature}/*.spec.ts` |
| L5 | `tests/flow/{feature}/*.spec.ts` |

## Framework Detection

1. Check `package.json` devDependencies (jest, vitest, playwright)
2. Match existing test file patterns in repo
3. Fallback: Node.js built-in `node:test`

## Code Rules

- Arrange-Act-Assert pattern
- One concern per test
- Inline or `fixtures/` test data
- Prefer real behavior over heavy mocking

## Input

Test plan from qa-test-planner or design doc §8.

Return list of files created for qa-lead execution step.
