#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — postToolUseFailure
 * Classify failure and inject recovery hints.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { getToolName } = require('./lib/io');
const { recordTrustEvent, formatTrustLine } = require('./lib/control-trust');

function classify(error, tool) {
  const err = String(error || '').toLowerCase();
  if (err.includes('permission') || err.includes('denied') || err.includes('eacces')) {
    return `${tool}: permission denied — check path and hooks guardrails.`;
  }
  if (err.includes('enoent') || err.includes('no such file')) {
    return `${tool}: file not found — verify path; run: node .cursor/scripts/install-bkit-cursor.js`;
  }
  if (err.includes('timeout') || err.includes('timed out')) {
    return `${tool}: timeout — retry with smaller scope.`;
  }
  if (err.includes('syntax') || err.includes('parse')) {
    return `${tool}: syntax/parse error — fix input before retry.`;
  }
  return `${tool} failed — review error and retry or use alternate approach.`;
}

function main() {
  const input = parseInput(readStdin());
  const tool = getToolName(input) || input.tool_name || 'unknown';
  const error = input.error || input.errorMessage || input.message || '';
  const interrupted = input.is_interrupt === true;

  appendAudit({
    hook: 'postToolUseFailure',
    tool,
    interrupted,
    error: String(error).slice(0, 200),
  });

  if (interrupted) {
    recordTrustEvent('user_interrupt', { hook: 'postToolUseFailure', tool });
    writeOutput({});
    return;
  }

  const trust = recordTrustEvent('tool_failure', { hook: 'postToolUseFailure', tool });
  writeOutput({
    additional_context: `bkit recovery: ${classify(error, tool)} ${formatTrustLine(`Δ${trust.delta}`)}`,
  });
}

main();
