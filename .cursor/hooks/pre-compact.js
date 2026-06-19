#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — preCompact (CC PreCompact parity)
 * Snapshot PDCA state before context compaction; warn on manual compact during critical phases.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const {
  saveCompactSnapshot,
  isCriticalPhase,
  getPrimaryFeature,
} = require('./lib/pdca-lite');

function main() {
  const input = parseInput(readStdin());
  const trigger = input.trigger || input.reason || 'unknown';

  const snapshot = saveCompactSnapshot({
    trigger,
    context_usage_percent: input.context_usage_percent,
    message_count: input.message_count,
  });

  appendAudit({
    hook: 'preCompact',
    ccEvent: 'PreCompact',
    trigger,
    snapshot: !!snapshot,
  });

  const primary = getPrimaryFeature();
  const critical = isCriticalPhase();
  const parts = [
    'bkit: PDCA state snapshot saved before context compaction.',
  ];

  if (primary) {
    parts.push(`Active: ${primary.feature} (${primary.phase}).`);
  }

  if (trigger === 'manual' && critical && primary) {
    parts.push(
      `Warning: manual compaction during ${primary.phase.toUpperCase()} may lose context. Run pdca status or sync after compact.`
    );
  }

  writeOutput({ user_message: parts.join(' ') });
}

main();
