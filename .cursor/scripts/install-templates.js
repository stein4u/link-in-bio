#!/usr/bin/env node
'use strict';

/**
 * Install bkit templates into project root templates/
 *
 * Source priority:
 *   1. --source <path>
 *   2. .cursor/bundles/templates (Phase 12 zip bundle)
 *   3. BKIT_SOURCE env
 *   4. BKIT_ROOT/templates or sibling bkit repo
 *
 * Usage:
 *   node .cursor/scripts/install-templates.js [--force] [--minimal] [--json] [--list]
 *   node .cursor/scripts/install-templates.js --source /path/to/bkit
 */

const fs = require('fs');
const path = require('path');

const ROOT = process.env.BKIT_ROOT || process.cwd();
const SCRIPT_DIR = __dirname;
const BUNDLE_DIR = path.join(SCRIPT_DIR, '..', 'bundles', 'templates');
const BUNDLE_MANIFEST = path.join(SCRIPT_DIR, '..', 'bundles', 'MANIFEST.json');

const MINIMAL_REL_PATHS = [
  'plan.template.md',
  'design.template.md',
  'analysis.template.md',
  'report.template.md',
  'pm-prd.template.md',
  'qa-report.template.md',
  'TEMPLATE-GUIDE.md',
  'sprint/plan.template.md',
  'sprint/prd.template.md',
  'sprint/design.template.md',
  'sprint/master-plan.template.md',
  'sprint/report.template.md',
  'pipeline/phase-1-schema.template.md',
  'pipeline/phase-4-api.template.md',
  'shared/naming-conventions.md',
];

function parseArgs(argv) {
  const out = { source: null, force: false, minimal: false, json: false, list: false };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--force') out.force = true;
    else if (a === '--minimal') out.minimal = true;
    else if (a === '--json') out.json = true;
    else if (a === '--list') out.list = true;
    else if (a === '--source' && argv[i + 1]) {
      out.source = path.resolve(argv[++i]);
    }
  }
  return out;
}

function findExternalSource() {
  const candidates = [
    process.env.BKIT_SOURCE,
    path.join(ROOT, '..', 'bkit-claude-code-main'),
    ROOT,
  ].filter(Boolean);

  for (const dir of candidates) {
    const templates = path.join(dir, 'templates');
    if (fs.existsSync(templates)) {
      return { dir: templates, kind: dir === path.join(ROOT, 'templates') ? 'project' : 'external' };
    }
  }
  return null;
}

function resolveSource(opts) {
  if (opts.source) {
    const templates = path.join(opts.source, 'templates');
    const dir = fs.existsSync(templates) ? templates : opts.source;
    if (!fs.existsSync(dir)) return null;
    return { dir, kind: 'explicit' };
  }
  if (fs.existsSync(BUNDLE_DIR)) {
    return { dir: BUNDLE_DIR, kind: 'bundle' };
  }
  if (process.env.BKIT_SOURCE) {
    const t = path.join(process.env.BKIT_SOURCE, 'templates');
    if (fs.existsSync(t)) return { dir: t, kind: 'BKIT_SOURCE' };
  }
  const external = findExternalSource();
  if (external && external.kind !== 'project') return external;
  if (external && external.kind === 'project' && opts.force) return external;
  return null;
}

function shouldCopyRelative(rel, minimal) {
  if (!minimal) return true;
  return MINIMAL_REL_PATHS.includes(rel.replace(/\\/g, '/'));
}

function copyFiltered(src, dest, force, minimal) {
  let copied = 0;
  let skipped = 0;
  fs.mkdirSync(dest, { recursive: true });

  function walk(subSrc, subDest, prefix) {
    for (const entry of fs.readdirSync(subSrc, { withFileTypes: true })) {
      const s = path.join(subSrc, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const d = path.join(subDest, entry.name);
      if (entry.isDirectory()) {
        walk(s, d, rel);
      } else if (shouldCopyRelative(rel, minimal)) {
        fs.mkdirSync(path.dirname(d), { recursive: true });
        if (force || !fs.existsSync(d)) {
          fs.copyFileSync(s, d);
          copied += 1;
        } else {
          skipped += 1;
        }
      }
    }
  }

  walk(src, dest, '');
  return { copied, skipped };
}

function listBundle() {
  if (fs.existsSync(BUNDLE_MANIFEST)) {
    return JSON.parse(fs.readFileSync(BUNDLE_MANIFEST, 'utf8'));
  }
  if (!fs.existsSync(BUNDLE_DIR)) return null;
  const files = [];
  function walk(dir, base) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, base);
      else files.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  walk(BUNDLE_DIR, BUNDLE_DIR);
  return { fileCount: files.length, files: files.sort() };
}

function main() {
  const opts = parseArgs(process.argv);

  if (opts.list) {
    const info = listBundle();
    if (opts.json) {
      process.stdout.write(JSON.stringify(info || { fileCount: 0 }, null, 2) + '\n');
    } else if (info) {
      process.stdout.write(`Bundle: ${info.fileCount} files\n`);
      for (const f of (info.files || []).slice(0, 30)) process.stdout.write(`  ${f}\n`);
      if ((info.files || []).length > 30) process.stdout.write(`  ... +${info.files.length - 30} more\n`);
    } else {
      process.stdout.write('No bundled templates. Run sync-templates-bundle.js in bkit repo.\n');
    }
    return;
  }

  const resolved = resolveSource(opts);
  if (!resolved) {
    const msg =
      'Templates source not found. Use bundled zip (Phase 12+), --source, or BKIT_SOURCE.';
    if (opts.json) {
      process.stdout.write(JSON.stringify({ ok: false, error: msg }));
    } else {
      process.stderr.write(msg + '\n');
    }
    process.exit(1);
  }

  const destTemplates = path.join(ROOT, 'templates');
  const { copied, skipped } = copyFiltered(resolved.dir, destTemplates, opts.force, opts.minimal);

  const result = {
    ok: true,
    sourceKind: resolved.kind,
    source: resolved.dir,
    dest: destTemplates,
    filesCopied: copied,
    filesSkipped: skipped,
    minimal: opts.minimal,
    forced: opts.force,
  };

  if (opts.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  } else {
    process.stdout.write(
      `Installed ${copied} template file(s) [${resolved.kind}] → ${destTemplates}` +
        (skipped ? ` (${skipped} skipped, use --force)` : '') +
        '\n'
    );
  }
}

if (require.main === module) main();

module.exports = {
  resolveSource,
  copyFiltered,
  listBundle,
  BUNDLE_DIR,
  main,
};
