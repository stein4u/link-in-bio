#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — afterAgentThought
 * Observational audit of agent reasoning blocks.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

function main() {
  const input = parseInput(readStdin());
  const duration = input.duration_ms ?? input.durationMs;
  const textLen = (input.text || '').length;

  appendAudit({
    hook: 'afterAgentThought',
    duration_ms: duration,
    textLen,
  });

  writeOutput({});
}

main();
