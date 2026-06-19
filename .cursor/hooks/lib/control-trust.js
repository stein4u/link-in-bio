'use strict';

/**
 * Lightweight trust score + automation state for Cursor hooks (Phase 11).
 * Primary store: docs/sprint/_control/trust-score.yaml + automation.yaml
 * Optional bridge: lib/control/trust-engine.js when full bkit repo present.
 */

const fs = require('fs');
const path = require('path');

const CONTROL_DIR = path.join(process.cwd(), 'docs', 'sprint', '_control');
const AUTOMATION_PATH = path.join(CONTROL_DIR, 'automation.yaml');
const TRUST_PATH = path.join(CONTROL_DIR, 'trust-score.yaml');
const TRUST_HISTORY = path.join(CONTROL_DIR, 'trust-history.jsonl');

const LEVEL_THRESHOLDS = { L0: 0, L1: 20, L2: 40, L3: 65, L4: 85 };

const EVENT_DELTAS = {
  guardrail_trigger: -10,
  guardrail_ask: -5,
  tool_success: 1,
  pdca_doc_write: 2,
  analysis_write: 3,
  sprint_archive: 10,
  tool_failure: -5,
  test_failure: -3,
  user_interrupt: -5,
};

const DEFAULT_TRUST = {
  score: 50,
  maxScore: 100,
  recommendedLevel: 'L2',
  guardrailTriggers: 0,
  guardrailAsks: 0,
  toolSuccesses: 0,
  toolFailures: 0,
  lastEvent: null,
  lastDelta: 0,
  updatedAt: null,
};

const DEFAULT_AUTOMATION = {
  level: 'L2',
  paused: false,
  previousLevel: 'L2',
  autoSyncLevel: false,
  updatedAt: null,
};

function parseSimpleYaml(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    let val = m[2].trim().replace(/^["']|["']$/g, '');
    if (val === 'true') val = true;
    if (val === 'false') val = false;
    if (/^-?\d+$/.test(val)) val = parseInt(val, 10);
    out[m[1]] = val;
  }
  return out;
}

function writeSimpleYaml(obj) {
  return Object.entries(obj)
    .map(([k, v]) => {
      if (v === null || v === undefined) return `${k}: null`;
      if (typeof v === 'boolean') return `${k}: ${v}`;
      if (typeof v === 'number') return `${k}: ${v}`;
      return `${k}: "${String(v).replace(/"/g, '\\"')}"`;
    })
    .join('\n');
}

function scoreToLevel(score) {
  let level = 'L0';
  for (const [label, min] of Object.entries(LEVEL_THRESHOLDS)) {
    if (score >= min) level = label;
  }
  return level;
}

function parseLevelNumber(raw) {
  if (typeof raw === 'number') return Math.max(0, Math.min(4, raw));
  if (raw == null) return 2;
  const s = String(raw).toUpperCase();
  if (s.startsWith('L')) {
    const n = parseInt(s.slice(1), 10);
    return Number.isFinite(n) ? Math.max(0, Math.min(4, n)) : 2;
  }
  return 2;
}

function levelToLabel(n) {
  return `L${Math.max(0, Math.min(4, n))}`;
}

function loadAutomation() {
  if (!fs.existsSync(AUTOMATION_PATH)) return { ...DEFAULT_AUTOMATION };
  return { ...DEFAULT_AUTOMATION, ...parseSimpleYaml(fs.readFileSync(AUTOMATION_PATH, 'utf8')) };
}

function saveAutomation(meta) {
  fs.mkdirSync(CONTROL_DIR, { recursive: true });
  meta.updatedAt = new Date().toISOString();
  fs.writeFileSync(AUTOMATION_PATH, writeSimpleYaml(meta), 'utf8');
}

function loadTrust() {
  if (!fs.existsSync(TRUST_PATH)) return { ...DEFAULT_TRUST };
  const parsed = parseSimpleYaml(fs.readFileSync(TRUST_PATH, 'utf8'));
  return { ...DEFAULT_TRUST, ...parsed };
}

function saveTrust(trust) {
  fs.mkdirSync(CONTROL_DIR, { recursive: true });
  trust.updatedAt = new Date().toISOString();
  trust.recommendedLevel = scoreToLevel(trust.score);
  fs.writeFileSync(TRUST_PATH, writeSimpleYaml(trust), 'utf8');
}

function appendHistory(entry) {
  try {
    fs.mkdirSync(CONTROL_DIR, { recursive: true });
    fs.appendFileSync(TRUST_HISTORY, JSON.stringify(entry) + '\n', 'utf8');
  } catch {
    // ignore
  }
}

function ensureControlState() {
  fs.mkdirSync(CONTROL_DIR, { recursive: true });
  if (!fs.existsSync(AUTOMATION_PATH)) saveAutomation({ ...DEFAULT_AUTOMATION });
  if (!fs.existsSync(TRUST_PATH)) saveTrust({ ...DEFAULT_TRUST });
}

function getAutomationLevel() {
  return parseLevelNumber(loadAutomation().level);
}

function getAutomationLevelLabel() {
  return levelToLabel(getAutomationLevel());
}

function isPaused() {
  return loadAutomation().paused === true;
}

function getTrustSummary() {
  ensureControlState();
  const trust = loadTrust();
  const automation = loadAutomation();
  return {
    score: trust.score,
    maxScore: trust.maxScore,
    recommendedLevel: trust.recommendedLevel || scoreToLevel(trust.score),
    configuredLevel: automation.level || 'L2',
    paused: automation.paused === true,
  };
}

function formatTrustLine(extra) {
  const s = getTrustSummary();
  const parts = [
    `Trust ${s.score}/${s.maxScore}`,
    `recommended ${s.recommendedLevel}`,
    `configured ${s.configuredLevel}`,
  ];
  if (s.paused) parts.push('PAUSED');
  if (extra) parts.push(extra);
  return `bkit control: ${parts.join(', ')}.`;
}

function tryFullEngineRecord(eventType, details) {
  const engineMap = {
    guardrail_trigger: 'guardrail_trigger',
    guardrail_ask: 'guardrail_trigger',
    tool_failure: 'user_interrupt',
    user_interrupt: 'user_interrupt',
    test_failure: 'user_interrupt',
    sprint_archive: 'consecutive_10_success',
  };
  const mapped = engineMap[eventType];
  if (!mapped) return null;
  try {
    const engine = require('../../../lib/control/trust-engine');
    if (typeof engine.recordEvent === 'function') {
      return engine.recordEvent(mapped, details);
    }
  } catch {
    // full repo optional
  }
  return null;
}

function recordTrustEvent(eventType, details = {}) {
  ensureControlState();
  const delta = EVENT_DELTAS[eventType];
  if (delta == null) {
    return { score: loadTrust().score, delta: 0, eventType, skipped: true };
  }

  const trust = loadTrust();
  const previous = trust.score;
  trust.score = Math.max(0, Math.min(trust.maxScore, previous + delta));
  trust.lastEvent = eventType;
  trust.lastDelta = delta;
  trust.recommendedLevel = scoreToLevel(trust.score);

  if (eventType === 'guardrail_trigger') trust.guardrailTriggers += 1;
  if (eventType === 'guardrail_ask') trust.guardrailAsks += 1;
  if (eventType === 'tool_success' || eventType === 'pdca_doc_write' || eventType === 'analysis_write') {
    trust.toolSuccesses += 1;
  }
  if (eventType === 'tool_failure' || eventType === 'test_failure') trust.toolFailures += 1;

  saveTrust(trust);

  const entry = {
    ts: new Date().toISOString(),
    event: eventType,
    delta,
    score: trust.score,
    hook: details.hook || null,
    ...details,
  };
  appendHistory(entry);

  const automation = loadAutomation();
  if (automation.autoSyncLevel === true) {
    const recommended = scoreToLevel(trust.score);
    if (recommended !== automation.level) {
      automation.previousLevel = automation.level;
      automation.level = recommended;
      saveAutomation(automation);
    }
  }

  tryFullEngineRecord(eventType, details);

  return {
    score: trust.score,
    previous,
    delta,
    eventType,
    recommendedLevel: trust.recommendedLevel,
  };
}

module.exports = {
  CONTROL_DIR,
  AUTOMATION_PATH,
  TRUST_PATH,
  EVENT_DELTAS,
  ensureControlState,
  loadAutomation,
  saveAutomation,
  loadTrust,
  saveTrust,
  getAutomationLevel,
  getAutomationLevelLabel,
  isPaused,
  getTrustSummary,
  formatTrustLine,
  recordTrustEvent,
  scoreToLevel,
};
