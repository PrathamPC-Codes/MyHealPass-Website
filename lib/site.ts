import {routing, type Locale} from '@/i18n/routing';

/**
 * The site's own address, and the rules for building absolute URLs from it.
 *
 * A canonical link, an hreflang annotation, a sitemap entry and a social card
 * all have to be fully qualified: a relative URL means nothing to a crawler
 * that found the page through someone else's link. This file is the only place
 * that reads NEXT_PUBLIC_WEBSITE_URL, so there is one answer to "where does
 * this site live" rather than one per page.
 *
 * While the variable is empty, the absolute tags are left out rather than
 * guessed. A canonical pointing at an address that does not exist is worse
 * than no canonical at all: it tells a search engine that the page it is
 * reading is a copy and the original is somewhere else, and that somewhere
 * else returns nothing. Set the variable and every one of them appears.
 */
const configured = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? '').trim();

/** The site's origin with no trailing slash, or '' when it is not configured. */
export const SITE_URL = configured.replace(/\/+$/, '');

/** Whether absolute URLs can be built at all. */
export const hasSiteUrl = SITE_URL.length > 0;

/**
 * The path of a page within the site, always with the locale prefix and the
 * trailing slash that `trailingSlash: true` gives every exported page. Passing
 * the same `path` here and to the page's own route is what keeps a canonical
 * pointing at the page that carries it.
 *
 * @param path a route under the locale, '' for that locale's home page
 */
export function localePath(locale: Locale, path = ''): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

/** An absolute URL for a site path, or undefined when the site has no address yet. */
export function absoluteUrl(path: string): string | undefined {
  if (!hasSiteUrl) return undefined;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Narrows a route parameter to a locale, falling back to the default. */
export function toLocale(value: string): Locale {
  return (routing.locales as readonly string[]).includes(value)
    ? (value as Locale)
    : routing.defaultLocale;
}
