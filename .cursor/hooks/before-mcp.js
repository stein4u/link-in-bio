#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — beforeMCPExecution
 * Audit MCP calls; allow bkit-pdca / bkit-analysis tools by default.
 */

const { readStdin, parseInput, writeOutput, allow } = require('./lib/io');
const { appendAudit } = require('./lib/audit');

function main() {
  const input = parseInput(readStdin());
  const server =
    input.server_name ||
    input.serverName ||
    input.mcp_server ||
    '';
  const tool =
    input.tool_name ||
    input.toolName ||
    input.name ||
    '';

  appendAudit({ hook: 'beforeMCPExecution', server, tool });

  const combined = `${server} ${tool}`.toLowerCase();
  if (combined.includes('bkit')) {
    allow();
    return;
  }

  writeOutput({});
}

main();
