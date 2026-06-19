#!/usr/bin/env node
'use strict';

/**
 * bkit Cursor hook — preToolUse (Write|Edit)
 * Guardrails + PDCA design-first guidance (guide, don't block except critical).
 */

const path = require('path');
const { readStdin, parseInput, allow, ask, deny, getFilePath, getFileContent } = require('./lib/io');
const {
  matchRules,
  matchFilePath,
  worstAction,
  formatRuleList,
  isPdcaDocPath,
  isSourceFile,
  extractFeature,
  designDocPath,
  lineCount,
  classifyPdcaLevel,
} = require('./lib/guardrails');
const { appendAudit } = require('./lib/audit');
const { recordTrustEvent, formatTrustLine } = require('./lib/control-trust');

function main() {
  const input = parseInput(readStdin());
  const filePath = getFilePath(input);
  const content = getFileContent(input);

  if (!filePath) {
    allow();
    return;
  }

  const normalized = filePath.replace(/\\/g, '/');
  const scanText = `${normalized}\n${content || ''}`;
  const matched = [...matchFilePath(normalized), ...matchRules(scanText)];
  const seen = new Set();
  const unique = matched.filter((r) => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
  const action = worstAction(unique);

  if (unique.length > 0) {
    appendAudit({
      hook: 'preToolUse',
      action,
      filePath: normalized,
      rules: unique.map((r) => r.id),
    });

    const summary = formatRuleList(unique);
    const userMessage = `bkit guardrail: write to ${normalized} matched ${unique.length} rule(s).`;
    const agentMessage = `File write flagged.\nRules: ${summary}`;

    if (action === 'deny') {
      const trust = recordTrustEvent('guardrail_trigger', {
        hook: 'preToolUse',
        filePath: normalized,
        rules: unique.map((r) => r.id),
      });
      deny(userMessage, `${agentMessage}\n${formatTrustLine(`Δ${trust.delta}`)}`);
    }
    if (action === 'ask') {
      const trust = recordTrustEvent('guardrail_ask', {
        hook: 'preToolUse',
        filePath: normalized,
        rules: unique.map((r) => r.id),
      });
      ask(userMessage, `${agentMessage}\n${formatTrustLine(`Δ${trust.delta}`)}`);
      return;
    }
  }

  const hints = [];

  if (isPdcaDocPath(normalized)) {
    hints.push(
      '[PDCA] Prefer pdca skill workflow for plan/design/analysis/report docs so templates and status tracking apply.'
    );
  }

  if (isSourceFile(normalized) && content) {
    const lines = lineCount(content);
    const level = classifyPdcaLevel(lines);
    const feature = extractFeature(normalized);
    const design = feature ? designDocPath(feature) : null;

    if (level === 'recommended' && feature && !design) {
      hints.push(
        `[PDCA] Feature "${feature}" change (~${lines} lines). Design doc recommended: docs/02-design/features/${feature}.design.md`
      );
    }
    if (level === 'required' && feature && !design) {
      hints.push(
        `[PDCA] Major change (~${lines} lines) without design doc for "${feature}". Run pdca design ${feature} first.`
      );
    }
    if (design) {
      hints.push(`[PDCA] Design doc exists: ${design} — implement to match spec.`);
    }
  }

  if (hints.length > 0) {
    appendAudit({ hook: 'preToolUse', action: 'allow_with_context', filePath: normalized });
    allow({ agent_message: hints.join('\n') });
    return;
  }

  allow();
}

main();
