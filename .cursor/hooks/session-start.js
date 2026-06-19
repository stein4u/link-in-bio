#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — sessionStart
 * Ensures audit dirs exist and injects brief PDCA context.
 */

const fs = require('fs');
const path = require('path');
const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { ensureControlState, formatTrustLine } = require('./lib/control-trust');

const DIRS = [
  'docs/sprint/_audit',
  'docs/sprint/_control',
  'docs/sprint/_pdca-status',
  'docs/00-pm',
  'docs/01-plan/features',
  'docs/02-design/features',
  'docs/03-analysis',
  'docs/04-report/features',
  'docs/05-qa',
];

function main() {
  parseInput(readStdin());

  for (const dir of DIRS) {
    try {
      fs.mkdirSync(path.join(process.cwd(), dir), { recursive: true });
    } catch {
      // ignore
    }
  }

  ensureControlState();
  appendAudit({ hook: 'sessionStart', action: 'init' });

  try {
    require('../mcp/sync-cursor-state').main();
  } catch {
    // MCP bridge optional
  }

  const context = [
    'bkit Cursor active (Phase 12: templates bundle + control trust + hooks).',
    'Pipeline: development-pipeline skill, phase-1~9, starter/dynamic/enterprise.',
    'Control: control skill (L0-L4); trust in docs/sprint/_control/. sync: node .cursor/scripts/sync-control-trust.js',
    'Templates: node .cursor/scripts/install-bkit-cursor.js (one-shot) or install-templates.js',
    formatTrustLine(),
    'MCP: bkit-pdca + bkit-analysis when enabled in Settings → MCP.',
    'Docs=Code: design in docs/02-design/ before large implementation.',
    'PDCA docs: docs/00-pm ~ docs/05-qa. Sprint: docs/sprint/.',
  ].join(' ');

  writeOutput({ additional_context: context });
}

main();
