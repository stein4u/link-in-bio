'use strict';

const PDCA_PATTERN = /^\[(PM|Plan|Design|Do|Check|Act|Report|Deploy|Archive)\]\s+(.+)/i;
const SPRINT_PATTERN = /^Sprint\s+([a-z][a-z0-9-]*[a-z0-9])\s*:\s*(.+)/i;

const NEXT_PHASE = {
  pm: 'plan',
  plan: 'design',
  design: 'do',
  do: 'analyze (gap-detector)',
  check: 'act or iterate',
  act: 'report',
  report: 'archive',
  deploy: 'archive',
};

function parseTaskSubject(subject) {
  if (!subject || typeof subject !== 'string') return null;

  const pdca = subject.match(PDCA_PATTERN);
  if (pdca) {
    return {
      kind: 'pdca',
      phase: pdca[1].toLowerCase(),
      feature: pdca[2].trim(),
    };
  }

  const sprint = subject.match(SPRINT_PATTERN);
  if (sprint) {
    return {
      kind: 'sprint',
      sprintId: sprint[1],
      name: sprint[2].trim(),
    };
  }

  return null;
}

function getTaskSubject(input) {
  return (
    input.task_subject ||
    input.taskSubject ||
    input.subject ||
    input.tool_input?.subject ||
    input.tool_input?.task_subject ||
    ''
  );
}

function suggestNextPhase(phase) {
  return NEXT_PHASE[phase] || 'check pdca status';
}

module.exports = {
  parseTaskSubject,
  getTaskSubject,
  suggestNextPhase,
};
