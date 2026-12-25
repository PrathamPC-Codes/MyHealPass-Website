import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

/*
 * Where the site sits on its host.
 *
 * GitHub Pages serves a project site from a sub-folder named after the
 * repository — https://user.github.io/MyHealPass-Website/ — so every link and
 * every asset needs that prefix. Set BASE_PATH to "/MyHealPass-Website" for
 * that. Leave it empty when the site is served from the root of its own
 * domain, which is what a custom domain, a user site or Cloudflare Pages give.
 *
 * It is read at BUILD time, like the two NEXT_PUBLIC_ addresses, so changing
 * it means building and deploying again.
 */
const rawBasePath = (process.env.BASE_PATH ?? '').trim().replace(/\/+$/, '');
if (rawBasePath && !rawBasePath.startsWith('/')) {
  throw new Error(`BASE_PATH must start with "/" — got ${JSON.stringify(rawBasePath)}`);
}
/*
 * Say so when it is missing.
 *
 * A build with no BASE_PATH is correct for a custom domain and wrong for
 * GitHub Pages, and the two look identical until the browser asks for
 * /_next/... instead of /MyHealPass-Website/_next/... and gets a 404 for every
 * script and stylesheet. The page then renders as unstyled HTML, which looks
 * like a broken stylesheet rather than a missing variable, and sends whoever
 * is looking at it hunting in the wrong place. It cost an afternoon twice in
 * one day. One line is cheaper.
 */
if (!rawBasePath) {
  console.warn(
    '\n  BASE_PATH is not set. This build serves from the root of a domain.' +
    '\n  For GitHub Pages, build with: BASE_PATH=/MyHealPass-Website\n'
  );
}
const basePath = rawBasePath;

const nextConfig: NextConfig = {
  // The host serves plain files, so every page is pre-rendered to HTML.
  output: 'export',
  ...(basePath ? {basePath, assetPrefix: basePath} : {}),
  // Emits /en/index.html instead of /en.html, which static hosts serve cleanly.
  trailingSlash: true,
  // No Next.js image server exists in a static export.
  images: {unoptimized: true},
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css'
      }
    }
  }
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
