#!/usr/bin/env node
'use strict';

/**
 * CC TaskCompleted adapter — stdin test / future CC bridge.
 * Cursor equivalent: subagentStop + afterAgentResponse lite.
 */

const { readStdin, parseInput, writeOutput } = require('../lib/io');
const { appendAudit } = require('../lib/audit');
const { parseTaskSubject, getTaskSubject, suggestNextPhase } = require('../lib/task-pdca');

function main() {
  const input = parseInput(readStdin());
  const subject = getTaskSubject(input);
  const parsed = parseTaskSubject(subject);

  appendAudit({
    hook: 'ccTaskCompleted',
    ccEvent: 'TaskCompleted',
    subject: subject.slice(0, 120),
    parsed: parsed?.kind,
  });

  if (!parsed || parsed.kind !== 'pdca') {
    writeOutput({});
    return;
  }

  writeOutput({
    additional_context: `bkit TaskCompleted: [${parsed.phase}] ${parsed.feature} done → suggest ${suggestNextPhase(parsed.phase)}`,
  });
}

main();
