// Fails if any locale's message catalogue has drifted from English — a missing
// key in a static export becomes a visible error on a live page, not a warning.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'messages');
const reference = 'en';

const flatten = (value, prefix = '') =>
  Object.entries(value).flatMap(([key, child]) => {
    const name = prefix ? `${prefix}.${key}` : key;
    return child !== null && typeof child === 'object'
      ? flatten(child, name)
      : [name];
  });

const read = (locale) =>
  JSON.parse(fs.readFileSync(path.join(dir, `${locale}.json`), 'utf8'));

const locales = fs
  .readdirSync(dir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => path.basename(file, '.json'));

const expected = flatten(read(reference)).sort();
let failed = false;

for (const locale of locales.filter((l) => l !== reference)) {
  const actual = flatten(read(locale)).sort();
  const missing = expected.filter((key) => !actual.includes(key));
  const extra = actual.filter((key) => !expected.includes(key));

  if (missing.length || extra.length) {
    failed = true;
    console.error(`${locale}.json does not match ${reference}.json`);
    missing.forEach((key) => console.error(`  missing: ${key}`));
    extra.forEach((key) => console.error(`  unknown: ${key}`));
  } else {
    console.log(`${locale}.json — ${actual.length} keys, matches ${reference}.json`);
  }
}

if (failed) process.exit(1);
console.log(`All ${locales.length} catalogues agree.`);
