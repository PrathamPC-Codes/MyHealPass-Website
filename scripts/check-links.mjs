#!/usr/bin/env node
/**
 * Walks every exported page and checks each link in it.
 *
 * Two jobs:
 *
 *  1. No dead or broken link reaches the public site — nothing empty, nothing
 *     pointing at "#", "undefined" or a half-built template string, and every
 *     internal link must land on a page that was actually exported.
 *  2. Links into the web app follow the shared contract in
 *     docs/PROJECT_BRIEF.md section 7, and only appear once the app exists.
 *
 * Run it after `npm run build`, against out/.
 */
import {readdirSync, readFileSync, statSync, existsSync} from 'node:fs';
import {join, relative} from 'node:path';
import {basePathOf, withoutBase} from './base-path.mjs';

const OUT = 'out';
const LOCALES = ['en', 'hi', 'mr'];

// The four app entry points, exactly as the website and the app both expect.
const APP_PATHS = ['/signup', '/login', '/reports/new', '/doctors'];

const appUrlRaw = (process.env.NEXT_PUBLIC_APP_URL ?? '').trim();
const appOrigin =
  appUrlRaw === ''
    ? ''
    : (() => {
        const parsed = new URL(appUrlRaw);
        return (parsed.origin + parsed.pathname).replace(/\/+$/, '');
      })();

if (!existsSync(OUT)) {
  console.error(`No ${OUT}/ directory. Run "npm run build" first.`);
  process.exit(1);
}

function htmlFiles(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...htmlFiles(full));
    else if (entry.endsWith('.html')) found.push(full);
  }
  return found;
}

/** Does an internal path exist in the export? */
/*
 * Links in the HTML carry the prefix the site is served from; the files on
 * disk do not. Taking the prefix off is what makes a link and a file the same
 * thing again.
 */
const BASE = basePathOf(OUT);

function exported(pathname) {
  const clean = withoutBase(BASE, pathname).replace(/^\//, '');
  return (
    existsSync(join(OUT, clean, 'index.html')) ||
    existsSync(join(OUT, clean)) ||
    existsSync(join(OUT, `${clean}.html`))
  );
}

const problems = [];
const appLinks = [];
let total = 0;
let internal = 0;

for (const file of htmlFiles(OUT)) {
  const where = relative(OUT, file);
  const html = readFileSync(file, 'utf8');

  for (const match of html.matchAll(/<a\b[^>]*?\shref=("([^"]*)"|'([^']*)')/gi)) {
    const href = (match[2] ?? match[3] ?? '').trim();
    total += 1;

    const fail = (why) => problems.push(`${where}: ${why} — href=${JSON.stringify(href)}`);

    if (href === '') {
      fail('empty href');
      continue;
    }
    if (href === '#') {
      fail('placeholder href "#"');
      continue;
    }
    if (/^(undefined|null|NaN)$/i.test(href) || /\/(undefined|null)(\/|$)/i.test(href)) {
      fail('href contains an unresolved value');
      continue;
    }
    if (href.includes('{') || href.includes('}')) {
      fail('href contains an unsubstituted template placeholder');
      continue;
    }
    if (/localhost|127\.0\.0\.1/.test(href)) {
      fail('href points at a development server');
      continue;
    }

    // A fragment or a mail link is fine as it stands.
    if (href.startsWith('#') || href.startsWith('mailto:')) continue;

    if (href.startsWith('//')) {
      fail('protocol-relative href');
      continue;
    }

    if (href.startsWith('/')) {
      internal += 1;
      const pathname = href.split(/[?#]/)[0];
      if (!exported(pathname)) fail('internal link to a page that was not exported');
      continue;
    }

    if (/^https?:\/\//i.test(href)) {
      if (appOrigin !== '' && href.startsWith(appOrigin)) appLinks.push({where, href});
      continue;
    }

    /*
     * One file is allowed relative links: the root redirect page. It has to
     * work both at the root of a domain and inside the sub-folder GitHub Pages
     * serves a project site from, and a link beginning with "/" would jump out
     * of that sub-folder. Its links still have to land somewhere, so they are
     * resolved against the page's own folder and checked like any other.
     */
    if (where === 'index.html') {
      internal += 1;
      const pathname = '/' + href.split(/[?#]/)[0].replace(/^\.\//, '');
      if (!exported(pathname)) fail('relative link to a page that was not exported');
      continue;
    }

    fail('relative href — every link on this site should be absolute from the root');
  }
}

// --- the app contract -------------------------------------------------------

if (appOrigin === '') {
  // The app is not deployed. Nothing may link into it, and the early-access
  // buttons must have gone to Contact instead — which the internal-link check
  // above has already proved resolves.
  const stray = [];
  for (const file of htmlFiles(OUT)) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(/<a\b[^>]*?\shref="([^"]*\?lang=[^"]*)"/gi)) {
      stray.push(`${relative(OUT, file)}: ${match[1]}`);
    }
  }
  if (stray.length > 0) {
    problems.push(
      'NEXT_PUBLIC_APP_URL is empty, so no link may carry ?lang=, but found:\n  ' +
        stray.join('\n  ')
    );
  }
} else {
  if (appLinks.length === 0) {
    problems.push(
      `NEXT_PUBLIC_APP_URL is set to ${appOrigin} but no page links into the app.`
    );
  }
  for (const {where, href} of appLinks) {
    const url = new URL(href);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (!APP_PATHS.includes(path)) {
      problems.push(`${where}: app link to an unlisted path "${path}" — ${href}`);
    }
    const lang = url.searchParams.get('lang');
    if (lang === null) {
      problems.push(`${where}: app link is missing ?lang= — ${href}`);
    } else if (!LOCALES.includes(lang)) {
      problems.push(`${where}: app link carries an unknown language "${lang}" — ${href}`);
    }
  }
}

// --- report -----------------------------------------------------------------

console.log(
  `Checked ${total} links across ${htmlFiles(OUT).length} pages ` +
    `(${internal} internal, ${appLinks.length} into the app).`
);
console.log(
  appOrigin === ''
    ? 'NEXT_PUBLIC_APP_URL is empty: app buttons show the early-access state.'
    : `NEXT_PUBLIC_APP_URL is ${appOrigin}: app buttons link straight into the app.`
);

if (problems.length > 0) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log('No dead links.');
