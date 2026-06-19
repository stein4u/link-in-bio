#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — beforeShellExecution + preToolUse (CC PermissionRequest parity)
 * Auto-allow safe docs/.bkit writes at L2+; deny known destructive patterns.
 */

const { readStdin, parseInput, writeOutput, allow, deny, getCommand, getFilePath } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { getAutomationLevel } = require('./lib/pdca-lite');

const SAFE_BASH_PREFIXES = [
  'node ',
  'npm run',
  'npm test',
  'npm build',
  'cat ',
  'ls ',
  'find ',
  'grep ',
  'rg ',
  'git status',
  'git log',
  'git diff',
  'echo ',
];

const ALWAYS_DENY = [
  'rm -rf /',
  'git push --force',
  'git push -f ',
  'git reset --hard',
  'chmod 777',
  'mkfs.',
  'dd if=',
];

const SAFE_WRITE_DIRS = ['docs/', '.bkit/', '.bkit\\'];

function isShellHook(input) {
  return !!(input.command || input.tool_input?.command);
}

function checkShell(command) {
  const cmd = (command || '').trim();
  for (const pat of ALWAYS_DENY) {
    if (cmd.includes(pat)) {
      return { decision: 'deny', reason: `Blocked dangerous command pattern: ${pat}` };
    }
  }
  const level = getAutomationLevel();
  if (level >= 2) {
    for (const prefix of SAFE_BASH_PREFIXES) {
      if (cmd.startsWith(prefix)) {
        return { decision: 'allow', reason: 'L2+ safe bash auto-allow' };
      }
    }
  }
  return { decision: 'pass' };
}

function checkWrite(filePath) {
  const p = (filePath || '').replace(/\\/g, '/');
  const level = getAutomationLevel();
  if (level >= 2) {
    for (const dir of SAFE_WRITE_DIRS) {
      if (p.startsWith(dir.replace('\\', '/'))) {
        return { decision: 'allow', reason: 'L2+ safe docs/.bkit write' };
      }
    }
  }
  return { decision: 'pass' };
}

function main() {
  const input = parseInput(readStdin());
  let result = { decision: 'pass' };

  if (isShellHook(input)) {
    result = checkShell(getCommand(input));
  } else {
    const filePath = getFilePath(input);
    const tool = input.tool_name || input.tool || '';
    if (filePath && /Write|Edit/i.test(tool)) {
      result = checkWrite(filePath);
    }
  }

  appendAudit({
    hook: 'permissionRequest',
    ccEvent: 'PermissionRequest',
    decision: result.decision,
  });

  if (result.decision === 'deny') {
    deny(result.reason, result.reason);
    return;
  }

  if (result.decision === 'allow') {
    allow({ agent_message: `bkit permission: ${result.reason}` });
    return;
  }

  writeOutput({});
}

main();
