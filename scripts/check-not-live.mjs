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

/*
 * Values that are standing in for something real.
 *
 * The company name is the one that matters. "LLP" is not a word, it is a legal
 * designation naming an entity on the register at the Ministry of Corporate
 * Affairs, so writing it on a live page asserts that the entity exists. While
 * the site is noindex and says early access is not open, nobody can rely on it
 * and no harm is done — which is exactly why it is easy to forget, and why the
 * danger is the day the site goes live with it still there.
 */
const standingIn = [
  // A working name while registration has not happened. See docs/OPEN_QUESTIONS.md.
  'PP Healthcare Solutions LLP',
  // The bracket conventions used elsewhere for a fact that is not settled.
  '[To be confirmed',
  '[FILL IN',
  '[पुष्टि होनी बाकी',
  '[निश्चित व्हायचे आहे'
];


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
