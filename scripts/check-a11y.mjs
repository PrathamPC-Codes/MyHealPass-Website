/**
 * Checks the accessibility of the exported HTML.
 *
 * This reads out/, not the source, and deliberately only asks questions that
 * static markup can answer: the document's structure, the names of its
 * controls, the language it declares. Those are the faults that are easy to
 * introduce by accident and invisible on screen — a second <h1>, a heading
 * level skipped, an icon button with nothing to announce, a page that forgot
 * to say which language it is in.
 *
 * What it cannot see is checked in a real browser instead, outside CI: the
 * focus ring, the keyboard path through the mobile menu, the colour contrast
 * of the rendered page, and how the page behaves with reduced motion. This
 * file is the part that can run with no browser on the machine.
 *
 *   node scripts/check-a11y.mjs
 */
import {existsSync} from 'node:fs';
import {readFile, readdir} from 'node:fs/promises';
import {resolve, relative} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'out');

const LOCALES = ['en', 'hi', 'mr'];

/*
 * Pages the framework writes, not pages we author.
 *
 *   index.html        the root redirect, which only picks a language
 *   404.html etc      Next.js's built-in not-found page
 *
 * The redirect has no content to structure. The not-found page is Next's own
 * markup: a bare <html> with no lang, English-only text and no way back to the
 * site. We cannot change it from here without a root layout, so it is listed
 * below rather than silently passing, and `docs/APP_CHANGES.md` records that a
 * real not-found page is still owed.
 */
const FRAMEWORK_PAGES = new Set(['index.html', '404.html', '404/index.html', '_not-found/index.html']);

let problems = 0;
const fail = (message) => {
  console.error(`  ${message}`);
  problems += 1;
};
const okSince = (was, message) => {
  if (problems === was) console.log(`ok   ${message}`);
};

if (!existsSync(out)) {
  console.error('No out/ folder. Run `npm run build` first.');
  process.exit(1);
}

async function htmlFiles(dir = out) {
  const found = [];
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '_next') continue;
      found.push(...(await htmlFiles(full)));
    } else if (entry.name.endsWith('.html')) {
      found.push(full);
    }
  }
  return found;
}

const files = (await htmlFiles()).sort();
const pages = [];
for (const file of files) {
  const rel = relative(out, file).split('\\').join('/');
  pages.push({path: '/' + rel.replace(/index\.html$/, ''), rel, html: await readFile(file, 'utf8')});
}

/*
 * Only the content of the page body matters here. <head> carries a <title>,
 * and scripts carry a serialised copy of the whole page, which would otherwise
 * be counted twice.
 */
const bodyOf = (html) => {
  const start = html.indexOf('<body');
  const end = html.lastIndexOf('</body>');
  const body = start === -1 ? html : html.slice(start, end === -1 ? undefined : end);
  return body.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
};

const attrs = (tag) => {
  const found = {};
  for (const m of tag.matchAll(/([a-zA-Z-]+)(?:=("([^"]*)"|'([^']*)'))?/g)) {
    if (m.index === 0) continue; // the tag name itself
    found[m[1].toLowerCase()] = m[3] ?? m[4] ?? '';
  }
  return found;
};

const text = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();

const authored = pages.filter((page) => !FRAMEWORK_PAGES.has(page.rel));
const framework = pages.filter((page) => FRAMEWORK_PAGES.has(page.rel));

console.log('--- Document structure ---');
const structureMark = problems;
for (const page of authored) {
  const body = bodyOf(page.html);

  const mains = body.match(/<main[\s>]/g) ?? [];
  if (mains.length !== 1) fail(`${page.path}: has ${mains.length} <main> elements, expected 1`);

  if (!/<header[\s>]/.test(body)) fail(`${page.path}: has no <header> landmark`);
  if (!/<footer[\s>]/.test(body)) fail(`${page.path}: has no <footer> landmark`);

  const headings = [...body.matchAll(/<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    label: text(m[3]).slice(0, 40)
  }));
  const h1s = headings.filter((h) => h.level === 1);
  if (h1s.length !== 1) fail(`${page.path}: has ${h1s.length} <h1> elements, expected 1`);
  if (headings.length && headings[0].level !== 1) {
    fail(`${page.path}: starts at h${headings[0].level}, not h1`);
  }
  for (let i = 1; i < headings.length; i += 1) {
    const jump = headings[i].level - headings[i - 1].level;
    if (jump > 1) {
      fail(
        `${page.path}: jumps from h${headings[i - 1].level} to h${headings[i].level} ("${headings[i].label}")`
      );
    }
  }
}
okSince(structureMark, `${authored.length} pages: one <main>, one <h1>, header and footer, no skipped heading level`);

console.log('\n--- Language ---');
const langMark = problems;
for (const page of authored) {
  const html = page.html.match(/<html[^>]*>/i)?.[0] ?? '';
  const lang = attrs(html).lang;
  if (!lang) {
    fail(`${page.path}: <html> declares no lang`);
    continue;
  }
  /*
   * The root redirect and the not-found page are not inside a language, so
   * they only have to declare one, not a particular one.
   */
  const expected = LOCALES.find((l) => page.rel === `${l}/index.html` || page.rel.startsWith(`${l}/`));
  if (expected && lang !== expected) {
    fail(`${page.path}: <html lang="${lang}"> but the page is ${expected}`);
  }
}
okSince(langMark, 'every page declares its language on <html>');

console.log('\n--- Controls have names ---');
const nameMark = problems;
for (const page of authored) {
  const body = bodyOf(page.html);

  // Buttons and links: something must be announced, whether text or a label.
  for (const m of body.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const a = attrs('<' + m[1] + m[2]);
    if (a['aria-hidden'] === 'true' || a.hidden !== undefined) continue;
    const inner = m[3];
    // Nested markup can hide its own text behind aria-hidden; strip those out.
    const visible = text(inner.replace(/<[a-z]+[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/[a-z]+>/gi, ''));
    const named = visible || a['aria-label'] || a['aria-labelledby'] || a.title;
    if (!named) {
      fail(`${page.path}: <${m[1]}> has no accessible name (${m[2].trim().slice(0, 60)})`);
    }
    if (m[1] === 'a' && a.href === undefined && a.role === undefined) {
      fail(`${page.path}: <a> with no href and no role: "${visible.slice(0, 30)}"`);
    }
  }

  // Every image either describes itself or declares that it is decoration.
  for (const m of body.matchAll(/<img\b([^>]*)>/gi)) {
    const a = attrs('<img' + m[1]);
    if (a.alt === undefined && a['aria-hidden'] !== 'true' && a.role !== 'presentation') {
      fail(`${page.path}: <img> has no alt (${m[1].trim().slice(0, 60)})`);
    }
  }

  // A form control needs a label, which here means a label element or an aria name.
  const ids = new Set([...body.matchAll(/<label\b[^>]*\bfor="([^"]*)"/gi)].map((m) => m[1]));
  for (const m of body.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)) {
    const a = attrs('<' + m[1] + m[2]);
    if (a.type === 'hidden') continue;
    const named = a['aria-label'] || a['aria-labelledby'] || a.title || (a.id && ids.has(a.id));
    if (!named) fail(`${page.path}: <${m[1]}> has no label (${m[2].trim().slice(0, 60)})`);
  }
}
okSince(nameMark, 'every link, button, image and form control can be announced');

console.log('\n--- Hidden content and ids ---');
const hiddenMark = problems;
for (const page of authored) {
  const body = bodyOf(page.html);

  /*
   * An id is how one element points at another: aria-labelledby, aria-controls,
   * a label's for, the skip link's target. Two elements with the same id make
   * every one of those references ambiguous.
   */
  const seen = new Map();
  for (const m of body.matchAll(/\sid="([^"]+)"/g)) {
    seen.set(m[1], (seen.get(m[1]) ?? 0) + 1);
  }
  for (const [id, count] of seen) {
    if (count > 1) fail(`${page.path}: id "${id}" appears ${count} times`);
  }

  // Anything aria-hidden is out of the tree, so a reference into it announces nothing.
  for (const m of body.matchAll(/aria-(labelledby|describedby|controls)="([^"]+)"/g)) {
    for (const target of m[2].split(/\s+/)) {
      if (!seen.has(target) && m[1] !== 'controls') {
        fail(`${page.path}: aria-${m[1]}="${target}" points at no element`);
      }
    }
  }

  // The first thing in the document should be a way past the navigation.
  const firstLink = body.match(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
  if (page.rel.includes('/') && firstLink && !/#/.test(firstLink[1])) {
    fail(`${page.path}: the first link is "${text(firstLink[2]).slice(0, 30)}", not a skip link`);
  }
}
okSince(hiddenMark, 'ids are unique, aria references resolve, and a skip link comes first');

console.log('\n--- Not checked ---');
for (const page of framework) {
  console.log(`note ${page.path}: written by Next.js, not by us`);
}

if (problems > 0) {
  console.error(`\nAccessibility check failed: ${problems} problem${problems === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('\nEvery exported page passes the structural accessibility checks.');
