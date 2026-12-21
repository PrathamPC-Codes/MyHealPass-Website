/**
 * Where the built site expects to be served from.
 *
 * GitHub Pages serves a project site from a sub-folder named after the
 * repository, so the build is made with BASE_PATH set and every link and asset
 * in the exported HTML carries that prefix. The checks have to know about it,
 * or every internal link looks broken and every canonical looks wrong.
 *
 * This reads the prefix out of the build rather than out of the environment,
 * on purpose. A check that trusts an environment variable passes when the
 * variable is wrong, which is exactly the mistake worth catching: a build made
 * with the wrong prefix is a site where nothing works. Reading it back from
 * the HTML means the checks describe the build in front of them.
 */
import {readFileSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';

/** The prefix every path in the build carries, "" when the site is at a root. */
export function basePathOf(out) {
  // Any exported page will do; they all load the same framework assets.
  const probe = ['en/index.html', 'index.html'].map((p) => resolve(out, p)).find((p) => existsSync(p));
  if (!probe) return '';
  const html = readFileSync(probe, 'utf8');
  const match = html.match(/["'(]([^"'()\s]*)\/_next\/static\//);
  if (!match) return '';
  const prefix = match[1];
  // An absolute asset URL (assetPrefix pointed at a CDN) is not a base path.
  return /^https?:/i.test(prefix) ? '' : prefix;
}

/** The same path as the site's own files see it, with the prefix taken off. */
export function withoutBase(base, pathname) {
  if (!base) return pathname;
  if (pathname === base) return '/';
  return pathname.startsWith(base + '/') ? pathname.slice(base.length) : pathname;
}
