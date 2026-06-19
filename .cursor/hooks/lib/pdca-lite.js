'use strict';

const fs = require('fs');
const path = require('path');
const {
  getAutomationLevel,
  isPaused: controlIsPaused,
  ensureControlState,
} = require('./control-trust');

const PDCA_DIR = path.join(process.cwd(), 'docs', 'sprint', '_pdca-status');
const AUDIT_DIR = path.join(process.cwd(), 'docs', 'sprint', '_audit');
const COMPACT_FLAG = path.join(AUDIT_DIR, 'compact-pending.json');
const COMPACT_SNAPSHOT = path.join(AUDIT_DIR, 'compact-snapshot.json');

const CRITICAL_PHASES = ['do', 'check', 'act', 'analyze', 'iterate'];

function parseSimpleYaml(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    let val = m[2].trim().replace(/^["']|["']$/g, '');
    if (val === 'true') val = true;
    if (val === 'false') val = false;
    out[m[1]] = val;
  }
  return out;
}

function getActiveFeatures() {
  if (!fs.existsSync(PDCA_DIR)) return [];
  const active = [];
  for (const file of fs.readdirSync(PDCA_DIR)) {
    if (!file.endsWith('.md')) continue;
    const text = fs.readFileSync(path.join(PDCA_DIR, file), 'utf8');
    const phaseMatch = text.match(/^phase:\s*(\S+)/m);
    const phase = phaseMatch ? phaseMatch[1].toLowerCase() : 'plan';
    if (phase !== 'archived' && phase !== 'completed') {
      active.push({ feature: file.replace(/\.md$/, ''), phase });
    }
  }
  return active;
}

function getPrimaryFeature() {
  return getActiveFeatures()[0] || null;
}

function isCriticalPhase() {
  const primary = getPrimaryFeature();
  return primary && CRITICAL_PHASES.includes(primary.phase);
}

function saveCompactSnapshot(meta) {
  try {
    fs.mkdirSync(AUDIT_DIR, { recursive: true });
    const snapshot = {
      ts: new Date().toISOString(),
      activeFeatures: getActiveFeatures(),
      automationLevel: getAutomationLevel(),
      ...meta,
    };
    fs.writeFileSync(COMPACT_SNAPSHOT, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.writeFileSync(COMPACT_FLAG, JSON.stringify({ ts: snapshot.ts, pending: true }), 'utf8');
    return snapshot;
  } catch {
    return null;
  }
}

function hasCompactPending() {
  return fs.existsSync(COMPACT_FLAG);
}

function clearCompactPending() {
  try {
    if (fs.existsSync(COMPACT_FLAG)) fs.unlinkSync(COMPACT_FLAG);
  } catch {
    // ignore
  }
}

function validateAfterCompact() {
  const issues = [];
  if (!fs.existsSync(PDCA_DIR)) {
    issues.push('PDCA status directory missing after compaction');
    return { ok: false, issues };
  }
  const active = getActiveFeatures();
  if (active.length === 0 && fs.existsSync(COMPACT_SNAPSHOT)) {
    try {
      const snap = JSON.parse(fs.readFileSync(COMPACT_SNAPSHOT, 'utf8'));
      if (snap.activeFeatures && snap.activeFeatures.length > 0) {
        issues.push('Active PDCA features may have been lost during compaction');
      }
    } catch {
      // ignore
    }
  }
  return { ok: issues.length === 0, issues, active };
}

module.exports = {
  CRITICAL_PHASES,
  getAutomationLevel,
  getActiveFeatures,
  getPrimaryFeature,
  isCriticalPhase,
  saveCompactSnapshot,
  hasCompactPending,
  clearCompactPending,
  validateAfterCompact,
  ensureControlState,
  isPaused: controlIsPaused,
};
