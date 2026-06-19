#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — sessionEnd
 * Audit session end; optional PDCA sync.
 */

const fs = require('fs');
const path = require('path');
const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

function main() {
  const input = parseInput(readStdin());
  const sessionId = input.session_id || input.sessionId || 'unknown';
  const reason = input.reason || 'other';

  appendAudit({ hook: 'sessionEnd', sessionId, reason });

  const historyPath = path.join(process.cwd(), 'docs', 'sprint', '_audit', 'session-history.jsonl');
  try {
    fs.mkdirSync(path.dirname(historyPath), { recursive: true });
    fs.appendFileSync(
      historyPath,
      JSON.stringify({ at: new Date().toISOString(), sessionId, reason }) + '\n'
    );
  } catch {
    // fail-silent
  }

  try {
    require('../mcp/sync-cursor-state').main();
  } catch {
    // optional
  }

  writeOutput({});
}

main();
