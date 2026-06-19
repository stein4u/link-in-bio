#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — beforeShellExecution
 * Blocks or asks before destructive shell commands (G-001~G-015).
 */

const { readStdin, parseInput, allow, ask, deny, getCommand } = require('./lib/io');
const { matchBashCommand, worstAction, formatRuleList } = require('./lib/guardrails');
const { appendAudit } = require('./lib/audit');
const { recordTrustEvent, formatTrustLine } = require('./lib/control-trust');

const ALTERNATIVES = {
  'G-001': 'Use targeted delete: rm specific paths, or git clean -fd for untracked files.',
  'G-002': 'Avoid force push; rebase locally and push normally, or use --force-with-lease after review.',
  'G-003': 'Use git stash or git reset --soft to preserve changes.',
  'G-009': 'Back up first (pg_dump/mysqldump); use a versioned migration tool.',
};

function main() {
  const input = parseInput(readStdin());
  const command = getCommand(input);

  if (!command) {
    allow();
    return;
  }

  const matched = matchBashCommand(command);
  if (matched.length === 0) {
    allow();
    return;
  }

  const action = worstAction(matched);
  const summary = formatRuleList(matched);
  const alt = matched.map((r) => ALTERNATIVES[r.id]).filter(Boolean).join(' ');

  appendAudit({
    hook: 'beforeShellExecution',
    action,
    command: command.slice(0, 500),
    rules: matched.map((r) => r.id),
  });

  const userMessage = `bkit guardrail: shell command matched ${matched.length} rule(s).`;
  let agentMessage =
    `Destructive shell command flagged.\nRules: ${summary}\n` +
    (alt ? `Safer alternatives: ${alt}` : 'Review command scope before proceeding.');

  if (action === 'deny') {
    const trust = recordTrustEvent('guardrail_trigger', {
      hook: 'beforeShellExecution',
      rules: matched.map((r) => r.id),
    });
    agentMessage += `\n${formatTrustLine(`Δ${trust.delta}`)}`;
    deny(userMessage, agentMessage);
  }

  const trust = recordTrustEvent('guardrail_ask', {
    hook: 'beforeShellExecution',
    rules: matched.map((r) => r.id),
  });
  agentMessage += `\n${formatTrustLine(`Δ${trust.delta}`)}`;
  ask(userMessage, agentMessage);
}

main();
