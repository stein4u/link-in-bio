#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — afterMCPExecution
 * Audit MCP tool completion; hint sync after bkit MCP writes.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

function main() {
  const input = parseInput(readStdin());
  const server = input.server_name || input.serverName || input.mcp_server || '';
  const tool = input.tool_name || input.toolName || '';
  const failed = input.error || input.failed === true;

  appendAudit({
    hook: 'afterMCPExecution',
    server,
    tool,
    failed: !!failed,
  });

  writeOutput({});
}

main();
