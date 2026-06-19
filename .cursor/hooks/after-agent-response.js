#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — afterAgentResponse
 * Audit agent completions; detect PDCA completion phrases (CC TaskCompleted lite).
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { getPrimaryFeature } = require('./lib/pdca-lite');

const COMPLETION_RE =
  /\b(pdca|phase|sprint)\s+(complete|completed|done|finished)\b/i;

function main() {
  const input = parseInput(readStdin());
  const text = input.text || input.response || '';

  const matched = COMPLETION_RE.test(text);
  const primary = getPrimaryFeature();

  appendAudit({
    hook: 'afterAgentResponse',
    ccEvent: matched ? 'TaskCompleted-lite' : null,
    matched,
    feature: primary?.feature,
  });

  writeOutput({});
}

main();
