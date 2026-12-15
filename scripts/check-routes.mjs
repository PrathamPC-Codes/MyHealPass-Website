// Fails if the export is missing a page in any language. A locale that silently
// stops building is the failure mode this project is most exposed to, because
// every page is pre-rendered per locale.
import fs from 'node:fs';
import path from 'node:path';

const out = path.join(process.cwd(), 'out');
const locales = ['en', 'hi', 'mr'];
const pages = [
  '',
  'how-it-works',
  'ai-report-summary',
  'teleconsultation',
  'roadmap',
  'for-doctors',
  'about',
  'faq',
  'contact',
  'privacy',
  'terms',
  'medical-disclaimer',
  'styleguide',
  'styleguide/type'
];

if (!fs.existsSync(out)) {
  console.error('No out/ directory. Run the build first.');
  process.exit(1);
}

let missing = 0;
for (const locale of locales) {
  for (const page of pages) {
    const file = path.join(out, locale, page, 'index.html');
    if (!fs.existsSync(file)) {
      console.error(`missing: ${path.relative(out, file)}`);
      missing++;
    }
  }
}

// The bare / must land somewhere, whichever of the two fallbacks serves it.
if (!fs.existsSync(path.join(out, 'index.html'))) {
  console.error('missing: index.html (the root fallback)');
  missing++;
}
if (!fs.existsSync(path.join(out, '_redirects'))) {
  console.error('missing: _redirects (the Cloudflare root rule)');
  missing++;
}

if (missing) {
  console.error(`\n${missing} expected files are not in the export.`);
  process.exit(1);
}

console.log(
  `All ${locales.length * pages.length} pages exported across ${locales.length} languages, plus both root fallbacks.`
);
