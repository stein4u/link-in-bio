#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — postToolUse Shell (CC unified-bash-post lite)
 * Audit shell completion; hint on test/build failures.
 */

const { readStdin, parseInput, writeOutput, getCommand } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { recordTrustEvent, formatTrustLine } = require('./lib/control-trust');

function main() {
  const input = parseInput(readStdin());
  const command = getCommand(input);
  const exitCode = input.exit_code ?? input.exitCode ?? 0;
  const failed = exitCode !== 0;

  appendAudit({
    hook: 'postToolUse',
    ccEvent: 'PostToolUse-Bash',
    command: command.slice(0, 120),
    exitCode,
    failed,
  });

  if (failed && /npm test|pytest|jest|vitest|cargo test|go test/.test(command)) {
    const trust = recordTrustEvent('test_failure', { hook: 'postToolUse', command: command.slice(0, 80) });
    writeOutput({
      additional_context: [
        'bkit: test command failed. Review output before continuing PDCA check/act phases.',
        formatTrustLine(`Δ${trust.delta}`),
      ].join(' '),
    });
    return;
  }

  if (failed && /npm run (build|lint)|next build/.test(command)) {
    let hint = 'bkit: Next.js build/lint failed. Check unresolved @/ imports (npm run verify:app).';
    if (/ENOENT.*\.next|build-manifest|Compaction failed/.test(String(input.stderr || input.output || ''))) {
      hint += ' Stop dev server, run: npm run clean:next, then npm run dev.';
    }
    writeOutput({ additional_context: hint });
    return;
  }

  writeOutput({});
}

main();
