#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — stop
 * PDCA next-step hints + trust score summary.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { isPaused, formatTrustLine } = require('./lib/control-trust');
const { getActiveFeatures } = require('./lib/pdca-lite');

function nextAction(phase) {
  const map = {
    pm: 'plan',
    plan: 'design',
    design: 'do (get approval first)',
    do: 'analyze (gap-detector)',
    analyze: 'iterate or qa',
    iterate: 're-analyze or qa',
    qa: 'report',
    report: 'archive',
  };
  return map[phase] || 'check pdca status';
}

function main() {
  parseInput(readStdin());

  const trustLine = formatTrustLine();

  if (isPaused()) {
    appendAudit({ hook: 'stop', action: 'skipped_paused' });
    writeOutput({ additional_context: trustLine });
    return;
  }

  const active = getActiveFeatures();
  appendAudit({ hook: 'stop', activePdca: active.length });

  const parts = [trustLine];

  if (active.length > 0) {
    const lines = active
      .slice(0, 3)
      .map((f) => `${f.feature} (${f.phase}) → ${nextAction(f.phase)}`);
    parts.push(
      'bkit stop: active PDCA —',
      lines.join('; '),
      'Use pdca skill or bkit_pdca_status MCP.'
    );
  }

  writeOutput({ additional_context: parts.join(' ') });
}

main();
