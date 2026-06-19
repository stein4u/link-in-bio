#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — subagentStart
 * Audit subagent spawns; inject brief role context for bkit agents.
 */

const { readStdin, parseInput, writeOutput, allow } = require('./lib/io');
const { appendAudit } = require('./lib/audit');
const { parseTaskSubject, getTaskSubject } = require('./lib/task-pdca');

const AGENT_HINTS = {
  'gap-detector': 'Read-only design vs code analysis; output to docs/03-analysis/.',
  'pdca-iterator': 'Fix gaps then re-run gap-detector until matchRate >= 90%.',
  'sprint-orchestrator': 'Sequential dispatch; qa=sprint-qa-flow, report=sprint-report-writer.',
  'sprint-qa-flow': 'S1 7-layer hops sequential per feature; write quality-gates.yaml.',
  'sprint-report-writer': 'Use templates/sprint/report.template.md → docs/sprint/{id}/report.md.',
  'sprint-master-planner': 'Use templates/sprint/ for prd/plan/design/master-plan.',
  'qa-lead': 'Orchestrate qa-test-planner, generator, debug-analyst, qa-monitor.',
  'pm-lead': 'Parallel pm-discovery, pm-strategy, pm-research → pm-prd.',
  'bkend-expert': 'Call get_context first; bkend-* skills; update data-model.md + api-spec.md.',
};

function getSubagentType(input) {
  return (
    input.subagent_type ||
    input.subagentType ||
    input.agent_type ||
    input.agentType ||
    input.tool_input?.subagent_type ||
    input.tool_input?.agent_type ||
    ''
  );
}

function main() {
  const input = parseInput(readStdin());
  const type = getSubagentType(input);

  const taskSubject = getTaskSubject(input);
  const taskMeta = parseTaskSubject(taskSubject);

  appendAudit({
    hook: 'subagentStart',
    ccEvent: taskMeta ? 'TaskCreated-lite' : null,
    subagent: type || 'unknown',
    taskKind: taskMeta?.kind,
  });

  const messages = [];
  if (taskMeta?.kind === 'pdca') {
    messages.push(`PDCA task [${taskMeta.phase}] ${taskMeta.feature}`);
  } else if (taskMeta?.kind === 'sprint') {
    messages.push(`Sprint task ${taskMeta.sprintId}: ${taskMeta.name}`);
  }

  const hint = AGENT_HINTS[type];
  if (hint) {
    messages.push(`bkit subagent ${type}: ${hint}`);
  }

  if (messages.length > 0) {
    writeOutput({
      permission: 'allow',
      agent_message: messages.join(' — '),
    });
    return;
  }

  allow();
}

main();
