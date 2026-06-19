#!/usr/bin/env node
'use strict';

/**
 * CC TaskCreated adapter — stdin test / future CC bridge.
 * Cursor equivalent: subagentStart task naming validation.
 */

const { readStdin, parseInput, writeOutput } = require('../lib/io');
const { appendAudit } = require('../lib/audit');
const { parseTaskSubject, getTaskSubject } = require('../lib/task-pdca');

function main() {
  const input = parseInput(readStdin());
  const subject = getTaskSubject(input);
  const parsed = parseTaskSubject(subject);

  appendAudit({
    hook: 'ccTaskCreated',
    ccEvent: 'TaskCreated',
    subject: subject.slice(0, 120),
    parsed: parsed?.kind || 'other',
  });

  if (parsed?.kind === 'pdca') {
    writeOutput({
      additional_context: `bkit TaskCreated: PDCA task [${parsed.phase}] ${parsed.feature}`,
    });
    return;
  }

  if (parsed?.kind === 'sprint') {
    writeOutput({
      additional_context: `bkit TaskCreated: Sprint ${parsed.sprintId} — ${parsed.name}`,
    });
    return;
  }

  if (subject && !parsed) {
    writeOutput({
      additional_context:
        'bkit TaskCreated: non-PDCA task. Use [Plan] feature or Sprint id: name convention.',
    });
    return;
  }

  writeOutput({});
}

main();
