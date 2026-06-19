'use strict';

/**
 * Lightweight intent hints for beforeSubmitPrompt hook (no lib/ dependency).
 */

const RULES = [
  {
    pattern: /\b(pdca|plan|design|analyze|iterate|gap\s*analysis|갭\s*분석|설계|분석|계획)\b/i,
    hint: 'PDCA workflow: use pdca skill; Check=gap-detector, Act=pdca-iterator.',
  },
  {
    pattern: /\b(sprint|master\s*plan|스프린트|마스터\s*플랜)\b/i,
    hint: 'Sprint: use sprint skill; qa=sprint-qa-flow, report=sprint-report-writer.',
  },
  {
    pattern: /\b(control|trust\s*score|automation\s*level|L[0-4]\b|자동화\s*레벨)\b/i,
    hint: 'Automation: control skill; state in docs/sprint/_control/.',
  },
  {
    pattern: /\b(pipeline|phase\s*[1-9]|development\s*order|개발\s*파이프라인|뭐부터)\b/i,
    hint: 'Greenfield: development-pipeline skill or pipeline-guide subagent.',
  },
  {
    pattern: /\b(bkend|BaaS|로그인|회원가입|인증|signup|signin|presigned|CRUD|data\s*model)\b/i,
    hint: 'Dynamic BaaS: bkend-expert subagent + bkend-quickstart/data/auth/storage skills; MCP in .cursor/mcp.json.',
  },
  {
    pattern: /\b(qa|test\s*plan|zero\s*script|제로\s*스크립트)\b/i,
    hint: 'QA: qa-lead team; sprint QA=sprint-qa-flow; logs=zero-script-qa skill.',
  },
];

function detectIntent(prompt) {
  if (!prompt || prompt.length < 3) return [];
  const hints = [];
  for (const rule of RULES) {
    if (rule.pattern.test(prompt)) hints.push(rule.hint);
  }
  return hints;
}

module.exports = { detectIntent, RULES };
