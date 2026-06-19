'use strict';

const fs = require('fs');
const path = require('path');

const AUDIT_DIR = 'docs/sprint/_audit';
const AUDIT_FILE = 'hooks.jsonl';

function appendAudit(entry) {
  try {
    const dir = path.join(process.cwd(), AUDIT_DIR);
    fs.mkdirSync(dir, { recursive: true });
    const line = JSON.stringify({
      ts: new Date().toISOString(),
      ...entry,
    });
    fs.appendFileSync(path.join(dir, AUDIT_FILE), line + '\n', 'utf8');
  } catch {
    // fail silent — hooks must not break agent flow
  }
}

module.exports = { appendAudit };
