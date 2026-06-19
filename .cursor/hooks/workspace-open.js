#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — workspaceOpen (CC CwdChanged parity)
 * Audit workspace root changes; track cwd for multi-root sessions.
 */

const fs = require('fs');
const path = require('path');
const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

const CWD_STATE = path.join(process.cwd(), 'docs', 'sprint', '_audit', 'workspace-roots.json');

function main() {
  const input = parseInput(readStdin());
  const roots = input.workspace_roots || input.workspaceRoots || [];
  let previous = [];

  try {
    if (fs.existsSync(CWD_STATE)) {
      previous = JSON.parse(fs.readFileSync(CWD_STATE, 'utf8')).roots || [];
    }
  } catch {
    // ignore
  }

  const changed =
    previous.length !== roots.length ||
    previous.some((r, i) => r !== roots[i]);

  try {
    fs.mkdirSync(path.dirname(CWD_STATE), { recursive: true });
    fs.writeFileSync(CWD_STATE, JSON.stringify({ ts: new Date().toISOString(), roots }, null, 2));
  } catch {
    // ignore
  }

  appendAudit({
    hook: 'workspaceOpen',
    ccEvent: 'CwdChanged',
    roots,
    changed,
  });

  writeOutput({});
}

main();
