#!/usr/bin/env node
'use strict';

/**
 * Maintainer: copy repo templates/ → .cursor/bundles/templates/ + MANIFEST.json
 * Usage: node .cursor/scripts/sync-templates-bundle.js [--json]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = process.env.BKIT_ROOT || process.cwd();
const SRC = path.join(ROOT, 'templates');
const DEST = path.join(ROOT, '.cursor', 'bundles', 'templates');
const MANIFEST = path.join(ROOT, '.cursor', 'bundles', 'MANIFEST.json');

function listFiles(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full, base));
    } else {
      out.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return out.sort();
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
      count += 1;
    }
  }
  return count;
}

function main() {
  if (!fs.existsSync(SRC)) {
    const msg = `Source templates/ not found at ${SRC}`;
    if (process.argv.includes('--json')) {
      process.stdout.write(JSON.stringify({ ok: false, error: msg }));
    } else {
      process.stderr.write(msg + '\n');
    }
    process.exit(1);
  }

  if (fs.existsSync(DEST)) {
    fs.rmSync(DEST, { recursive: true, force: true });
  }
  const filesCopied = copyDir(SRC, DEST);
  const files = listFiles(DEST);
  const manifest = {
    version: 1,
    bundle: 'bkit-templates',
    generatedAt: new Date().toISOString(),
    source: 'templates/',
    fileCount: files.length,
    files,
    sha256: crypto.createHash('sha256').update(files.join('\n')).digest('hex'),
  };
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2), 'utf8');

  const result = { ok: true, dest: DEST, filesCopied, manifest: MANIFEST };
  if (process.argv.includes('--json')) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  } else {
    process.stdout.write(
      `Bundled ${filesCopied} template file(s) → ${DEST}\nManifest: ${MANIFEST}\n`
    );
  }
}

if (require.main === module) main();

module.exports = { listFiles, copyDir, main };
