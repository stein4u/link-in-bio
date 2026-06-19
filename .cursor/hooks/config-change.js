#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — preToolUse (CC ConfigChange parity)
 * Audit and warn on dangerous .cursor / hooks / MCP config changes.
 */

const fs = require('fs');
const path = require('path');
const { readStdin, parseInput, writeOutput, getFilePath, getFileContent } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

const DANGEROUS_PATTERNS = [
  'dangerouslyDisableSandbox',
  'excludedCommands',
  'autoAllowBashIfSandboxed',
  'chmod 777',
  'allowRead',
];

function isConfigPath(filePath) {
  const p = filePath.replace(/\\/g, '/');
  return (
    p.includes('.cursor/') ||
    p.endsWith('hooks.json') ||
    p.endsWith('mcp.json') ||
    p.includes('.cursor\\')
  );
}

function main() {
  const input = parseInput(readStdin());
  const filePath = getFilePath(input);
  const content = getFileContent(input);
  const source = input.source || 'preToolUse';

  if (!isConfigPath(filePath)) {
    writeOutput({});
    return;
  }

  const hits = DANGEROUS_PATTERNS.filter((pat) => content.includes(pat));

  appendAudit({
    hook: 'configChange',
    ccEvent: 'ConfigChange',
    source,
    path: filePath,
    dangerous: hits,
  });

  if (hits.length > 0) {
    writeOutput({
      additional_context: `bkit config-change: SECURITY WARNING — dangerous patterns in ${filePath}: ${hits.join(', ')}`,
    });
    return;
  }

  writeOutput({});
}

main();
