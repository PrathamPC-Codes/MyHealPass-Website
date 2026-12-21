/**
 * Checks the two settings that decide where the site thinks it lives, before
 * anything is built.
 *
 * They have to agree. BASE_PATH is the folder the host serves the site from,
 * and NEXT_PUBLIC_WEBSITE_URL is the address the site publishes in its
 * canonical links, its sitemap and its social previews. If one says the site
 * is at the root of a domain and the other says it is in a sub-folder, the
 * build succeeds and the site is quietly wrong: every canonical points at a
 * page that does not exist, and the sitemap sends search engines to 404s.
 *
 * That mistake is invisible on screen, which is why it is worth a check of its
 * own, run before the build rather than after it.
 *
 *   node scripts/check-deploy-config.mjs
 */
const basePath = (process.env.BASE_PATH ?? '').trim().replace(/\/+$/, '');
const siteUrl = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? '').trim().replace(/\/+$/, '');
const indexable = (process.env.NEXT_PUBLIC_SITE_INDEXABLE ?? '').trim();

const problems = [];
const notes = [];
const say = (message) => notes.push(message);

if (basePath && !basePath.startsWith('/')) {
  problems.push(`BASE_PATH must start with "/" — got ${JSON.stringify(basePath)}`);
}
if (/^https?:/i.test(basePath)) {
  problems.push('BASE_PATH is a folder, not an address — use "/MyHealPass-Website", not a full URL');
}

if (!siteUrl) {
  say('NEXT_PUBLIC_WEBSITE_URL is empty: the build will publish no canonical');
  say('links, no sitemap URLs and no social images. The site still works.');
} else {
  let parsed;
  try {
    parsed = new URL(siteUrl);
  } catch {
    problems.push(`NEXT_PUBLIC_WEBSITE_URL is not a valid address: ${JSON.stringify(siteUrl)}`);
  }
  if (parsed) {
    if (parsed.protocol !== 'https:') {
      problems.push(`NEXT_PUBLIC_WEBSITE_URL must be https, got ${parsed.protocol}//`);
    }
    const urlPath = parsed.pathname.replace(/\/+$/, '');
    if (urlPath !== basePath) {
      problems.push(
        `NEXT_PUBLIC_WEBSITE_URL ends in ${JSON.stringify(urlPath || '/')} but BASE_PATH is ` +
          `${JSON.stringify(basePath || '/')}. They name the same folder, so they must match: ` +
          `either set BASE_PATH to ${JSON.stringify(urlPath)}, or drop the folder from the address.`
      );
    }
  }
}

if (indexable && indexable !== 'true' && indexable !== 'false') {
  problems.push(
    `NEXT_PUBLIC_SITE_INDEXABLE must be "true" or "false", got ${JSON.stringify(indexable)}. ` +
      'Anything else counts as false, which would silently keep the site out of search results.'
  );
}

console.log('--- Deployment settings ---');
console.log(`     served from   ${basePath || '/'}`);
console.log(`     published as  ${siteUrl || '(no address set)'}`);
console.log(`     indexable     ${indexable === 'true' ? 'yes' : 'no — every page carries noindex'}`);
for (const note of notes) console.log(`     ${note}`);

if (problems.length) {
  console.error('');
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(`\nDeployment settings check failed: ${problems.length} problem${problems.length === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log('\nThe address and the folder agree.');
