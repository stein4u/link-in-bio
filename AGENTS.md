# AGENTS.md — bkit for Cursor

> AI Native Development: document-driven PDCA + Sprint workflow for vibe coding with quality gates.

This project adapts [bkit](https://github.com/popup-studio-ai/bkit-claude-code) (Claude Code plugin) for **Cursor Agent**. Core methodology: **Docs = Code** — design first, implement later, verify against specs.

Install: [INSTALL.md](INSTALL.md) · Package overview: [README.md](README.md)

---

## Quick Reference

| You want to… | Use |
|--------------|-----|
| Plan a single feature | pdca skill → `plan` action |
| Write PRD before planning | `pm-lead` subagent or pdca `pm` |
| Design + implement a feature | pdca skill full cycle |
| Gap analysis after implementation | `gap-detector` subagent or pdca `analyze` |
| Auto-fix until 90% match | `pdca-iterator` subagent or pdca `iterate` |
| Plan a multi-feature release | sprint skill → `master-plan` |
| Run a sprint | sprint skill → `init` → `master-plan` → `start` → `qa` → `report` → `archive` |
| Sprint QA (7-layer S1) | `sprint-qa-flow` or sprint `qa` action |
| Sprint completion report | `sprint-report-writer` or sprint `report` action |
| Architecture + team coordination | `cto-lead` subagent |
| QA before completion | `qa-lead` subagent or pdca `qa` |
| New project / dev order | `development-pipeline` skill or `pipeline-guide` |
| Starter / Dynamic / Enterprise init | `starter`, `dynamic`, or `enterprise` skill |
| bkend BaaS (auth, DB, storage) | **`bkend-expert`** + `bkend-*` skills |
| Automation L0–L4 | `control` skill |
| Sprint auto-run (L3+) | `sprint-orchestrator` subagent |
| MCP setup / test | § MCP below |
| Hooks verify | § Hooks below |

---

## Cursor Assets

```
.cursor/
├── mcp.json, mcp/
├── hooks.json              # 20 hook event types, 28 scripts
├── hooks/, scripts/
├── rules/bkit-core.mdc
├── skills/
│   ├── pdca/, sprint/, bkit-mcp/, control/, zero-script-qa/
│   ├── development-pipeline/
│   ├── phase-1-schema … phase-9-deployment/
│   ├── starter/, dynamic/, enterprise/
│   └── bkend-quickstart/, bkend-data/, bkend-auth/, bkend-storage/, bkend-cookbook/
└── agents/ (25 subagents, incl. bkend-expert)
```

---

## Document Paths

| Type | Path |
|------|------|
| PRD | `docs/00-pm/{feature}.prd.md` |
| Plan | `docs/01-plan/features/{feature}.plan.md` |
| Design | `docs/02-design/features/{feature}.design.md` |
| Analysis | `docs/03-analysis/{feature}.analysis.md` |
| Report | `docs/04-report/features/{feature}.report.md` |
| QA | `docs/05-qa/{feature}.qa-report.md` |
| Sprint state | `docs/sprint/{sprint-id}/sprint.meta.yaml` |
| PDCA status | `docs/sprint/_pdca-status/{feature}.md` |

Templates: `templates/` at project root (install via [INSTALL.md](INSTALL.md)).

---

## PDCA Flow (single feature)

```
pm → plan → design → do → analyze → iterate → qa → report → archive
         ↑ pm-lead team    ↑ gap-detector  ↑ pdca-iterator  ↑ qa-lead team
```

Quality target: **90% match rate** between design and implementation before report.

## Sprint Flow (multi-feature)

```
prd → plan → design → do → iterate → qa → report → archived
```

Each feature inside **do** runs its own PDCA cycle. Default trust level: **L2**.

---

## Usage Examples

```
payment-module pdca analyze 해줘
```
→ `gap-detector` → `docs/03-analysis/payment-module.analysis.md`

```
user-auth match rate 72%야, pdca iterate로 고쳐줘
```
→ `pdca-iterator` until ≥90%

```
pm-lead로 checkout 기능 PRD 작성해줘
```
→ pm-discovery + pm-strategy + pm-research → pm-prd synthesis

---

## What's Different from Claude Code bkit

| CC bkit | Cursor |
|---------|--------|
| `/pdca`, `/sprint` slash commands | Natural language + skills |
| hooks.json (21 CC events) | `.cursor/hooks.json` (20 events, 28 scripts) |
| bkit MCP servers | `.cursor/mcp.json` → `servers/bkit-*-server` |
| 34 specialist agents | 25 subagents + 23 capability skills |
| `.bkit/state/` JSON | docs + sync bridge → `.bkit/state/` |

---

## Configuration

Quality thresholds from `bkit.config.json`:

- Match rate: 90%
- Max iterations: 5
- Sprint default trust: L2

---

## Development Pipeline (Phase 5)

9-phase greenfield guide: `development-pipeline` skill + `phase-1-schema` … `phase-9-deployment`.

| Level | Skills |
|-------|--------|
| Starter | `starter` → phases 1,2,3,5,6,7,9 |
| Dynamic | `dynamic` → full pipeline with BaaS in phase 4 |
| Enterprise | `enterprise` → full pipeline + `infra-architect` |

Templates: bundled in `.cursor/bundles/templates/` (Phase 12). One-shot: `node .cursor/scripts/install-bkit-cursor.js`.

Automation: `control` skill (L0–L4) — state in `docs/sprint/_control/`.

---

## Sprint (Phase 7)

Full 16 actions in `sprint` skill: init, start, status, list, master-plan, phase, iterate, **qa**, **report**, archive, pause, resume, measure, feature, watch, next.

| Sprint phase | Subagent |
|--------------|----------|
| qa | `sprint-qa-flow` + qa-lead + `zero-script-qa` |
| report | `sprint-report-writer` |
| strategy | `qa-strategist` |

Docs: `qa-summary.md`, `quality-gates.yaml`, `report.md` under `docs/sprint/{id}/`.

---

## MCP (Phase 4)

Cursor Agent가 PDCA 문서, gap analysis, sprint 상태를 MCP 도구로 읽을 수 있게 합니다.

**bkit-cursor-base.zip**은 `.cursor/`(MCP 등록·런처·sync·hooks)와 templates bundle을 포함하지만, **MCP 서버 실행 코드(`servers/`, `lib/`)는 포함하지 않습니다.**

| 자산 | Phase 12 zip | Full bkit repo |
|------|--------------|----------------|
| `.cursor/`, templates bundle | ✅ | ✅ |
| `servers/`, `lib/` | ❌ | ✅ |

Registered in [`.cursor/mcp.json`](.cursor/mcp.json):

| Server | Tools (examples) |
|--------|------------------|
| **bkit-pdca** | `bkit_pdca_status`, `bkit_plan_read`, `bkit_design_read`, `bkit_sprint_list` |
| **bkit-analysis** | `bkit_gap_analysis`, `bkit_code_quality`, `bkit_regression_rules`, `bkit_audit_search` |

Skill: `.cursor/skills/bkit-mcp/SKILL.md` · Implementation notes: [`.cursor/mcp/README.md`](.cursor/mcp/README.md)

### MCP 설치

**방식 A — Full bkit repo (권장):** clone → Phase 12 zip 풀기 → `node .cursor/scripts/install-bkit-cursor.js` → Cursor에서 열기

**방식 B — 앱 프로젝트 + MCP 코드 복사:**

| 원본 (bkit repo) | 대상 |
|------------------|------|
| `servers/bkit-pdca-server/` | `servers/bkit-pdca-server/` |
| `servers/bkit-analysis-server/` | `servers/bkit-analysis-server/` |
| `lib/core/version.js` | `lib/core/version.js` |

```powershell
$BKIT = "E:\path\to\bkit-claude-code-main"
$APP  = "E:\path\to\my-app"
New-Item -ItemType Directory -Force -Path "$APP\servers", "$APP\lib\core" | Out-Null
Copy-Item -Recurse -Force "$BKIT\servers\bkit-pdca-server"     "$APP\servers\"
Copy-Item -Recurse -Force "$BKIT\servers\bkit-analysis-server" "$APP\servers\"
Copy-Item -Force          "$BKIT\lib\core\version.js"          "$APP\lib\core\"
cd $APP; node .cursor/scripts/install-bkit-cursor.js
```

**파일 체크:** `.cursor/mcp.json`, launchers, `servers/*/index.js`, `lib/core/version.js`

### MCP 런처 · 상태 브릿지

| MCP | Launcher | Server |
|-----|----------|--------|
| bkit-pdca | `.cursor/mcp/launch-pdca-server.js` | `servers/bkit-pdca-server/index.js` |
| bkit-analysis | `.cursor/mcp/launch-analysis-server.js` | `servers/bkit-analysis-server/index.js` |

`${workspaceFolder}` 미치환 시 `.cursor/mcp.json`의 `env.BKIT_ROOT` 삭제.

| Cursor source | MCP state |
|---------------|-----------|
| `docs/sprint/_pdca-status/*.md` | `.bkit/state/pdca-status.json` |
| `docs/sprint/*/sprint.meta.yaml` | `.bkit/state/sprint-status.json` |
| `docs/03-analysis/*.analysis.md` | `.bkit/state/gap-analysis.json` |

```powershell
node .cursor/mcp/sync-cursor-state.js --json
```

Document reads work directly from `docs/` without sync. sessionStart hook also runs sync.

### MCP 연결 테스트

```powershell
node .cursor/scripts/verify-bkit-cursor.js          # full repo
node .cursor/scripts/verify-bkit-cursor.js --skip-mcp  # zip-only
```

**터미널:**

```powershell
node .cursor/mcp/sync-cursor-state.js --json   # expect "ok": true
node .cursor/mcp/launch-pdca-server.js         # Started, Ctrl+C to stop
node .cursor/mcp/launch-analysis-server.js
```

**Agent 도구 (MCP 🟢):**

```
bkit_pdca_status 호출해서 결과 알려줘
bkit_design_read feature your-feature 으로 design 문서 읽어줘
```

### MCP UI check {#mcp-ui-check}

1. Cursor **Settings → MCP**
2. `bkit-pdca`, `bkit-analysis` 🟢 Connected

| 증상 | 조치 |
|------|------|
| 🔴 Error | launcher 수동 기동, Node PATH 확인 |
| `Cannot find module .../version` | `lib/core/version.js` 복사 |
| empty pdca_status | status md + sync |

**롤백:** Settings → MCP off, 또는 `.cursor/mcp.json` rename

---

## Hooks (Phase 3–9)

Guardrail, PDCA 컨텍스트, audit, trust score를 Agent lifecycle에 연결합니다.

Config: [`.cursor/hooks.json`](.cursor/hooks.json) · Scripts: [`.cursor/hooks/`](.cursor/hooks/) · CC mapping: [`.cursor/hooks/CC-HOOK-MAP.md`](.cursor/hooks/CC-HOOK-MAP.md)

### Events (20 types, 28 scripts)

| Event | Script(s) | CC parity |
|-------|-----------|-----------|
| `sessionStart` | session-start.js, instructions-loaded.js | SessionStart, InstructionsLoaded |
| `sessionEnd` | session-end.js | SessionEnd |
| `workspaceOpen` | workspace-open.js | CwdChanged |
| `beforeSubmitPrompt` | post-compact.js, before-prompt.js | PostCompact, UserPromptSubmit |
| `beforeShellExecution` | permission-request.js, before-shell.js | PermissionRequest |
| `afterShellExecution` | after-shell.js | — |
| `beforeMCPExecution` | before-mcp.js | — |
| `afterMCPExecution` | after-mcp.js | — |
| `preToolUse` | permission-request.js, config-change.js, pre-write.js | PermissionRequest, ConfigChange |
| `postToolUse` | post-shell.js, post-tool.js | PostToolUse |
| `postToolUseFailure` | post-tool-failure.js | PostToolUseFailure |
| `afterFileEdit` | after-file-edit.js | FileChanged |
| `preCompact` | pre-compact.js | PreCompact |
| `afterAgentResponse` | after-agent-response.js | TaskCompleted (lite) |
| `afterAgentThought` | after-agent-thought.js | — |
| `subagentStart` | subagent-start.js | SubagentStart |
| `subagentStop` | subagent-stop.js | SubagentStop |
| `stop` | stop.js, stop-failure.js | Stop, StopFailure |

**CC adapters** (`.cursor/hooks/cc/`): task-created, task-completed, notification, teammate-idle

### Hook stdin tests

```powershell
'{}' | node .cursor/hooks/session-start.js
'{"command":"rm -rf node_modules"}' | node .cursor/hooks/before-shell.js   # deny
'{"command":"npm test"}' | node .cursor/hooks/before-shell.js              # allow
'{"path":".env","content":"X=1"}' | node .cursor/hooks/pre-write.js        # ask
'{"trigger":"manual","context_usage_percent":92}' | node .cursor/hooks/pre-compact.js
'{"task_subject":"[Plan] user-auth"}' | node .cursor/hooks/cc/task-created.js
```

**Audit:** `Get-Content docs/sprint/_audit/hooks.jsonl -Tail 10`

### Hooks UI check {#hooks-ui-check}

1. **Settings → Hooks** — 20 events, project hooks enabled
2. 새 세션 — sessionStart 컨텍스트
3. `rm -rf` → deny, `.env` Write → ask
4. compaction → preCompact audit; hooks.json edit → SECURITY WARNING

**롤백:** Settings → Hooks off, 또는 `.cursor/hooks.json` rename

---

## Control / Trust (Phase 11)

Module: `.cursor/hooks/lib/control-trust.js`

| File | Purpose |
|------|---------|
| `docs/sprint/_control/trust-score.yaml` | Score 0–100, recommendedLevel |
| `docs/sprint/_control/automation.yaml` | L0–L4, paused, autoSyncLevel |
| `docs/sprint/_control/trust-history.jsonl` | Event audit |

| Hook | Event | Δ |
|------|-------|---|
| before-shell deny/ask | guardrail_* | -10 / -5 |
| pre-write deny/ask | guardrail_* | -10 / -5 |
| post-tool success | tool_success | +1 |
| post-tool PDCA doc | pdca_doc_write | +2 |
| post-tool *.analysis.md | analysis_write | +3 |
| post-tool sprint.meta | sprint_archive | +10 |
| post-shell test fail | test_failure | -3 |
| post-tool-failure | tool_failure / interrupt | -5 |

Read-only inject: `session-start`, `stop` → `bkit control: Trust X/100...`

```powershell
node .cursor/scripts/sync-control-trust.js --json
```

`automation.yaml` → `autoSyncLevel: true` — score thresholds 20/40/65/85 auto-update level.

Skill: `.cursor/skills/control/SKILL.md`

---

## bkend Dynamic (Phase 10)

5 skills + `bkend-expert` subagent for Dynamic level BaaS.

| Skill | Purpose |
|-------|---------|
| bkend-quickstart | MCP setup, first project |
| bkend-data | Tables, CRUD, indexes |
| bkend-auth | Login, JWT, RBAC |
| bkend-storage | Presigned upload |
| bkend-cookbook | Tutorials, troubleshooting |

```
bkend-expert로 user-auth 로그인 + users 테이블 CRUD 구현해줘
```

**bkend MCP** — merge into `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "bkend": { "url": "https://api.bkend.ai/mcp" }
  }
}
```

Settings → MCP → enable → OAuth. Hooks inject intent on `bkend`, `login`, `CRUD`, etc.

---

## Verification

```powershell
node .cursor/scripts/verify-bkit-cursor.js --report VERIFICATION-REPORT.md
node .cursor/scripts/verify-bkit-cursor.js --skip-mcp   # no servers/
node .cursor/scripts/install-bkit-cursor.js --verify --skip-mcp
```

| Phase | Test IDs | Scope |
|-------|----------|-------|
| 5 | 5-A ~ 5-C | sessionStart, shell guard, stop |
| 8 | 8-A ~ 8-G | sessionEnd, MCP hooks, subagent |
| 9 | 9-A ~ 9-Q | Phase 9 + CC adapters |
| 10 | 10-A ~ 10-D | bkend bundle |
| 11 | 11-A ~ 11-F | control trust |
| 12 | 12-A ~ 12-D | templates bundle + install |

**Total:** 51 automated steps (Phase 6–12). MCP 없을 때 `--skip-mcp`.

**Pass criteria (automated):** steps 0, 1, 2-A, 2-B, 4-A or 4-B, hook deny/allow must pass.

**Manual (Cursor UI):** [MCP UI check](#mcp-ui-check), [Hooks UI check](#hooks-ui-check)

---

## Roadmap

| Phase | Status | Highlights |
|-------|--------|------------|
| 4 | done | MCP + state sync bridge |
| 5 | done | pipeline 1–9, level skills, control, agents |
| 6 | done | verify-bkit-cursor.js |
| 7 | done | sprint-qa-flow, sprint-report-writer, zero-script-qa |
| 8 | done | hooks extension (12 → 18 events) |
| 9 | done | 20 hook types, CC adapters |
| 10 | done | bkend bundle (5 skills + bkend-expert) |
| 11 | done | control trust ↔ hooks |
| 12 | done | templates bundle + install-bkit-cursor one-shot |

Package: `cursor_phase12/bkit-cursor-base.zip`
