#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — afterFileEdit (CC FileChanged parity)
 * Audit PDCA doc edits; log gap-detector suggestion during active phases.
 */

const path = require('path');
const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { getPrimaryFeature, CRITICAL_PHASES } = require('./lib/pdca-lite');

const PDCA_DOC_DIRS = ['docs/01-plan/', 'docs/02-design/'];

function normalizePath(filePath) {
  if (!filePath) return '';
  const rel = path.isAbsolute(filePath)
    ? path.relative(process.cwd(), filePath)
    : filePath;
  return rel.replace(/\\/g, '/');
}

function main() {
  const input = parseInput(readStdin());
  const filePath = normalizePath(input.file_path || input.path || '');

  const isPdcaDoc = PDCA_DOC_DIRS.some((dir) => filePath.includes(dir));
  const primary = getPrimaryFeature();
  const activePhase = primary?.phase;
  const suggestGap =
    isPdcaDoc &&
    activePhase &&
    CRITICAL_PHASES.includes(activePhase);

  appendAudit({
    hook: 'afterFileEdit',
    ccEvent: 'FileChanged',
    path: filePath,
    isPdcaDoc,
    suggestGap,
  });

  writeOutput({});
}

main();
