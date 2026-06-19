#!/usr/bin/env node
'use strict';

/**
 * One-shot bootstrap after unzip of bkit-cursor-phaseN.zip
 *
 * Usage:
 *   node .cursor/scripts/install-bkit-cursor.js [--force] [--minimal] [--verify] [--skip-mcp] [--json]
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.env.BKIT_ROOT || process.cwd();

const DOC_DIRS = [
  'docs/00-pm',
  'docs/01-plan/features',
  'docs/02-design/features',
  'docs/03-analysis',
  'docs/04-report/features',
  'docs/05-qa',
  'docs/sprint/_audit',
  'docs/sprint/_control',
  'docs/sprint/_pdca-status',
];

function parseArgs(argv) {
  return {
    force: argv.includes('--force'),
    minimal: argv.includes('--minimal'),
    verify: argv.includes('--verify'),
    skipMcp: argv.includes('--skip-mcp'),
    json: argv.includes('--json'),
  };
}

function runScript(rel, extraArgs = []) {
  return execFileSync(process.execPath, [path.join(ROOT, rel), ...extraArgs], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, BKIT_ROOT: ROOT },
  }).trim();
}

function ensureDocDirs() {
  let created = 0;
  for (const dir of DOC_DIRS) {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) {
      fs.mkdirSync(full, { recursive: true });
      created += 1;
    }
  }
  return { created, total: DOC_DIRS.length };
}

function main() {
  const opts = parseArgs(process.argv);
  const steps = [];

  try {
    const tplArgs = ['--json'];
    if (opts.force) tplArgs.push('--force');
    if (opts.minimal) tplArgs.push('--minimal');
    const tplOut = runScript('.cursor/scripts/install-templates.js', tplArgs);
    steps.push({ step: 'templates', ok: true, detail: JSON.parse(tplOut) });
  } catch (e) {
    steps.push({ step: 'templates', ok: false, detail: e.message });
  }

  try {
    const dirs = ensureDocDirs();
    steps.push({ step: 'docs-dirs', ok: true, detail: dirs });
  } catch (e) {
    steps.push({ step: 'docs-dirs', ok: false, detail: e.message });
  }

  try {
    const control = require('../hooks/lib/control-trust');
    control.ensureControlState();
    steps.push({ step: 'control-state', ok: true, detail: control.getTrustSummary() });
  } catch (e) {
    steps.push({ step: 'control-state', ok: false, detail: e.message });
  }

  for (const script of [
    '.cursor/mcp/sync-cursor-state.js',
    '.cursor/scripts/sync-control-trust.js',
  ]) {
    try {
      const out = runScript(script, ['--json']);
      steps.push({ step: path.basename(script, '.js'), ok: true, detail: JSON.parse(out) });
    } catch (e) {
      steps.push({ step: path.basename(script, '.js'), ok: false, detail: e.message });
    }
  }

  const planExists = fs.existsSync(path.join(ROOT, 'templates/plan.template.md'));
  steps.push({
    step: 'verify-plan-template',
    ok: planExists,
    detail: planExists ? 'templates/plan.template.md' : 'missing',
  });

  if (opts.verify) {
    try {
      const verifyArgs = ['--json'];
      if (opts.skipMcp) verifyArgs.push('--skip-mcp');
      const out = runScript('.cursor/scripts/verify-bkit-cursor.js', verifyArgs);
      const summary = JSON.parse(out);
      steps.push({
        step: 'verify-bkit-cursor',
        ok: summary.ok,
        detail: `${summary.passed}/${summary.total}`,
      });
    } catch (e) {
      steps.push({ step: 'verify-bkit-cursor', ok: false, detail: e.message });
    }
  }

  const ok = steps.every((s) => s.ok);
  const result = { ok, root: ROOT, steps };

  if (opts.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  } else {
    process.stdout.write('bkit Cursor install\n');
    for (const s of steps) {
      process.stdout.write(`  ${s.ok ? '✓' : '✗'} ${s.step}\n`);
    }
    process.stdout.write(ok ? '\nDone.\n' : '\nSome steps failed — see above.\n');
  }

  process.exit(ok ? 0 : 1);
}

if (require.main === module) main();

module.exports = { ensureDocDirs, main };
