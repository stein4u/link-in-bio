#!/usr/bin/env node
'use strict';

/**
 * Remove corrupted Next.js/Turbopack cache.
 * Run ONLY when dev server is stopped.
 */

const fs = require('fs');
const path = require('path');

const root = process.cwd();
const targets = ['.next', path.join('node_modules', '.cache')];

let removed = 0;
let failed = 0;

for (const rel of targets) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) continue;
  try {
    fs.rmSync(abs, { recursive: true, force: true });
    console.log(`Removed ${rel}`);
    removed += 1;
  } catch (err) {
    console.error(`Failed to remove ${rel}: ${err.message}`);
    console.error('Stop npm run dev / node processes, then retry.');
    failed += 1;
  }
}

if (removed === 0 && failed === 0) {
  console.log('No cache directories found (.next, node_modules/.cache).');
}

process.exit(failed > 0 ? 1 : 0);
