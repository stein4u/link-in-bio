'use strict';

/**
 * Sync Cursor docs-based state → .bkit/state/ for MCP servers.
 * Reads docs/sprint/_pdca-status/ (.md) and docs/sprint/ sprint.meta.yaml
 */

const fs = require('fs');
const path = require('path');

const ROOT = process.env.BKIT_ROOT || process.cwd();
const STATE_DIR = path.join(ROOT, '.bkit', 'state');
const PDCA_STATUS_DIR = path.join(ROOT, 'docs', 'sprint', '_pdca-status');
const SPRINT_DIR = path.join(ROOT, 'docs', 'sprint');

function parseYamlFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const out = {};
  for (const line of match[1].split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val === 'null') val = null;
    else if (val === 'true') val = true;
    else if (val === 'false') val = false;
    else if (/^\d+$/.test(val)) val = Number(val);
    out[m[1]] = val;
  }
  return out;
}

function syncPdcaStatus() {
  if (!fs.existsSync(PDCA_STATUS_DIR)) return null;

  const features = {};
  const activeFeatures = [];
  let primaryFeature = null;

  for (const file of fs.readdirSync(PDCA_STATUS_DIR)) {
    if (!file.endsWith('.md')) continue;
    const feature = file.replace(/\.md$/, '');
    const meta = parseYamlFrontmatter(fs.readFileSync(path.join(PDCA_STATUS_DIR, file), 'utf8'));
    const phase = meta.phase || 'plan';
    features[feature] = {
      phase,
      matchRate: meta.matchRate != null ? meta.matchRate : null,
      iterationCount: meta.iterationCount || 0,
      timestamps: {
        started: meta.startedAt || null,
        lastUpdated: new Date().toISOString(),
      },
    };
    if (phase !== 'archived' && phase !== 'completed') {
      activeFeatures.push(feature);
    }
    if (!primaryFeature) primaryFeature = feature;
  }

  const status = {
    version: '3.0',
    lastUpdated: new Date().toISOString(),
    primaryFeature,
    activeFeatures,
    features,
    _source: 'cursor-docs-bridge',
  };

  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(path.join(STATE_DIR, 'pdca-status.json'), JSON.stringify(status, null, 2));
  return status;
}

function parseSimpleYaml(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (val === 'true') val = true;
    if (val === 'false') val = false;
    out[m[1]] = val;
  }
  return out;
}

function syncSprintStatus() {
  if (!fs.existsSync(SPRINT_DIR)) return null;

  const entries = {};
  for (const name of fs.readdirSync(SPRINT_DIR)) {
    if (name.startsWith('_')) continue;
    const metaPath = path.join(SPRINT_DIR, name, 'sprint.meta.yaml');
    if (!fs.existsSync(metaPath)) continue;
    const meta = parseSimpleYaml(fs.readFileSync(metaPath, 'utf8'));
    const id = meta.id || name;
    const phase = meta.phase || 'prd';
    let status = 'active';
    if (meta.paused === true) status = 'paused';
    if (phase === 'archived') status = 'archived';
    entries[id] = {
      name: meta.name || id,
      phase,
      status,
      trustLevelAtStart: meta.trustLevel || 'L2',
      updatedAt: new Date().toISOString(),
    };
  }

  const state = {
    version: '1.0',
    lastUpdated: new Date().toISOString(),
    entries,
    _source: 'cursor-docs-bridge',
  };

  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(path.join(STATE_DIR, 'sprint-status.json'), JSON.stringify(state, null, 2));
  return state;
}

function syncGapAnalysisFromDocs() {
  const analysisDir = path.join(ROOT, 'docs', '03-analysis');
  if (!fs.existsSync(analysisDir)) return null;

  const byFeature = {};
  for (const file of fs.readdirSync(analysisDir)) {
    if (!file.endsWith('.analysis.md') && !file.endsWith('.md')) continue;
    const feature = file.replace(/\.analysis\.md$/, '').replace(/\.md$/, '');
    const text = fs.readFileSync(path.join(analysisDir, file), 'utf8');
    const rateMatch =
      text.match(/\*\*Overall Match Rate\*\*\s*\|\s*\*\*(\d+(?:\.\d+)?)%\*\*/i) ||
      text.match(/Match Rate[:\s]*(\d+(?:\.\d+)?)\s*%/i);
    const matchRate = rateMatch ? Number(rateMatch[1]) : null;
    byFeature[feature] = {
      matchRate,
      analyzedAt: new Date().toISOString(),
      gaps: [],
    };
  }

  if (Object.keys(byFeature).length === 0) return null;

  const data = {
    analyzedAt: new Date().toISOString(),
    byFeature,
    _source: 'cursor-docs-bridge',
  };

  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(path.join(STATE_DIR, 'gap-analysis.json'), JSON.stringify(data, null, 2));
  return data;
}

function main() {
  const pdca = syncPdcaStatus();
  const sprint = syncSprintStatus();
  const gap = syncGapAnalysisFromDocs();

  if (process.argv.includes('--json')) {
    process.stdout.write(
      JSON.stringify({
        ok: true,
        pdcaFeatures: pdca ? Object.keys(pdca.features || {}).length : 0,
        sprintEntries: sprint ? Object.keys(sprint.entries || {}).length : 0,
        gapFeatures: gap ? Object.keys(gap.byFeature || {}).length : 0,
      })
    );
  }
}

if (require.main === module) {
  main();
}

module.exports = { syncPdcaStatus, syncSprintStatus, syncGapAnalysisFromDocs, main };
