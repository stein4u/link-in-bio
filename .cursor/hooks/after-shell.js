#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — afterShellExecution
 * Audit completed shell commands (non-blocking).
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { getCommand } = require('./lib/io');

function main() {
  const input = parseInput(readStdin());
  const command = getCommand(input) || input.command || '';
  const exitCode = input.exit_code ?? input.exitCode ?? 0;

  appendAudit({
    hook: 'afterShellExecution',
    command: command.slice(0, 200),
    exitCode,
  });

  if (exitCode !== 0 && command) {
    let context = `Shell exited ${exitCode} for: ${command.slice(0, 120)}. Review output before retrying destructive ops.`;
    if (/npm run dev|next dev/.test(command) && /ENOENT|build-manifest|Compaction failed/.test(String(input.stderr || ''))) {
      context += ' Next.js cache may be corrupt — stop dev, run: npm run clean:next';
    }
    writeOutput({ additional_context: context });
    return;
  }

  writeOutput({});
}

main();
