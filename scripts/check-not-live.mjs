/*
 * Refuses to publish a page that still carries a stand-in value.
 *
 * The site becomes public by setting NEXT_PUBLIC_SITE_INDEXABLE=true. That one
 * variable is the moment a placeholder stops being a convenience and becomes a
 * statement to the world — in the company name's case, a statement that a legal
 * entity exists. So the two are tied together here: while the site is private
 * this says what is still standing in and allows it; the moment the site is
 * made public it refuses, naming each value and where it appears.
 *
 * Deliberately not a warning. A warning at launch is a line of text nobody
 * reads at the one moment it matters.
 */
import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {standingIn} from '../lib/placeholders.ts';

const OUT = 'out';
const live = process.env.NEXT_PUBLIC_SITE_INDEXABLE === 'true';

const pages = (dir) =>
  readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
    const full = join(dir, e.name);
    return e.isDirectory() ? pages(full) : full.endsWith('.html') ? [full] : [];
  });

const hits = new Map();
for (const file of pages(OUT)) {
  const text = readFileSync(file, 'utf8');
  for (const value of standingIn) {
    if (text.includes(value)) {
      if (!hits.has(value)) hits.set(value, []);
      hits.get(value).push(file);
    }
  }
}

if (hits.size === 0) {
  console.log('  No stand-in values in the built pages.');
  process.exit(0);
}

const summary = [...hits].map(([v, f]) => `    ${v}  —  ${f.length} page(s)`).join('\n');

if (!live) {
  console.log(`  ${hits.size} stand-in value(s) in the build, allowed while the site is not public:`);
  console.log(summary);
  console.log('  Publishing with these still in place will be refused.');
  process.exit(0);
}

console.error(`\n  The site is set to be public, and ${hits.size} stand-in value(s) are still in it:`);
console.error(summary);
console.error('\n  These are not facts yet. "LLP" names an entity on the register at the');
console.error('  Ministry of Corporate Affairs; publishing it asserts that the entity');
console.error('  exists. Replace each with the real value, or with wording that is true');
console.error('  today such as "registration in progress", then publish.\n');
process.exit(1);
