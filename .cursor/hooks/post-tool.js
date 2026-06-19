#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — postToolUse (Write|Edit)
 * Audit writes; trust score on PDCA/source/analysis; sync hints.
 */

const path = require('path');
const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { recordTrustEvent, formatTrustLine } = require('./lib/control-trust');

function isPdcaDoc(filePath) {
  const p = filePath.replace(/\\/g, '/');
  return /^docs\/(0[0-5]|sprint)/.test(p) || p.includes('/features/');
}

function isAnalysisDoc(filePath) {
  return /\.analysis\.md$/i.test(filePath.replace(/\\/g, '/'));
}

function isArchiveMeta(filePath) {
  const p = filePath.replace(/\\/g, '/');
  return p.includes('docs/sprint/') && p.endsWith('sprint.meta.yaml');
}

function isSourceWrite(filePath) {
  const p = filePath.replace(/\\/g, '/');
  if (p.startsWith('docs/')) return false;
  if (p.startsWith('.cursor/')) return false;
  return /\.(ts|tsx|js|jsx|py|go|rs|java|vue|svelte)$/.test(p);
}

function main() {
  const input = parseInput(readStdin());
  const tool = input.tool_name || input.toolName || '';
  const filePath = input.path || input.file_path || input.filePath || '';

  appendAudit({
    hook: 'postToolUse',
    tool,
    path: filePath,
    action: 'completed',
  });

  const hints = [];
  let trustResult = null;

  if (isArchiveMeta(filePath)) {
    trustResult = recordTrustEvent('sprint_archive', { hook: 'postToolUse', path: filePath });
  } else if (isAnalysisDoc(filePath)) {
    trustResult = recordTrustEvent('analysis_write', { hook: 'postToolUse', path: filePath });
    hints.push('Analysis doc written — gate check proxy (+trust). Run sync-cursor-state.');
  } else if (isPdcaDoc(filePath)) {
    trustResult = recordTrustEvent('pdca_doc_write', { hook: 'postToolUse', path: filePath });
    hints.push('PDCA doc updated. Consider: node .cursor/mcp/sync-cursor-state.js');
  } else if (isSourceWrite(filePath)) {
    trustResult = recordTrustEvent('tool_success', { hook: 'postToolUse', path: filePath });
    hints.push(
      'Source file written. Ensure design in docs/02-design/; run gap analysis when done.'
    );
  }

  if (trustResult && trustResult.delta) {
    hints.push(formatTrustLine(`Δ${trustResult.delta}`));
  }

  if (hints.length > 0) {
    writeOutput({ additional_context: hints.join(' ') });
  } else {
    writeOutput({});
  }
}

main();
