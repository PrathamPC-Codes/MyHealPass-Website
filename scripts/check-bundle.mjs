#!/usr/bin/env node
/**
 * Performance budget check.
 *
 * Measures the gzipped JavaScript each exported route actually references, and
 * the largest chunk that no route references (the lazily loaded 3D hero).
 * Fails when a figure goes over its limit in brand/budgets.json.
 *
 * Gzipped, because that is what travels over the wire. Measured from the built
 * output rather than from a bundler report, so it reflects what a visitor gets.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUT = 'out';
const budgets = JSON.parse(fs.readFileSync('brand/budgets.json', 'utf8'));
const KB = 1024;

if (!fs.existsSync(OUT)) {
  console.error(`No ${OUT}/ directory. Run "npm run build" first.`);
  process.exit(1);
}

const gzipSize = (file) => zlib.gzipSync(fs.readFileSync(file)).length;

/**
 * The chunks one page references, split by who actually fetches them.
 *
 * Next.js emits a polyfill bundle on a `<script noModule>` tag. Every browser
 * that understands ES modules — which is every browser since 2018 — skips it
 * without a request. Counting it as "initial JavaScript" charged this site
 * nearly 39 KB that no visitor has downloaded in years, and made the budget
 * describe a browser nobody uses. It is measured and printed separately
 * instead, so the number is smaller AND true, and so nobody later mistakes its
 * absence for someone having quietly raised the budget.
 */
function chunksFor(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');

  const legacy = new Set();
  for (const tag of html.matchAll(/<script\b[^>]*>/g)) {
    if (!/\bnoModule\b/.test(tag[0])) continue;
    const src = tag[0].match(/src="([^"]+)"/)?.[1];
    // Stored without the base path, so it matches the search below whether or
    // not the build was made for a sub-folder.
    const at = src?.indexOf('/_next/') ?? -1;
    if (at !== -1) legacy.add(src.slice(at));
  }

  const modern = new Set();
  for (const match of html.matchAll(/\/_next\/static\/chunks\/[^"')\s]+?\.js/g)) {
    if (!legacy.has(match[0])) modern.add(match[0]);
  }

  return {modern, legacy};
}

const allChunks = new Set();
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.js')) {
      allChunks.add('/' + path.relative(OUT, full).split(path.sep).join('/'));
    }
  }
};
walk(path.join(OUT, '_next', 'static', 'chunks'));

let failed = 0;
let legacyBytes = 0;
const referenced = new Set();

console.log('Route                initial JS     limit    target');
console.log('------------------------------------------------------');

for (const [route, budget] of Object.entries(budgets.routes)) {
  // English is measured: all three locales share the same chunks, and
  // measuring one keeps the output readable.
  const htmlPath = path.join(OUT, 'en', route, 'index.html');
  if (!fs.existsSync(htmlPath)) {
    console.error(`FAIL  ${budget.label}: ${htmlPath} is missing`);
    failed += 1;
    continue;
  }

  const {modern, legacy} = chunksFor(htmlPath);
  let bytes = 0;
  for (const chunk of modern) {
    referenced.add(chunk);
    const file = path.join(OUT, chunk);
    if (fs.existsSync(file)) bytes += gzipSize(file);
  }
  for (const chunk of legacy) {
    referenced.add(chunk);
    const file = path.join(OUT, chunk);
    if (fs.existsSync(file)) legacyBytes = Math.max(legacyBytes, gzipSize(file));
  }

  const kb = bytes / KB;
  const over = kb > budget.limitKb;
  if (over) failed += 1;

  const gap = budget.targetKb && kb > budget.targetKb
    ? `  (+${(kb - budget.targetKb).toFixed(0)} over target)`
    : '';

  console.log(
    `${over ? 'FAIL' : 'ok  '}  ${budget.label.padEnd(12)} ${kb.toFixed(1).padStart(7)} KB  ` +
      `${String(budget.limitKb).padStart(5)} KB ${String(budget.targetKb ?? '-').padStart(6)} KB${gap}`
  );
}

// The biggest chunk nothing links to directly: the dynamically imported scene.
let largest = {name: null, kb: 0};
for (const chunk of allChunks) {
  if (referenced.has(chunk)) continue;
  const kb = gzipSize(path.join(OUT, chunk)) / KB;
  if (kb > largest.kb) largest = {name: chunk, kb};
}

console.log('------------------------------------------------------');
if (legacyBytes > 0) {
  console.log(
    `note  legacy polyfills ${(legacyBytes / KB).toFixed(1)} KB gz, on a ` +
      '<script noModule> that no modern browser requests — not counted above'
  );
}
if (largest.name) {
  const limit = budgets.lazy.largestChunkKb;
  const over = largest.kb > limit;
  if (over) failed += 1;
  console.log(
    `${over ? 'FAIL' : 'ok  '}  largest lazy chunk ${largest.kb.toFixed(1)} KB gz ` +
      `(limit ${limit} KB) — ${path.basename(largest.name)}`
  );
}

if (failed > 0) {
  console.error(`\n${failed} budget${failed === 1 ? '' : 's'} exceeded.`);
  process.exit(1);
}
console.log('\nAll performance budgets met.');
