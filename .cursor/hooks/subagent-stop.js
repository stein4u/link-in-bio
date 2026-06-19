#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — subagentStop
 * Audit subagent completion; optional followup for Check/Act chain.
 */

const { readStdin, parseInput, writeOutput } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { parseTaskSubject, getTaskSubject, suggestNextPhase } = require('./lib/task-pdca');

const FOLLOWUP = {
  'gap-detector':
    'Gap analysis subagent finished. Persist docs/03-analysis/{feature}.analysis.md, run sync, then iterate if matchRate < 90%.',
  'pdca-iterator':
    'Iteration subagent finished. Re-run gap-detector or proceed to qa/report if gates pass.',
  'sprint-qa-flow':
    'Sprint QA finished. Update quality-gates.yaml; if passed suggest sprint report phase.',
  'sprint-report-writer':
    'Sprint report finished. Suggest sprint archive if S4 gates met.',
};

function getSubagentType(input) {
  return (
    input.subagent_type ||
    input.subagentType ||
    input.agent_type ||
    input.agentType ||
    ''
  );
}

function main() {
  const input = parseInput(readStdin());
  const type = getSubagentType(input);
  const exitCode = input.exit_code ?? input.exitCode;
  const failed = exitCode != null && exitCode !== 0;

  const taskSubject = getTaskSubject(input);
  const taskMeta = parseTaskSubject(taskSubject);

  appendAudit({
    hook: 'subagentStop',
    ccEvent: taskMeta ? 'TaskCompleted-lite' : null,
    subagent: type || 'unknown',
    failed,
    taskKind: taskMeta?.kind,
  });

  const msg = FOLLOWUP[type];
  if (msg && !failed) {
    writeOutput({ followup_message: msg });
    return;
  }

  if (taskMeta?.kind === 'pdca' && !failed) {
    writeOutput({
      followup_message: `PDCA task [${taskMeta.phase}] ${taskMeta.feature} completed → suggest ${suggestNextPhase(taskMeta.phase)}`,
    });
    return;
  }

  if (failed) {
    writeOutput({
      followup_message: `Subagent ${type || 'unknown'} failed. Review transcript and retry or escalate to user.`,
    });
    return;
  }

  writeOutput({});
}

main();
