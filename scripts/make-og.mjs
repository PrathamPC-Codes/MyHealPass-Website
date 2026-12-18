/**
 * Renders the social preview cards into public/og/.
 *
 * This is a one-off tool, not a build step. The cards are brand furniture:
 * a wordmark, the hero headline in that language, and the thread. They change
 * when the brand changes, which is roughly never, so they are rendered once
 * and committed as PNGs. Keeping them out of the build means the build — and
 * CI — needs no browser.
 *
 *   npm run build && node scripts/make-og.mjs
 *
 * The fonts come from the build itself. next/font downloads and subsets Mukta
 * and Eczar at build time, so the @font-face rules in the built stylesheet
 * already point at exactly the files the site serves; this reads them and
 * rewrites the URLs to local paths. Rendering with the same fonts the site
 * uses is the point: a card set in a substitute face is a different brand.
 */
// Playwright ships as CommonJS, so it comes in as a default import.
import playwright from '/opt/node-tools/node_modules/playwright/index.js';
import {readFileSync, readdirSync, mkdirSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'out');
const dest = resolve(root, 'public/og');

if (!existsSync(out)) {
  console.error('No out/ folder. Run `npm run build` first.');
  process.exit(1);
}

const messages = JSON.parse(readFileSync(resolve(root, 'messages/en.json'), 'utf8'));
const headline = messages.Home.hero.headingCycle;

const LOCALES = ['en', 'hi', 'mr'];
const NAMES = {en: 'English', hi: 'हिन्दी', mr: 'मराठी'};

const C = {
  bg: '#FFFFFF',
  fg: '#17132E',
  muted: '#58527A',
  border: '#DFDAF0',
  brand: '#5B34E8',
  mint: '#13A188'
};

/** Pulls the built @font-face rules out and points them at files on disk. */
function fontFaces() {
  const chunks = resolve(out, '_next/static/chunks');
  const css = readdirSync(chunks)
    .filter((name) => name.endsWith('.css'))
    .map((name) => readFileSync(resolve(chunks, name), 'utf8'))
    .join('\n');

  const faces = css.match(/@font-face\{[^}]*\}/g) ?? [];
  const used = faces.filter((face) => /font-family:(Mukta|Eczar);/.test(face));
  if (used.length === 0) throw new Error('No Mukta or Eczar @font-face rules in the build.');

  return used
    .map((face) =>
      face.replace(
        /url\(\.\.\/media\/([^)]+)\)/g,
        (_, file) => `url(file://${resolve(out, '_next/static/media', file)})`
      )
    )
    .join('\n');
}

/** The bookmark-with-a-cross mark, the same paths as components/Logo.tsx. */
const MARK = `
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF"
       stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16l7-3 7 3Z" />
    <path d="M12 8v5M9.5 10.5h5" />
  </svg>`;

function card(locale) {
  return `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><style>
${fontFaces()}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px}
body{background:${C.bg};font-family:Mukta,sans-serif;color:${C.fg};
  display:flex;flex-direction:column;justify-content:space-between;padding:72px}
/* Latin tracking is wrong for Devanagari, exactly as on the site itself. */
[lang="hi"],[lang="mr"]{letter-spacing:normal}
.brand{display:flex;align-items:center;gap:18px}
.mark{width:64px;height:64px;border-radius:14px;background:${C.brand};
  display:flex;align-items:center;justify-content:center}
.name{font-size:40px;font-weight:800;letter-spacing:-0.5px}
h1{font-family:Eczar,serif;font-weight:700;font-size:${locale === 'en' ? 74 : 80}px;
  line-height:1.14;max-width:980px;text-wrap:balance;letter-spacing:${locale === 'en' ? '-1.5px' : 'normal'}}
.foot{display:flex;align-items:flex-end;justify-content:space-between;gap:40px}
.langs{font-size:24px;font-weight:500;color:${C.muted}}
</style></head><body>
  <div class="brand"><div class="mark">${MARK}</div><div class="name">MyHealPass</div></div>
  <h1 lang="${locale}">${headline[locale]}</h1>
  <div class="foot">
    <div class="langs">${LOCALES.map((l) => `<span lang="${l}">${NAMES[l]}</span>`).join(' · ')}</div>
    <svg width="360" height="64" viewBox="0 0 360 64" fill="none">
      <path d="M2 58 C 110 58, 150 10, 346 6" stroke="${C.brand}" stroke-width="3"
            stroke-linecap="round" stroke-dasharray="6 7"/>
      <circle cx="348" cy="6" r="9" fill="${C.mint}"/>
    </svg>
  </div>
</body></html>`;
}

const logo = `<!doctype html>
<html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}html,body{width:512px;height:512px}
body{background:${C.brand};display:flex;align-items:center;justify-content:center}
svg{width:280px;height:280px}
</style></head><body>${MARK}</body></html>`;

const browser = await playwright.chromium.launch({args: ['--no-sandbox']});
mkdirSync(dest, {recursive: true});

const page = await browser.newPage({
  viewport: {width: 1200, height: 630},
  deviceScaleFactor: 1
});

for (const locale of LOCALES) {
  await page.setContent(card(locale), {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: resolve(dest, `${locale}.png`)});
  console.log(`og/${locale}.png`);
}

// The Organization logo. Google wants it square and at least 112px.
await page.setViewportSize({width: 512, height: 512});
await page.setContent(logo, {waitUntil: 'load'});
await page.screenshot({path: resolve(dest, 'logo.png')});
console.log('og/logo.png');

await browser.close();
