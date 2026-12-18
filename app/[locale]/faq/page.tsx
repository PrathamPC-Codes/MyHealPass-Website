import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {JsonLd} from '@/components/JsonLd';
import {faqSchema} from '@/lib/structuredData';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Faq'});
  return pageMetadata({
    locale,
    path: 'faq',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

/**
 * Native <details>, so every answer is readable with JavaScript switched off
 * and the browser's own find-in-page can reach closed answers.
 */
export default async function FaqPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Faq');

  const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  // Built from the same keys the page renders below, so the structured
  // data cannot answer a question differently from the visible page.
  const schema = faqSchema(
    items.map((key) => ({question: t(`items.${key}.q`), answer: t(`items.${key}.a`)}))
  );

  return (
    <>
      <JsonLd data={schema} />
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-14 sm:py-20">
        <div className="max-w-prose divide-y divide-border border-y border-border">
          {items.map((key) => (
            <details key={key} className="group py-5">
              <summary className="flex cursor-pointer items-start justify-between gap-6 font-display text-lg font-semibold tracking-tight marker:content-['']">
                {t(`items.${key}.q`)}
                <span
                  aria-hidden="true"
                  className="relative mt-2.5 h-[2px] w-4 shrink-0 bg-fg-muted before:absolute before:inset-0 before:bg-fg-muted before:transition-transform before:duration-[var(--duration-fast)] before:content-[''] group-open:before:rotate-0 before:rotate-90"
                />
              </summary>
              <p className="mt-3 text-lg leading-relaxed text-fg-muted">
                {t(`items.${key}.a`)}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </>
  );
}
