import type {Metadata} from 'next';
import {routing, type Locale} from '@/i18n/routing';
import {absoluteUrl, hasSiteUrl, localePath} from '@/lib/site';
import {indexableLocales, isIndexable} from '@/lib/translations';

/**
 * Everything a search engine or a messaging app reads about a page, built in
 * one place.
 *
 * Fourteen pages each writing their own canonical, language links and social
 * tags is fourteen chances to get one subtly wrong, and a wrong canonical is
 * invisible on the page: nothing looks broken, the page simply stops being
 * found. So each page says what it is — its locale, its path, its title, its
 * description — and the rules live here.
 */

/**
 * Open Graph wants a language AND a region. India is the region for all three:
 * these are the languages of the country the care is in, and Hindi and Marathi
 * are not written anywhere else.
 */
const OG_LOCALE: Record<Locale, string> = {
  en: 'en_IN',
  hi: 'hi_IN',
  mr: 'mr_IN'
};

/** 1200x630 social card, one per language. Built by scripts/make-og.mjs. */
function cardPath(locale: Locale) {
  return `/og/${locale}.png`;
}

type PageMetadataOptions = {
  /** The page's locale, as it came from the route. */
  locale: string;
  /** The route under the locale: '' for home, 'faq', 'how-it-works'. */
  path?: string;
  title: string;
  description?: string;
  /**
   * Set for a page that must never be indexed whatever language it is in:
   * the legal drafts awaiting a lawyer, and the internal styleguide. This is
   * separate from a language being under review, because the two have
   * different answers about following links out of the page.
   */
  noindex?: boolean;
};

export function pageMetadata({
  locale: rawLocale,
  path = '',
  title,
  description,
  noindex = false
}: PageMetadataOptions): Metadata {
  const locale = rawLocale as Locale;
  const selfPath = localePath(locale, path);
  const canonical = absoluteUrl(selfPath);

  const metadata: Metadata = {title, description};

  /*
   * A canonical goes on every page, including the ones that are not indexed:
   * it is the page saying which address is its own, which matters to anything
   * that follows a link with a tracking parameter stuck on the end.
   */
  const alternates: NonNullable<Metadata['alternates']> = {};
  if (canonical) alternates.canonical = canonical;

  /*
   * hreflang is a set of mutual claims — each page naming its counterparts in
   * the other languages — so it only means anything between pages that may
   * actually be indexed. While Hindi and Marathi are under review they are
   * noindex, which leaves English pointing at nothing but itself, so the
   * annotations are left out entirely rather than emitted as a cluster of one.
   * Move a language to 'ready' in lib/translations.ts and they appear.
   */
  if (canonical && !noindex && indexableLocales.length > 1) {
    const languages: Record<string, string> = {};
    for (const other of indexableLocales) {
      languages[other] = absoluteUrl(localePath(other, path))!;
    }
    // Which page a reader gets when none of our languages is theirs.
    languages['x-default'] = absoluteUrl(localePath(routing.defaultLocale, path))!;
    alternates.languages = languages;
  }

  if (Object.keys(alternates).length > 0) metadata.alternates = alternates;

  /*
   * Two different reasons to stay out of the index, and they deserve two
   * different answers about links. A legal draft is noindex AND nofollow,
   * which is how it has been since W6. A page whose only problem is that its
   * language has not been reviewed is still an ordinary page: a crawler is
   * welcome to follow it onwards to the English pages it links to.
   */
  if (noindex) {
    metadata.robots = {index: false, follow: false};
  } else if (!isIndexable(locale)) {
    metadata.robots = {index: false, follow: true};
  }

  /*
   * Open Graph is what a WhatsApp message looks like when someone forwards
   * this site to a relative abroad, which is realistically how many of the
   * first visitors will arrive. It is worth having even on a page that is not
   * indexed — being shared and being searched are different things.
   */
  const card = absoluteUrl(cardPath(locale));
  metadata.openGraph = {
    type: 'website',
    siteName: 'MyHealPass',
    locale: OG_LOCALE[locale],
    title,
    ...(description ? {description} : {}),
    ...(canonical ? {url: canonical} : {}),
    ...(card
      ? {images: [{url: card, width: 1200, height: 630, alt: 'MyHealPass'}]}
      : {})
  };

  metadata.twitter = {
    // No account to name: twitter:site is left out rather than invented.
    card: 'summary_large_image',
    title,
    ...(description ? {description} : {}),
    ...(card ? {images: [card]} : {})
  };

  return metadata;
}

/** True when the build knows the site's address, so SEO tags are complete. */
export const seoConfigured = hasSiteUrl;
