#!/usr/bin/env node
'use strict';

/**
 * CC TeammateIdle adapter — audit team idle events (CC-only; no Cursor hook yet).
 */

const { readStdin, parseInput, writeOutput } = require('../lib/io');
const { appendAudit } = require('../lib/audit');
const { getActiveFeatures } = require('../lib/pdca-lite');

function main() {
  const input = parseInput(readStdin());
  const teammateId = input.teammate_id || input.teammateId || input.agent_id || 'unknown';
  const active = getActiveFeatures();

  appendAudit({
    hook: 'ccTeammateIdle',
    ccEvent: 'TeammateIdle',
    teammateId,
    activePdca: active.length,
  });

  if (active.length > 0) {
    writeOutput({
      additional_context: `bkit TeammateIdle: ${teammateId} idle with ${active.length} active PDCA feature(s). Consider sprint status or pdca next.`,
    });
    return;
  }

  writeOutput({});
}

main();
