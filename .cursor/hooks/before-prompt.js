#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — beforeSubmitPrompt
 * Injects skill/agent hints when PDCA, sprint, control, pipeline keywords detected.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { detectIntent } = require('./lib/intent');

function main() {
  const input = parseInput(readStdin());
  const prompt =
    input.prompt ||
    input.user_message ||
    input.message ||
    input.text ||
    '';

  const hints = detectIntent(prompt);
  appendAudit({ hook: 'beforeSubmitPrompt', hintCount: hints.length });

  if (hints.length === 0) {
    writeOutput({});
    return;
  }

  writeOutput({
    additional_context: `bkit intent: ${hints.join(' ')}`,
  });
}

main();
