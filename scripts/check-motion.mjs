#!/usr/bin/env node
/**
 * Keeps every animation on the three durations and the three curves.
 *
 * The brief asks for the motion tokens to be "defined once and used only
 * those". That is easy to agree to and easy to lose: a 0.45-second tween
 * slipped into the journey marker during W8 and nobody saw it, because a
 * wrong duration does not look wrong on its own — it only makes the site feel
 * slightly less of a piece. A machine can see it.
 *
 * Four rules:
 *
 *   1. A GSAP or Web Animations `ease:`/`easing:` reads from GSAP_EASE or EASE.
 *   2. A `duration:` reads from DURATION (times 1000 where the API wants
 *      milliseconds), or is `undefined` — which is how a scrubbed tween says
 *      "the scroll sets the pace".
 *   3. A Tailwind duration utility is one of the three tokens.
 *   4. The stylesheet writes no time of its own, except the 0.01ms that
 *      switches animation off for reduced motion.
 */
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';

const CSS = 'app/globals.css';
const ROOTS = ['app', 'components', 'lib'];

// Where the tokens themselves are written down, and so the one file allowed to
// contain the literal values.
const TOKEN_FILE = 'lib/motion.ts';

const TAILWIND_DURATION = /\bduration-(\[[^\]]+\]|[\w.]+)/g;
const ALLOWED_TAILWIND = new Set([
  '150',
  '300',
  '600',
  '[var(--duration-fast)]',
  '[var(--duration-base)]',
  '[var(--duration-slow)]'
]);

/** `ease: X,` / `easing: X}` — the value up to the next comma or brace. */
const EASE_VALUE = /\b(?:ease|easing):\s*([^,\n}]+)/g;
const DURATION_VALUE = /\bduration:\s*([^,\n}]+)/g;

/** Any CSS time outside a custom-property definition. */
const CSS_TIME = /(?<![\w-])(\d+(?:\.\d+)?)(ms|s)\b/g;

const problems = [];
let eases = 0;
let durations = 0;
let utilities = 0;

function files(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) found.push(...files(path));
    else if (/\.(tsx?|mjs)$/.test(path)) found.push(path);
  }
  return found;
}

for (const root of ROOTS) {
  for (const file of files(root)) {
    const name = relative('.', file);
    if (name === TOKEN_FILE) continue;

    const source = readFileSync(file, 'utf8');
    const lines = source.split('\n');

    lines.forEach((line, index) => {
      const at = `${name}:${index + 1}`;

      for (const [, value] of line.matchAll(EASE_VALUE)) {
        eases += 1;
        const text = value.trim();
        if (!text.includes('GSAP_EASE.') && !text.includes('EASE.')) {
          problems.push(`${at}  ease ${text} — not one of the three curves`);
        }
      }

      for (const [, value] of line.matchAll(DURATION_VALUE)) {
        durations += 1;
        const text = value.trim();
        // A ternary is fine as long as every branch is a token or undefined;
        // the condition in front of the `?` is not a duration, so it is cut.
        const chosen = text.includes('?') ? text.slice(text.indexOf('?') + 1) : text;
        const branches = chosen.split(':').map((part) => part.trim()).filter(Boolean);
        const ok = branches.every(
          (branch) => branch.includes('DURATION.') || branch === 'undefined'
        );
        if (!ok) {
          problems.push(`${at}  duration ${text} — not one of the three durations`);
        }
      }

      for (const [, value] of line.matchAll(TAILWIND_DURATION)) {
        utilities += 1;
        if (!ALLOWED_TAILWIND.has(value)) {
          problems.push(`${at}  duration-${value} — not one of the three durations`);
        }
      }
    });
  }
}

// The stylesheet: the tokens are defined there, so only their own lines may
// carry a number, plus the one value that turns motion off.
readFileSync(CSS, 'utf8')
  .split('\n')
  .forEach((line, index) => {
    if (line.includes('--duration-')) return;
    for (const [match, amount, unit] of line.matchAll(CSS_TIME)) {
      if (`${amount}${unit}` === '0.01ms') continue;
      problems.push(
        `${CSS}:${index + 1}  ${match} — use var(--duration-fast|base|slow)`
      );
    }
  });

console.log(
  `Checked ${eases} easings, ${durations} tween durations and ` +
    `${utilities} duration utilities.`
);

if (problems.length > 0) {
  console.error(`\n${problems.length} value${problems.length === 1 ? '' : 's'} off the tokens:`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(
    '\nThe motion system is three durations (fast, base, slow) and three ' +
      'curves (out, inOut, linear), defined in lib/motion.ts and app/globals.css.'
  );
  process.exit(1);
}

console.log('Every animation uses the shared durations and curves.');
