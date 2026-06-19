#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — stop (CC StopFailure parity)
 * Handle aborted/error stops with recovery hints.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { getPrimaryFeature } = require('./lib/pdca-lite');

function main() {
  const input = parseInput(readStdin());
  const status = input.status || 'completed';
  const loopCount = input.loop_count ?? input.loopCount ?? 0;
  const failed = status === 'error' || status === 'aborted';

  appendAudit({
    hook: 'stopFailure',
    ccEvent: 'StopFailure',
    status,
    loopCount,
    failed,
  });

  if (!failed) {
    writeOutput({});
    return;
  }

  const primary = getPrimaryFeature();
  const parts = [
    `bkit stop-failure: agent ended with status=${status}.`,
    'Save work, check docs/sprint/_audit/hooks.jsonl, retry or use control skill pause.',
  ];
  if (primary) {
    parts.push(`Active PDCA: ${primary.feature} (${primary.phase}).`);
  }

  writeOutput({ followup_message: parts.join(' ') });
}

main();
