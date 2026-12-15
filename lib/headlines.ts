import en from '@/messages/en.json';
import {routing} from '@/i18n/routing';

/**
 * The hero headline in all three languages, for the cycling headline.
 *
 * The headline is held in every catalogue in all three languages, because the
 * cycling is part of the design rather than a translation of body copy — so
 * any catalogue can answer for all three, and /hi/ shows a genuinely Hindi
 * headline even while the rest of that page is still English.
 *
 * Read directly rather than through next-intl, which deliberately gives a page
 * only its own locale. This runs on the server at build time; only the three
 * resulting strings cross into the browser, not the catalogue.
 *
 * The visitor's own language is always first, so it is the one rendered into
 * the HTML and the one assistive technology is given.
 */
export function heroHeadlines(current: string) {
  const cycle: Record<string, string> = en.Home.hero.headingCycle;
  const order = [current, ...routing.locales.filter((locale) => locale !== current)];

  return order
    .filter((locale) => locale in cycle)
    .map((locale) => ({lang: locale, text: cycle[locale]}));
}
