#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — beforeSubmitPrompt (CC PostCompact parity)
 * Validates PDCA integrity after context compaction on next user prompt.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const {
  hasCompactPending,
  clearCompactPending,
  validateAfterCompact,
} = require('./lib/pdca-lite');

function main() {
  parseInput(readStdin());

  if (!hasCompactPending()) {
    writeOutput({});
    return;
  }

  const result = validateAfterCompact();
  clearCompactPending();

  appendAudit({
    hook: 'postCompact',
    ccEvent: 'PostCompact',
    ok: result.ok,
    issueCount: result.issues.length,
  });

  if (result.ok) {
    writeOutput({
      additional_context:
        'bkit post-compact: PDCA state validated after context compaction. Run sync-cursor-state if docs changed.',
    });
    return;
  }

  writeOutput({
    additional_context: `bkit post-compact: ${result.issues.join('; ')}. Check docs/sprint/_pdca-status/ and run node .cursor/mcp/sync-cursor-state.js`,
  });
}

main();
