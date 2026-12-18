import type {Locale} from '@/i18n/routing';
import {absoluteUrl, localePath} from '@/lib/site';

/**
 * The two structured-data types the brief asks for, and no others.
 *
 * What is deliberately NOT here is as much of the decision as what is.
 * schema.org offers MedicalBusiness, MedicalOrganization, Physician and
 * MedicalClinic, and any of them would earn a richer search result. All of
 * them state that we provide medical care. We do not — the medical disclaimer
 * says so in three languages, and Indian law is strict about who may claim
 * otherwise. A false statement is not less false for being machine-readable.
 *
 * Every value below is read from the page's own message catalogue or from
 * PRODUCT_FACTS.md. Nothing is invented to fill a field: no address, no
 * telephone, no founding date, no social profiles, because we do not have
 * them. An absent property is honest; a guessed one is not.
 */

/** Returns undefined when the site has no address yet, so nothing half-built ships. */
export function organizationSchema(
  locale: Locale,
  description: string
): Record<string, unknown> | undefined {
  const url = absoluteUrl(localePath(locale));
  const logo = absoluteUrl('/og/logo.png');
  if (!url || !logo) return undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'MyHealPass',
    url,
    logo,
    description
  };
}

export type FaqEntry = {question: string; answer: string};

/**
 * Built from the same message keys the page renders, so the data and the
 * visible answers cannot drift apart. check-seo.mjs asserts that the number of
 * questions here matches the number of answers on the page.
 */
export function faqSchema(items: FaqEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({question, answer}) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {'@type': 'Answer', text: answer}
    }))
  };
}
