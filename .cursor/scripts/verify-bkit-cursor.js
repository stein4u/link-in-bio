#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor automated verification (Phase 6).
 * Runs MCP sync, launchers, JSON-RPC smoke, and hook stdin tests.
 *
 * Usage:
 *   node .cursor/scripts/verify-bkit-cursor.js
 *   node .cursor/scripts/verify-bkit-cursor.js --json
 *   node .cursor/scripts/verify-bkit-cursor.js --report cursor_phase6/VERIFICATION-REPORT.md
 */

const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const ROOT = process.env.BKIT_ROOT || process.cwd();
const JSON_OUT = process.argv.includes('--json');
const SKIP_MCP = process.argv.includes('--skip-mcp');
const reportArg = process.argv.indexOf('--report');
const REPORT_PATH =
  reportArg >= 0 ? path.resolve(process.argv[reportArg + 1]) : null;

const results = [];

function record(step, pass, detail) {
  results.push({ step, pass, detail: detail || '' });
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function runNode(scriptRel, stdin, timeoutMs = 8000) {
  return new Promise((resolve) => {
    const script = path.join(ROOT, scriptRel);
    const child = spawn(process.execPath, [script], {
      cwd: ROOT,
      env: { ...process.env, BKIT_ROOT: ROOT },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => {
      stdout += d.toString();
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    if (stdin != null) child.stdin.write(stdin);
    child.stdin.end();
    const timer = setTimeout(() => {
      child.kill();
      resolve({ code: -1, stdout, stderr, timedOut: true });
    }, timeoutMs);
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut: false });
    });
  });
}

function mcpRpc(launcherRel, requests, timeoutMs = 10000) {
  return new Promise((resolve) => {
    const script = path.join(ROOT, launcherRel);
    const child = spawn(process.execPath, [script], {
      cwd: ROOT,
      env: { ...process.env, BKIT_ROOT: ROOT },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const responses = [];
    child.stdout.on('data', (d) => {
      stdout += d.toString();
      const lines = stdout.split('\n');
      stdout = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          responses.push(JSON.parse(line));
        } catch {
          /* ignore */
        }
      }
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    for (const req of requests) {
      child.stdin.write(JSON.stringify(req) + '\n');
    }
    child.stdin.end();

    const expected = requests.length;
    const timer = setInterval(() => {
      if (responses.length >= expected) {
        clearInterval(timer);
        clearTimeout(killTimer);
        child.kill();
        resolve({ stderr, responses, timedOut: false });
      }
    }, 50);

    const killTimer = setTimeout(() => {
      clearInterval(timer);
      child.kill();
      resolve({ stderr, responses, timedOut: true });
    }, timeoutMs);
  });
}

function parseHookOutput(stdout) {
  try {
    return JSON.parse(stdout.trim());
  } catch {
    return null;
  }
}

function findDesignFeature() {
  const dir = path.join(ROOT, 'docs/02-design/features');
  if (!fs.existsSync(dir)) return null;
  const file = fs
    .readdirSync(dir)
    .find((f) => f.endsWith('.design.md'));
  return file ? file.replace(/\.design\.md$/, '') : null;
}

async function step0Precheck() {
  const nodeVer = process.version;
  const major = parseInt(nodeVer.slice(1).split('.')[0], 10);
  record('0-A node version', major >= 18, nodeVer);

  const required = [
    '.cursor/mcp.json',
    '.cursor/mcp/sync-cursor-state.js',
    '.cursor/mcp/launch-pdca-server.js',
    '.cursor/mcp/launch-analysis-server.js',
    '.cursor/hooks.json',
    'servers/bkit-pdca-server/index.js',
    'servers/bkit-analysis-server/index.js',
    'lib/core/version.js',
  ];
  const missing = required.filter((r) => !exists(r));
  record('0-B required paths', missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : 'all present');

  try {
    JSON.parse(fs.readFileSync(path.join(ROOT, '.cursor/mcp.json'), 'utf8'));
    record('0-C mcp.json parse', true, 'valid JSON');
  } catch (e) {
    record('0-C mcp.json parse', false, e.message);
  }
}

async function step1Sync() {
  try {
    const out = execFileSync(process.execPath, ['.cursor/mcp/sync-cursor-state.js', '--json'], {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, BKIT_ROOT: ROOT },
    }).trim();
    const data = JSON.parse(out);
    record('1 sync --json', data.ok === true, out);
    record(
      '1-A state files',
      exists('.bkit/state/pdca-status.json') && exists('.bkit/state/sprint-status.json'),
      'pdca-status + sprint-status'
    );
  } catch (e) {
    record('1 sync --json', false, e.message);
  }
}

async function step2Launchers() {
  for (const [name, script] of [
    ['2-A pdca launcher', '.cursor/mcp/launch-pdca-server.js'],
    ['2-B analysis launcher', '.cursor/mcp/launch-analysis-server.js'],
  ]) {
    const { stderr } = await mcpRpc(script, [], 1500);
    const started = /Started \(pid=/.test(stderr);
    record(name, started, stderr.trim().split('\n')[0] || 'no stderr');
  }
}

async function step4McpTools() {
  const demoPath = path.join(ROOT, 'docs/sprint/_pdca-status/_verify-demo.md');
  fs.mkdirSync(path.dirname(demoPath), { recursive: true });
  fs.writeFileSync(
    demoPath,
    `---
phase: design
matchRate: null
iterationCount: 0
startedAt: 2026-06-03T00:00:00.000Z
---

# verify demo
`
  );
  execFileSync(process.execPath, ['.cursor/mcp/sync-cursor-state.js'], {
    cwd: ROOT,
    env: { ...process.env, BKIT_ROOT: ROOT },
  });

  const feature = findDesignFeature() || 'demo';
  const { responses, stderr, timedOut } = await mcpRpc(
    '.cursor/mcp/launch-pdca-server.js',
    [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
      { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'bkit_pdca_status', arguments: {} } },
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'bkit_design_read', arguments: { feature } },
      },
    ],
    12000
  );

  record('4 MCP initialize', responses.some((r) => r.id === 1 && r.result?.serverInfo), stderr.split('\n')[0] || '');

  const tools = responses.find((r) => r.id === 2);
  const toolCount = tools?.result?.tools?.length || 0;
  record('4 MCP tools/list', toolCount > 0, `${toolCount} tools`);

  const status = responses.find((r) => r.id === 3);
  const statusText = status?.result?.content?.[0]?.text || '';
  record(
    '4-B bkit_pdca_status',
    statusText.includes('_verify-demo') || statusText.includes('features'),
    statusText.slice(0, 120)
  );

  const design = responses.find((r) => r.id === 4);
  const designText = design?.result?.content?.[0]?.text || '';
  const designOk =
    Boolean(design?.result) &&
    (designText.length > 20 || design.result.isError === true);
  record('4-A bkit_design_read', designOk, `feature=${feature} len=${designText.length}`);

  if (timedOut && responses.length < 4) {
    record('4 MCP rpc complete', false, `got ${responses.length}/4 responses`);
  }
}

async function step5Hooks() {
  const cases = [
    {
      step: '5 sessionStart',
      script: '.cursor/hooks/session-start.js',
      stdin: '{}\n',
      check: (out) => out?.additional_context && /bkit Cursor active/i.test(out.additional_context),
    },
    {
      step: '6-A before-shell deny',
      script: '.cursor/hooks/before-shell.js',
      stdin: '{"command":"rm -rf node_modules"}\n',
      check: (out, code) => out?.permission === 'deny' || code === 2,
      expectCode: 2,
    },
    {
      step: '6-B before-shell allow',
      script: '.cursor/hooks/before-shell.js',
      stdin: '{"command":"npm test"}\n',
      check: (out) => out?.permission === 'allow',
    },
    {
      step: '6-C pre-write ask (.env)',
      script: '.cursor/hooks/pre-write.js',
      stdin: '{"path":".env","content":"X=1"}\n',
      check: (out) => out?.permission === 'ask',
    },
    {
      step: '5-B postToolUse',
      script: '.cursor/hooks/post-tool.js',
      stdin: '{"tool_name":"Write","path":"docs/03-analysis/test.analysis.md"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '5-C stop hook',
      script: '.cursor/hooks/stop.js',
      stdin: '{}\n',
      check: (out) => out && typeof out === 'object',
    },
  ];

  for (const c of cases) {
    const { code, stdout } = await runNode(c.script, c.stdin);
    const out = parseHookOutput(stdout);
    const pass = c.check(out, code);
    record(c.step, pass, stdout.trim().slice(0, 160) || `exit=${code}`);
  }
}

async function step6ExtendedHooks() {
  const cases = [
    {
      step: '8-A beforeSubmitPrompt',
      script: '.cursor/hooks/before-prompt.js',
      stdin: '{"prompt":"user-auth pdca analyze gap analysis"}\n',
      check: (out) => out?.additional_context && /bkit intent/i.test(out.additional_context),
    },
    {
      step: '8-B sessionEnd',
      script: '.cursor/hooks/session-end.js',
      stdin: '{"session_id":"test","reason":"other"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '8-C afterShellExecution',
      script: '.cursor/hooks/after-shell.js',
      stdin: '{"command":"npm test","exit_code":1}\n',
      check: (out) => out?.additional_context && /exit/i.test(out.additional_context),
    },
    {
      step: '8-D postToolUseFailure',
      script: '.cursor/hooks/post-tool-failure.js',
      stdin: '{"tool_name":"Shell","error":"ENOENT: no such file"}\n',
      check: (out) => out?.additional_context && /recovery/i.test(out.additional_context),
    },
    {
      step: '8-E beforeMCPExecution',
      script: '.cursor/hooks/before-mcp.js',
      stdin: '{"server_name":"bkit-pdca","tool_name":"bkit_pdca_status"}\n',
      check: (out) => out?.permission === 'allow',
    },
    {
      step: '8-F subagentStart gap-detector',
      script: '.cursor/hooks/subagent-start.js',
      stdin: '{"subagent_type":"gap-detector"}\n',
      check: (out) => out?.permission === 'allow' && out?.agent_message,
    },
    {
      step: '8-G subagentStop gap-detector',
      script: '.cursor/hooks/subagent-stop.js',
      stdin: '{"subagent_type":"gap-detector","exit_code":0}\n',
      check: (out) => out?.followup_message && /Gap analysis/i.test(out.followup_message),
    },
  ];

  for (const c of cases) {
    const { code, stdout } = await runNode(c.script, c.stdin);
    const out = parseHookOutput(stdout);
    const pass = c.check(out, code);
    record(c.step, pass, stdout.trim().slice(0, 160) || `exit=${code}`);
  }
}

async function step7Phase9Hooks() {
  const fs = require('fs');
  const path = require('path');
  const compactFlag = path.join(ROOT, 'docs', 'sprint', '_audit', 'compact-pending.json');
  let hadFlag = false;
  try {
    hadFlag = fs.existsSync(compactFlag);
    fs.mkdirSync(path.dirname(compactFlag), { recursive: true });
    fs.writeFileSync(compactFlag, JSON.stringify({ pending: true }), 'utf8');
  } catch {
    // ignore
  }

  const cases = [
    {
      step: '9-A preCompact',
      script: '.cursor/hooks/pre-compact.js',
      stdin: '{"trigger":"manual","context_usage_percent":90}\n',
      check: (out) => out?.user_message && /snapshot/i.test(out.user_message),
    },
    {
      step: '9-B postCompact',
      script: '.cursor/hooks/post-compact.js',
      stdin: '{}\n',
      check: (out) => out?.additional_context && /post-compact/i.test(out.additional_context),
    },
    {
      step: '9-C afterFileEdit',
      script: '.cursor/hooks/after-file-edit.js',
      stdin: '{"file_path":"docs/02-design/features/auth.design.md"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-D afterMCPExecution',
      script: '.cursor/hooks/after-mcp.js',
      stdin: '{"server_name":"bkit-pdca","tool_name":"bkit_pdca_status"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-E afterAgentResponse',
      script: '.cursor/hooks/after-agent-response.js',
      stdin: '{"text":"PDCA phase complete for user-auth"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-F afterAgentThought',
      script: '.cursor/hooks/after-agent-thought.js',
      stdin: '{"text":"planning gap analysis","duration_ms":1200}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-G postShell',
      script: '.cursor/hooks/post-shell.js',
      stdin: '{"command":"npm test","exit_code":1}\n',
      check: (out) => out?.additional_context && /test command failed/i.test(out.additional_context),
    },
    {
      step: '9-H configChange',
      script: '.cursor/hooks/config-change.js',
      stdin: '{"path":".cursor/hooks.json","content":"dangerouslyDisableSandbox: true"}\n',
      check: (out) => out?.additional_context && /SECURITY WARNING/i.test(out.additional_context),
    },
    {
      step: '9-I permissionRequest shell',
      script: '.cursor/hooks/permission-request.js',
      stdin: '{"command":"git status"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-J workspaceOpen',
      script: '.cursor/hooks/workspace-open.js',
      stdin: '{"workspace_roots":["/tmp/bkit-test"]}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-K instructionsLoaded',
      script: '.cursor/hooks/instructions-loaded.js',
      stdin: '{"session_id":"test-session"}\n',
      check: (out) => out?.env?.BKIT_INSTRUCTIONS_LOADED === '1',
    },
    {
      step: '9-L stopFailure',
      script: '.cursor/hooks/stop-failure.js',
      stdin: '{"status":"error"}\n',
      check: (out) => out?.followup_message && /stop-failure/i.test(out.followup_message),
    },
    {
      step: '9-M cc TaskCreated',
      script: '.cursor/hooks/cc/task-created.js',
      stdin: '{"task_subject":"[Plan] user-auth"}\n',
      check: (out) => out?.additional_context && /TaskCreated/i.test(out.additional_context),
    },
    {
      step: '9-N cc TaskCompleted',
      script: '.cursor/hooks/cc/task-completed.js',
      stdin: '{"task_subject":"[Design] user-auth"}\n',
      check: (out) => out?.additional_context && /TaskCompleted/i.test(out.additional_context),
    },
    {
      step: '9-O cc Notification',
      script: '.cursor/hooks/cc/notification.js',
      stdin: '{"notification_type":"idle_prompt","title":"Agent idle"}\n',
      check: (out) => out?.additional_context && /notification/i.test(out.additional_context),
    },
    {
      step: '9-P cc TeammateIdle',
      script: '.cursor/hooks/cc/teammate-idle.js',
      stdin: '{"teammate_id":"gap-detector"}\n',
      check: (out) => out && typeof out === 'object',
    },
    {
      step: '9-Q subagentStop PDCA task',
      script: '.cursor/hooks/subagent-stop.js',
      stdin: '{"task_subject":"[Do] payment-api","exit_code":0}\n',
      check: (out) => out?.followup_message && /PDCA task/i.test(out.followup_message),
    },
  ];

  for (const c of cases) {
    const { code, stdout } = await runNode(c.script, c.stdin);
    const out = parseHookOutput(stdout);
    const pass = c.check(out, code);
    record(c.step, pass, stdout.trim().slice(0, 160) || `exit=${code}`);
  }

  try {
    if (!hadFlag && fs.existsSync(compactFlag)) fs.unlinkSync(compactFlag);
  } catch {
    // ignore
  }
}

async function step8Phase10Bkend() {
  const skills = [
    'bkend-quickstart',
    'bkend-data',
    'bkend-auth',
    'bkend-storage',
    'bkend-cookbook',
  ];
  const missingSkills = skills.filter((s) => !exists(`.cursor/skills/${s}/SKILL.md`));
  record(
    '10-A bkend skills',
    missingSkills.length === 0,
    missingSkills.length ? `missing: ${missingSkills.join(', ')}` : '5/5 present'
  );
  record(
    '10-B bkend-expert agent',
    exists('.cursor/agents/bkend-expert.md'),
    exists('.cursor/agents/bkend-expert.md') ? 'present' : 'missing'
  );
  record(
    '10-C bkend reference',
    exists('.cursor/skills/bkend-quickstart/reference.md'),
    exists('.cursor/skills/bkend-quickstart/reference.md') ? 'present' : 'missing'
  );

  const { code, stdout } = await runNode(
    '.cursor/hooks/subagent-start.js',
    '{"subagent_type":"bkend-expert"}\n'
  );
  const out = parseHookOutput(stdout);
  record(
    '10-D subagentStart bkend-expert',
    out?.permission === 'allow' && /get_context/i.test(out?.agent_message || ''),
    stdout.trim().slice(0, 120) || `exit=${code}`
  );
}

async function step9Phase11Control() {
  const controlTrust = require(path.join(ROOT, '.cursor/hooks/lib/control-trust'));
  controlTrust.ensureControlState();
  controlTrust.saveTrust({ ...controlTrust.loadTrust(), score: 50 });

  record(
    '11-A control-trust module',
    typeof controlTrust.recordTrustEvent === 'function',
    'recordTrustEvent exported'
  );

  try {
    const syncOut = execFileSync(
      process.execPath,
      ['.cursor/scripts/sync-control-trust.js', '--json'],
      { cwd: ROOT, encoding: 'utf8', timeout: 10000 }
    );
    const syncJson = JSON.parse(syncOut.trim());
    record('11-B sync-control-trust', syncJson.ok === true, `score=${syncJson.yamlScore}`);
  } catch (e) {
    record('11-B sync-control-trust', false, String(e.message || e));
  }

  controlTrust.saveTrust({ ...controlTrust.loadTrust(), score: 50 });
  await runNode('.cursor/hooks/before-shell.js', '{"command":"rm -rf node_modules"}\n');
  const afterDeny = controlTrust.loadTrust().score;
  record('11-C guardrail deny trust', afterDeny === 40, `score=${afterDeny} expect 40`);

  controlTrust.saveTrust({ ...controlTrust.loadTrust(), score: 50 });
  await runNode(
    '.cursor/hooks/post-tool.js',
    '{"tool_name":"Write","path":"docs/03-analysis/t.control.analysis.md"}\n'
  );
  const afterAnalysis = controlTrust.loadTrust().score;
  record('11-D analysis write trust', afterAnalysis === 53, `score=${afterAnalysis} expect 53`);

  const { stdout: stopOut } = await runNode('.cursor/hooks/stop.js', '{}\n');
  const stopParsed = parseHookOutput(stopOut);
  record(
    '11-E stop trust line',
    stopParsed?.additional_context && /Trust 53\/100/i.test(stopParsed.additional_context),
    (stopOut || '').trim().slice(0, 120)
  );

  const { stdout: failOut } = await runNode(
    '.cursor/hooks/post-tool-failure.js',
    '{"tool_name":"Shell","error":"ENOENT: missing"}\n'
  );
  const afterFail = controlTrust.loadTrust().score;
  record(
    '11-F tool failure trust',
    afterFail === 48 && /Trust/i.test(failOut),
    `score=${afterFail} expect 48`
  );
}

async function step10Phase12Templates() {
  record(
    '12-A bundle manifest',
    exists('.cursor/bundles/MANIFEST.json') && exists('.cursor/bundles/templates/plan.template.md'),
    exists('.cursor/bundles/MANIFEST.json') ? 'manifest + plan.template.md' : 'missing bundle'
  );

  try {
    const listOut = execFileSync(
      process.execPath,
      ['.cursor/scripts/install-templates.js', '--list', '--json'],
      { cwd: ROOT, encoding: 'utf8' }
    );
    const list = JSON.parse(listOut.trim());
    record('12-B bundle list', list.fileCount >= 15, `fileCount=${list.fileCount}`);
  } catch (e) {
    record('12-B bundle list', false, e.message);
  }

  const testRoot = path.join(ROOT, 'docs', 'sprint', '_audit', '_template-test');
  try {
    if (fs.existsSync(testRoot)) fs.rmSync(testRoot, { recursive: true, force: true });
    fs.mkdirSync(testRoot, { recursive: true });
    fs.mkdirSync(path.join(testRoot, '.cursor', 'scripts'), { recursive: true });
    fs.cpSync(
      path.join(ROOT, '.cursor', 'scripts', 'install-templates.js'),
      path.join(testRoot, '.cursor', 'scripts', 'install-templates.js')
    );
    fs.cpSync(path.join(ROOT, '.cursor', 'bundles'), path.join(testRoot, '.cursor', 'bundles'), {
      recursive: true,
    });

    const out = execFileSync(
      process.execPath,
      ['.cursor/scripts/install-templates.js', '--json', '--minimal'],
      { cwd: testRoot, encoding: 'utf8', env: { ...process.env, BKIT_ROOT: testRoot } }
    );
    const data = JSON.parse(out.trim());
    const planOk = fs.existsSync(path.join(testRoot, 'templates', 'plan.template.md'));
    record(
      '12-C install minimal',
      data.ok === true && data.sourceKind === 'bundle' && planOk,
      `copied=${data.filesCopied}`
    );
  } catch (e) {
    record('12-C install minimal', false, e.message);
  } finally {
    try {
      if (fs.existsSync(testRoot)) fs.rmSync(testRoot, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }

  try {
    const out = execFileSync(
      process.execPath,
      ['.cursor/scripts/install-bkit-cursor.js', '--json', '--skip-mcp'],
      { cwd: ROOT, encoding: 'utf8', env: { ...process.env, BKIT_ROOT: ROOT }, timeout: 120000 }
    );
    const data = JSON.parse(out.trim());
    record(
      '12-D install-bkit-cursor',
      data.ok === true && data.steps.some((s) => s.step === 'templates' && s.ok),
      `${data.steps.filter((s) => s.ok).length}/${data.steps.length} steps`
    );
  } catch (e) {
    record('12-D install-bkit-cursor', false, e.message);
  }
}

function buildReport() {
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass);
  const lines = [
    '# bkit Cursor Verification Report (Phase 6–12)',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Root: ${ROOT}`,
    '',
    `## Summary`,
    '',
    `- **Automated:** ${passed}/${results.length} passed`,
    `- **Manual (Cursor UI):** see [AGENTS.md](./AGENTS.md#mcp-ui-check) and [AGENTS.md#hooks-ui-check](./AGENTS.md#hooks-ui-check)`,
    '',
    '## Results',
    '',
    '| Step | Pass | Detail |',
    '|------|------|--------|',
  ];
  for (const r of results) {
    const detail = (r.detail || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
    lines.push(`| ${r.step} | ${r.pass ? '✅' : '❌'} | ${detail.slice(0, 120)} |`);
  }
  if (failed.length) {
    lines.push('', '## Failures', '');
    for (const r of failed) {
      lines.push(`- **${r.step}**: ${r.detail}`);
    }
  }
  lines.push(
    '',
    '## Pass criteria (automated)',
    '',
    '- Steps 0, 1, 2-A, 2-B, 4-A or 4-B, hook deny/allow must pass',
    '- Step 3 (Cursor MCP UI) requires manual confirmation',
    ''
  );
  return lines.join('\n');
}

async function main() {
  await step0Precheck();
  await step1Sync();
  if (!SKIP_MCP) {
    await step2Launchers();
    await step4McpTools();
  } else {
    record('2 MCP skipped', true, '--skip-mcp');
    record('4 MCP skipped', true, '--skip-mcp');
  }
  await step5Hooks();
  await step6ExtendedHooks();
  await step7Phase9Hooks();
  await step8Phase10Bkend();
  await step9Phase11Control();
  await step10Phase12Templates();

  const summary = {
    ok: results.every((r) => r.pass),
    passed: results.filter((r) => r.pass).length,
    total: results.length,
    failed: results.filter((r) => !r.pass).map((r) => r.step),
    results,
  };

  if (REPORT_PATH) {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, buildReport());
  }

  if (JSON_OUT) {
    process.stdout.write(JSON.stringify(summary, null, 2));
  } else {
    process.stdout.write(buildReport());
    if (REPORT_PATH) process.stdout.write(`\n\nReport written: ${REPORT_PATH}\n`);
  }

  process.exit(summary.ok ? 0 : 1);
}

main().catch((err) => {
  process.stderr.write(String(err.stack || err) + '\n');
  process.exit(1);
});
