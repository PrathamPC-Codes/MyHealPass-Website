import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {JsonLd} from '@/components/JsonLd';
import {faqSchema} from '@/lib/structuredData';
import {Faq} from '@/components/Faq';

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

/** Every question, in one place. The home page shows four of these. */
export default async function FaqPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Faq');

  const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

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
        <Faq keys={items} />
      </Container>
    </>
  );
}
