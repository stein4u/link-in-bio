#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — sessionStart (CC InstructionsLoaded parity)
 * Marks bkit instructions loaded; audit AGENTS.md presence.
 */

const fs = require('fs');
const path = require('path');
const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

function main() {
  const input = parseInput(readStdin());
  const agentsPath = path.join(process.cwd(), 'AGENTS.md');
  const hasAgents = fs.existsSync(agentsPath);

  appendAudit({
    hook: 'instructionsLoaded',
    ccEvent: 'InstructionsLoaded',
    hasAgents,
    session_id: input.session_id || input.sessionId,
  });

  writeOutput({
    env: { BKIT_INSTRUCTIONS_LOADED: '1' },
  });
}

main();
