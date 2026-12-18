import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {absoluteUrl, hasSiteUrl, localePath} from '@/lib/site';
import {indexableLocales} from '@/lib/translations';

/*
 * A metadata route is a Route Handler, and `output: 'export'` needs every
 * handler marked static or it refuses to build: there is no server later on to
 * run it. Both files are pure functions of the build, so this is a statement
 * of fact rather than a workaround.
 */
export const dynamic = 'force-static';


/**
 * The sitemap lists the pages we want found, in the languages we are willing
 * to have found.
 *
 * Left out on purpose:
 *   - the three legal drafts and both styleguide pages, which are noindex. A
 *     page cannot both be in the sitemap and tell crawlers to ignore it; the
 *     two are a contradiction and Search Console reports it as an error.
 *   - every language whose status is not 'ready' in lib/translations.ts. Today
 *     that leaves English alone. Sign off Hindi and Marathi and they appear
 *     here, with their language links, without this file changing.
 *
 * There is no lastModified, changeFrequency or priority. Google ignores the
 * last two outright, and a lastModified set to the build time would claim
 * every page changed every time anything was deployed, which is simply untrue.
 */

/** Routes under the locale that are meant to be found. '' is that locale's home. */
const INDEXABLE_PATHS = [
  '',
  'how-it-works',
  'ai-report-summary',
  'teleconsultation',
  'roadmap',
  'for-doctors',
  'about',
  'faq',
  'contact'
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  // Without an address there is no absolute URL to list, and a sitemap of
  // guesses would be worse than an empty one.
  if (!hasSiteUrl) return [];

  const entries: MetadataRoute.Sitemap = [];

  for (const path of INDEXABLE_PATHS) {
    for (const locale of indexableLocales) {
      const languages: Record<string, string> = {};
      for (const other of indexableLocales) {
        languages[other] = absoluteUrl(localePath(other, path))!;
      }
      languages['x-default'] = absoluteUrl(localePath(routing.defaultLocale, path))!;

      entries.push({
        url: absoluteUrl(localePath(locale, path))!,
        // Carried here as well as in the page's own head: Google accepts
        // either, and a sitemap annotation survives a page being fetched by
        // something that does not parse the head.
        ...(indexableLocales.length > 1 ? {alternates: {languages}} : {})
      });
    }
  }

  return entries;
}
