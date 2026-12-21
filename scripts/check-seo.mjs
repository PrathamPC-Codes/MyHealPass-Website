/**
 * Checks what search engines and messaging apps actually receive.
 *
 * It reads the exported site in out/, not the source, because every bug this
 * is meant to catch happens between the two: a canonical that points at the
 * wrong page, a language link with no page behind it, a sitemap listing a page
 * that tells crawlers to ignore it. None of those look broken in a browser.
 *
 * It takes the site's address from the pages themselves rather than from the
 * environment, so it is checking the build in front of it.
 *
 *   node scripts/check-seo.mjs
 */
import {readFileSync, existsSync} from 'node:fs';
import {readdir} from 'node:fs/promises';
import {resolve, relative} from 'node:path';
import {basePathOf, withoutBase} from './base-path.mjs';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'out');

const LOCALES = ['en', 'hi', 'mr'];
/*
 * Pages that are neither indexable nor part of the language web: the root
 * redirect that picks a language, and the two forms of the not-found page.
 * Next.js writes no robots meta on a 404, so without naming them here they
 * would read as ordinary indexable pages missing from the sitemap.
 */
const NOT_PAGES = new Set(['index.html', '404.html', '404/index.html', '_not-found/index.html']);

/*
 * A count, not a flag. The summary lines below print only when their own
 * section added nothing, and two booleans that are both `true` cannot tell you
 * whether anything happened in between.
 */
let problems = 0;
const fail = (message) => {
  console.error(`  ${message}`);
  problems += 1;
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

/*
 * Attribute names are matched case-insensitively. React serialises the prop
 * name it was given, so the export carries `hrefLang="en"`, not `hreflang`.
 * HTML attribute names are case-insensitive, so a browser and a crawler both
 * read it correctly — but a case-sensitive regex here would quietly find
 * nothing and report a missing tag that is in fact present.
 */
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`, 'i'))?.[1];

function readPage(file) {
  const html = readFileSync(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const metas = head.match(/<meta[^>]*>/g) ?? [];
  const links = head.match(/<link[^>]*>/g) ?? [];

  const meta = (name) =>
    metas.find((m) => attr(m, 'name') === name || attr(m, 'property') === name);

  const alternates = {};
  for (const link of links) {
    if (attr(link, 'rel') === 'alternate' && attr(link, 'hreflang')) {
      alternates[attr(link, 'hreflang')] = attr(link, 'href');
    }
  }

  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .map((m) => m[1]);

  return {
    path: relative(out, file).replace(/\\/g, '/'),
    html,
    title: head.match(/<title>([^<]*)<\/title>/)?.[1] ?? '',
    description: meta('description') && attr(meta('description'), 'content'),
    robots: meta('robots') && attr(meta('robots'), 'content'),
    canonical: links.find((l) => attr(l, 'rel') === 'canonical')?.match(/href="([^"]*)"/)?.[1],
    og: Object.fromEntries(
      metas
        .filter((m) => attr(m, 'property')?.startsWith('og:'))
        .map((m) => [attr(m, 'property'), attr(m, 'content')])
    ),
    twitterCard: meta('twitter:card') && attr(meta('twitter:card'), 'content'),
    alternates,
    jsonLd
  };
}

/** Prints the summary only if nothing failed since the mark was taken. */
const mark = () => problems;
const okSince = (was, message) => {
  if (problems === was) console.log(`ok   ${message}`);
};

const pages = (await htmlFiles())
  .map(readPage)
  .filter((page) => !NOT_PAGES.has(page.path))
  .sort((a, b) => a.path.localeCompare(b.path));

const indexable = pages.filter((page) => !/noindex/.test(page.robots ?? ''));

/* ---- the site's address, taken from the build ---- */

/*
 * The sub-folder the site is served from, if any — GitHub Pages puts a project
 * site under the repository's name. Every address the pages publish carries it;
 * the files on disk do not, so it goes on when building an address and comes
 * off when looking one up.
 */
const BASE = basePathOf(out);

const origins = new Set(
  pages.map((page) => page.canonical && new URL(page.canonical).origin).filter(Boolean)
);
if (origins.size > 1) {
  fail(`pages disagree about the site's address: ${[...origins].join(', ')}`);
}
const origin = [...origins][0];
const configured = Boolean(origin);

console.log(`--- ${pages.length} pages, ${indexable.length} indexable ---`);
console.log(
  configured
    ? `ok   every canonical is at ${origin}${BASE}`
    : 'note NEXT_PUBLIC_WEBSITE_URL was not set for this build, so there are no\n' +
      '     canonical, hreflang, sitemap or social-image URLs. Set it and they appear.'
);

/* ---- per page ---- */

const urlOf = (page) => origin && `${origin}${BASE}/${page.path.replace(/index\.html$/, '')}`;
const byUrl = new Map(pages.map((page) => [urlOf(page), page]));

const pagesMark = mark();

for (const page of pages) {
  const where = page.path;

  if (!page.title.trim()) fail(`${where}: no <title>`);
  if (!page.og['og:title']) fail(`${where}: no og:title`);
  if (!page.og['og:type']) fail(`${where}: no og:type`);
  if (!page.og['og:site_name']) fail(`${where}: no og:site_name`);
  if (!page.og['og:locale']) fail(`${where}: no og:locale`);
  if (page.twitterCard !== 'summary_large_image') fail(`${where}: no twitter:card`);

  const locale = where.split('/')[0];
  if (page.og['og:locale'] && !page.og['og:locale'].startsWith(`${locale}_`)) {
    fail(`${where}: og:locale is ${page.og['og:locale']}, not a ${locale} one`);
  }

  if (configured) {
    if (!page.canonical) fail(`${where}: no canonical`);
    else if (page.canonical !== urlOf(page)) {
      fail(`${where}: canonical points at ${page.canonical}, not at itself`);
    }
    if (!page.og['og:image']) fail(`${where}: no og:image`);
    else {
      const image = new URL(page.og['og:image']).pathname;
      if (!existsSync(resolve(out, withoutBase(BASE, image).slice(1)))) {
        fail(`${where}: og:image ${image} is not in the build`);
      }
    }
  }

  if (!/noindex/.test(page.robots ?? '') && !page.description) {
    fail(`${where}: indexable with no description`);
  }

  for (const block of page.jsonLd) {
    try {
      JSON.parse(block);
    } catch {
      fail(`${where}: structured data does not parse`);
    }
  }
}

okSince(pagesMark, 'every page has a title, Open Graph tags and a Twitter card');
if (configured) okSince(pagesMark, 'every canonical points at its own page');

/* ---- hreflang: a set of mutual claims, or nothing at all ---- */

const indexableLocales = [...new Set(indexable.map((page) => page.path.split('/')[0]))];
const expectCluster = configured && indexableLocales.length > 1;

const langMark = mark();

for (const page of indexable) {
  const tags = Object.keys(page.alternates);

  if (!expectCluster) {
    if (tags.length > 0) {
      fail(
        `${page.path}: declares language links (${tags.join(', ')}) but only ` +
          `${indexableLocales.join(', ')} may be indexed`
      );
    }
    continue;
  }

  for (const locale of [...indexableLocales, 'x-default']) {
    if (!page.alternates[locale]) fail(`${page.path}: no hreflang="${locale}"`);
  }
  for (const [tag, href] of Object.entries(page.alternates)) {
    const target = byUrl.get(href);
    if (!target) {
      fail(`${page.path}: hreflang="${tag}" points at ${href}, which is not in the build`);
      continue;
    }
    // Reciprocity: the page it names must name this one back.
    if (tag !== 'x-default' && target.alternates[page.path.split('/')[0]] !== urlOf(page)) {
      fail(`${page.path}: hreflang="${tag}" is not returned by ${target.path}`);
    }
  }
}

okSince(
  langMark,
  expectCluster
    ? `hreflang is complete and reciprocal across ${indexableLocales.join(', ')}`
    : indexableLocales.length === 0
      ? 'no hreflang, correctly: nothing on this site may be indexed yet'
      : `no hreflang, correctly: only ${indexableLocales.join(', ')} may be indexed`
);

/* ---- the sitemap must agree with the pages ---- */

const sitemapMark = mark();
const sitemapFile = resolve(out, 'sitemap.xml');
if (!existsSync(sitemapFile)) {
  fail('no sitemap.xml in the build');
} else {
  const xml = readFileSync(sitemapFile, 'utf8');
  const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  for (const url of listed) {
    const page = byUrl.get(url);
    if (!page) fail(`sitemap lists ${url}, which is not in the build`);
    else if (/noindex/.test(page.robots ?? '')) {
      fail(`sitemap lists ${url}, but the page says noindex`);
    }
  }

  if (configured) {
    const listedSet = new Set(listed);
    for (const page of indexable) {
      // The styleguide is noindex, so anything indexable belongs in the sitemap.
      if (!listedSet.has(urlOf(page))) fail(`${page.path} is indexable but not in the sitemap`);
    }
    okSince(sitemapMark, `sitemap lists ${listed.length} URLs, and exactly the indexable pages`);
  } else if (listed.length > 0) {
    fail('sitemap has URLs but no page has a canonical');
  } else {
    okSince(sitemapMark, 'sitemap is empty, correctly: the site has no address yet');
  }
}

/* ---- robots.txt blocks nothing, on purpose ---- */

const robotsMark = mark();
const robotsFile = resolve(out, 'robots.txt');
if (!existsSync(robotsFile)) {
  fail('no robots.txt in the build');
} else {
  const robots = readFileSync(robotsFile, 'utf8');
  const blocked = robots.match(/^Disallow:\s*\S.*$/gm) ?? [];
  if (blocked.length > 0) {
    fail(
      `robots.txt blocks ${blocked.length} path(s): ${blocked.join(', ')}. ` +
        'A blocked page is never fetched, so its noindex is never read.'
    );
  }
  if (configured && !/^Sitemap:\s*\S+/m.test(robots)) fail('robots.txt does not name the sitemap');
  okSince(robotsMark, 'robots.txt blocks nothing, so every noindex is readable');
}

/* ---- structured data says what the page says ---- */

const schemaMark = mark();
let organizations = 0;
let faqs = 0;

for (const page of pages) {
  const blocks = page.jsonLd.map((block) => {
    try {
      return JSON.parse(block);
    } catch {
      return null;
    }
  });

  for (const data of blocks) {
    if (!data) continue;

    if (data['@type'] === 'Organization') {
      organizations += 1;
      if (data.name !== 'MyHealPass') fail(`${page.path}: Organization name is not MyHealPass`);
      for (const field of ['url', 'logo', 'description']) {
        if (!data[field]) fail(`${page.path}: Organization has no ${field}`);
      }
    }

    if (data['@type'] === 'FAQPage') {
      faqs += 1;
      const onPage = (page.html.match(/<details/g) ?? []).length;
      if (data.mainEntity.length !== onPage) {
        fail(
          `${page.path}: structured data has ${data.mainEntity.length} questions ` +
            `but the page shows ${onPage}`
        );
      }
      for (const entry of data.mainEntity) {
        if (!entry.name?.trim()) fail(`${page.path}: a FAQ question is empty`);
        if (!entry.acceptedAnswer?.text?.trim()) fail(`${page.path}: a FAQ answer is empty`);
        // The answer must be the one the reader sees, not a rewrite for search.
        if (!page.html.includes(entry.acceptedAnswer.text.slice(0, 40))) {
          fail(`${page.path}: a FAQ answer is not the text on the page`);
        }
      }
    }

    // Claiming to provide care is a statement the medical disclaimer denies.
    if (/^Medical|^Physician|^Hospital|^Dentist/.test(String(data['@type']))) {
      fail(`${page.path}: declares ${data['@type']}, which claims we provide medical care`);
    }
  }
}

/*
 * The Organization block carries a url and a logo, both of which have to be
 * absolute, so there is none to emit until the site has an address. Requiring
 * it anyway would make an unconfigured build fail for something it is right
 * not to have done.
 */
if (configured && organizations !== LOCALES.length) {
  fail(`expected one Organization per language, found ${organizations}`);
}
if (faqs !== LOCALES.length) fail(`expected one FAQPage per language, found ${faqs}`);
okSince(
  schemaMark,
  configured
    ? `${organizations} Organization and ${faqs} FAQPage blocks, matching their pages`
    : `${faqs} FAQPage blocks, matching their pages; no Organization without an address`
);

if (problems > 0) {
  console.error(`\nSEO check failed: ${problems} problem${problems === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('\nEvery page is described correctly.');
