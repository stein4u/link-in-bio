#!/usr/bin/env node
'use strict';

/**
 * Lightweight Next.js app sanity checks after refactors.
 * Usage: node .cursor/scripts/verify-next-app.js [--build]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const runBuild = args.has('--build');

const issues = [];
const ok = [];

function exists(p) {
  return fs.existsSync(path.join(root, p));
}

function readText(p) {
  return fs.readFileSync(path.join(root, p), 'utf8');
}

function walk(dir, acc = []) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return acc;
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(rel, acc);
    else if (/\.(tsx?|jsx?|mjs)$/.test(entry.name)) acc.push(rel);
  }
  return acc;
}

function resolveImport(fromFile, spec) {
  if (!spec.startsWith('@/')) return null;
  const base = spec.slice(2);
  const candidates = [
    `src/${base}.tsx`,
    `src/${base}.ts`,
    `src/${base}.jsx`,
    `src/${base}.js`,
    `src/${base}/index.tsx`,
    `src/${base}/index.ts`,
  ];
  return candidates.find(exists) || null;
}

// 1. eslint ignores bkit
if (exists('eslint.config.mjs')) {
  const eslint = readText('eslint.config.mjs');
  if (eslint.includes('.cursor/**') || eslint.includes('".cursor/"')) {
    ok.push('eslint.config.mjs ignores .cursor/');
  } else {
    issues.push('eslint.config.mjs: add globalIgnores(".cursor/**", "templates/**")');
  }
}

// 2. package.json scripts
if (exists('package.json')) {
  const pkg = JSON.parse(readText('package.json'));
  if (pkg.scripts?.build && pkg.scripts?.lint) {
    ok.push('package.json has build + lint scripts');
  } else {
    issues.push('package.json: missing build or lint script');
  }
}

// 3. orphan @/ imports under src/
const importRe = /from\s+['"](@\/[^'"]+)['"]/g;
for (const file of walk('src')) {
  const text = readText(file);
  let m;
  while ((m = importRe.exec(text)) !== null) {
    if (!resolveImport(file, m[1])) {
      issues.push(`${file}: unresolved import "${m[1]}"`);
    }
  }
}

if (issues.length === 0) ok.push('All @/ imports under src/ resolve to files');

console.log('=== verify-next-app ===\n');
for (const line of ok) console.log(`OK  ${line}`);
for (const line of issues) console.log(`ERR ${line}`);

if (issues.length > 0) {
  console.log(`\n${issues.length} issue(s). See .cursor/skills/starter/reference.md`);
  process.exit(1);
}

if (runBuild) {
  console.log('\nRunning npm run build...');
  execSync('npm run build', { stdio: 'inherit', cwd: root });
}

console.log('\nAll checks passed.');
process.exit(0);
