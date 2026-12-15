import en from '@/messages/en.json';
import hi from '@/messages/hi.json';
import mr from '@/messages/mr.json';
import {routing} from '@/i18n/routing';

/**
 * The hero headline in all three languages, for the cycling headline.
 *
 * The catalogues are imported directly rather than through next-intl, because
 * next-intl deliberately gives a page only its own locale. This runs on the
 * server at build time; only the three resulting strings cross into the
 * browser, not the catalogues.
 *
 * The visitor's own language is always first, so it is the one rendered into
 * the HTML and the one assistive technology is given.
 */
const catalogues = {en, hi, mr} as const;

export function heroHeadlines(current: string) {
  const order = [
    current,
    ...routing.locales.filter((locale) => locale !== current)
  ] as (keyof typeof catalogues)[];

  return order
    .filter((locale) => locale in catalogues)
    .map((locale) => ({
      lang: locale,
      text: catalogues[locale].Home.hero.heading
    }));
}
