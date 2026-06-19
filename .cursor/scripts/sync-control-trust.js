#!/usr/bin/env node
'use strict';

/**
 * Sync Cursor control YAML ↔ bkit trust-engine profile (when lib/ present).
 * Usage: node .cursor/scripts/sync-control-trust.js [--json]
 */

const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const controlDir = path.join(ROOT, 'docs', 'sprint', '_control');
const trustYaml = path.join(controlDir, 'trust-score.yaml');
const autoYaml = path.join(controlDir, 'automation.yaml');
const profileJson = path.join(ROOT, '.bkit', 'state', 'trust-profile.json');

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

function main() {
  const jsonOut = process.argv.includes('--json');
  const controlTrust = require('../hooks/lib/control-trust');
  controlTrust.ensureControlState();

  let engineScore = null;
  let synced = false;

  try {
    const engine = require('../../lib/control/trust-engine');
    if (fs.existsSync(trustYaml)) {
      const yamlTrust = parseSimpleYaml(fs.readFileSync(trustYaml, 'utf8'));
      if (typeof yamlTrust.score === 'number' && typeof engine.resetScore === 'function') {
        const profile = engine.getProfile();
        if (Math.abs(profile.trustScore - yamlTrust.score) >= 1) {
          engine.resetScore(yamlTrust.score, 'cursor_yaml_sync');
          synced = true;
        }
      }
    }
    engineScore = engine.getScore();
    if (typeof engine.syncToControlState === 'function') {
      engine.syncToControlState();
    }
  } catch {
    // optional full repo
  }

  const summary = controlTrust.getTrustSummary();
  const result = {
    ok: true,
    yamlScore: summary.score,
    yamlLevel: summary.configuredLevel,
    recommendedLevel: summary.recommendedLevel,
    engineScore,
    profileExists: fs.existsSync(profileJson),
    synced,
  };

  if (jsonOut) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  } else {
    process.stdout.write(
      `control-trust: score=${summary.score} configured=${summary.configuredLevel} recommended=${summary.recommendedLevel}\n`
    );
  }
}

main();
