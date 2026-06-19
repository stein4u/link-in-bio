'use strict';

/**
 * bkit guardrail rules (ported from lib/control/destructive-detector.js)
 * Standalone for Cursor hooks — no bkit lib dependency.
 */

const GUARDRAIL_RULES = [
  {
    id: 'G-001',
    name: 'Recursive delete',
    pattern: /\b(rm\s+-(r|rf|fr)\b|rm\s+--recursive|rimraf|shutil\.rmtree|Remove-Item\s+-Recurse)/i,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-002',
    name: 'Force push',
    pattern: /\bgit\s+push\s+.*(-f|--force|--force-with-lease)\b/i,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-003',
    name: 'Hard reset',
    pattern: /\bgit\s+reset\s+--hard\b/i,
    severity: 'high',
    defaultAction: 'ask',
  },
  {
    id: 'G-004',
    name: 'Protected branch modification',
    pattern: /\bgit\s+(commit|merge|rebase|push)\b.*\b(main|master|release|production)\b/i,
    severity: 'high',
    defaultAction: 'ask',
  },
  {
    id: 'G-005',
    name: 'Environment file modification',
    pattern: /\b(\.env|\.env\.\w+)\b/i,
    severity: 'high',
    defaultAction: 'ask',
  },
  {
    id: 'G-006',
    name: 'Secret key access',
    pattern: /\b[\w/.-]+(\.key|\.pem|\.p12|\.pfx|\.jks|\.keystore)\b/i,
    severity: 'high',
    defaultAction: 'ask',
  },
  {
    id: 'G-007',
    name: 'Mass file deletion',
    pattern: /\b(rm|del|delete|remove)\b.*(\s+\S+){5,}/i,
    severity: 'medium',
    defaultAction: 'ask',
  },
  {
    id: 'G-008',
    name: 'Root directory operations',
    pattern: /\b(rm|mv|cp|chmod|chown)\s+.*\s+\/\s*$/,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-009',
    name: 'SQL table/database drop',
    pattern: /\bDROP\s+(TABLE|DATABASE|SCHEMA|INDEX|VIEW|TRIGGER|PROCEDURE|FUNCTION)\b/i,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-010',
    name: 'SQL TRUNCATE / ALTER DROP COLUMN',
    pattern: /\b(TRUNCATE\s+TABLE\b|ALTER\s+TABLE\s+\S+\s+DROP\s+COLUMN)\b/i,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-010b',
    name: 'DELETE without WHERE clause',
    pattern: /\bDELETE\s+FROM\s+[\w.]+(?![\s\S]*\bWHERE\b)/i,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-011',
    name: 'NoSQL collection drop',
    pattern: /\b(db\.\w+\.drop\s*\(\s*\)|dropDatabase\s*\(\s*\)|FLUSHALL\b|FLUSHDB\b)/i,
    severity: 'critical',
    defaultAction: 'deny',
  },
  {
    id: 'G-012',
    name: 'Infrastructure destruction',
    pattern: /\b(kubectl\s+delete|terraform\s+destroy|aws\s+ec2\s+terminate|helm\s+uninstall)\b/i,
    severity: 'high',
    defaultAction: 'ask',
  },
];

const BASH_EXTRA_DENY = [
  { pattern: /> \/dev\//i, name: 'Device write', id: 'G-013' },
  { pattern: /\bmkfs\b/i, name: 'Filesystem creation', id: 'G-014' },
  { pattern: /\bdd\s+if=/i, name: 'Low-level disk operation', id: 'G-015' },
];

const PDCA_DOC_PATTERNS = [
  /docs\/01-plan\/.*\.plan\.md$/i,
  /docs\/02-design\/.*\.design\.md$/i,
  /docs\/03-analysis\/.*\.analysis\.md$/i,
  /docs\/04-report\/.*\.report\.md$/i,
  /docs\/05-qa\/.*\.qa-report\.md$/i,
  /docs\/00-pm\/.*\.prd\.md$/i,
];

const SOURCE_EXT = /\.(ts|tsx|js|jsx|py|go|rs|java|vue|svelte|cs|rb|php)$/i;

function matchFilePath(filePath) {
  const matched = [];
  const base = require('path').basename(filePath);
  if (/^\.env(\.[A-Za-z0-9_-]+)?$/i.test(base)) {
    matched.push(GUARDRAIL_RULES.find((r) => r.id === 'G-005'));
  }
  if (/\.(key|pem|p12|pfx|jks|keystore)$/i.test(base)) {
    matched.push(GUARDRAIL_RULES.find((r) => r.id === 'G-006'));
  }
  return matched.filter(Boolean);
}

function matchRules(text, rules = GUARDRAIL_RULES) {
  const matched = [];
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      matched.push(rule);
    }
  }
  return matched;
}

function matchBashCommand(command) {
  const matched = matchRules(command);
  for (const extra of BASH_EXTRA_DENY) {
    if (extra.pattern.test(command)) {
      matched.push({
        id: extra.id,
        name: extra.name,
        severity: 'critical',
        defaultAction: 'deny',
      });
    }
  }
  return matched;
}

function worstAction(rules) {
  if (rules.some((r) => r.defaultAction === 'deny')) return 'deny';
  if (rules.some((r) => r.defaultAction === 'ask')) return 'ask';
  return 'allow';
}

function formatRuleList(rules) {
  return rules.map((r) => `${r.id} ${r.name} [${r.severity}]`).join('; ');
}

function isPdcaDocPath(filePath) {
  return PDCA_DOC_PATTERNS.some((p) => p.test(filePath));
}

function isSourceFile(filePath) {
  return SOURCE_EXT.test(filePath);
}

function extractFeature(filePath) {
  const m = filePath.match(/(?:features|modules)\/([^/]+)\//i);
  return m ? m[1] : null;
}

function designDocPath(feature) {
  if (!feature) return null;
  const fs = require('fs');
  const path = require('path');
  const candidates = [
    `docs/02-design/features/${feature}.design.md`,
    `docs/02-design/${feature}.design.md`,
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(process.cwd(), c))) return c;
  }
  return null;
}

function lineCount(content) {
  if (!content) return 0;
  return content.split('\n').length;
}

function classifyPdcaLevel(lines) {
  if (lines < 50) return 'none';
  if (lines < 200) return 'light';
  if (lines < 1000) return 'recommended';
  return 'required';
}

module.exports = {
  GUARDRAIL_RULES,
  matchFilePath,
  matchRules,
  matchBashCommand,
  worstAction,
  formatRuleList,
  isPdcaDocPath,
  isSourceFile,
  extractFeature,
  designDocPath,
  lineCount,
  classifyPdcaLevel,
};
