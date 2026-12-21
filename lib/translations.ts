import {routing, type Locale} from '@/i18n/routing';

export type TranslationStatus = 'ready' | 'review' | 'english';

/**
 * How far along each language is.
 *
 * This is a fact about the project, not a piece of text, so it lives in code
 * and not in the message catalogues — the same reason the roadmap's "which
 * phase is live" moved out of them in W10. A status kept in a catalogue has to
 * stay one literal English word to keep working, which means a translator
 * doing exactly the right thing with it breaks the site and nothing fails.
 *
 *   ready   — the copy really is in that language and has been checked.
 *   review  — it has been translated, but no native speaker has checked the
 *             health wording yet. The brief requires that check before launch.
 *   english — the catalogue still carries English, which is what Hindi and
 *             Marathi were before W10. No language is in this state today; it
 *             is here for the next one added, which starts there.
 *
 * 'review' does two things at once: the page carries a line saying the
 * translation is still being checked, and search engines are told not to index
 * it, so an unreviewed medical sentence cannot appear in a search result
 * stripped of the notice that sits above it on the page. Move a language to
 * 'ready' and both switch off together.
 */
export const TRANSLATION_STATUS: Record<Locale, TranslationStatus> = {
  en: 'ready',
  hi: 'review',
  mr: 'review'
};

/*
 * A switch over the whole site, independent of any one language.
 *
 * The site goes live before it is finished being checked: two facts are still
 * placeholders, the legal pages are drafts waiting on a lawyer, and the brief
 * forbids shipping a visible placeholder into a search result. While this is
 * off, every page is live and shareable but carries noindex, so a link sent to
 * a person works and a search engine stays away.
 *
 * Read at BUILD time, so turning it on means building and deploying again.
 * Anything other than the exact word "true" is off, which is the safe way
 * round: a typo leaves the site unindexed rather than exposing it.
 */
export const siteIndexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === 'true';

/** Whether a language's pages may be indexed by a search engine. */
export function isIndexable(locale: Locale): boolean {
  return siteIndexable && TRANSLATION_STATUS[locale] === 'ready';
}

/** The languages that may be indexed, in the order they are declared. */
export const indexableLocales: readonly Locale[] = routing.locales.filter(isIndexable);
