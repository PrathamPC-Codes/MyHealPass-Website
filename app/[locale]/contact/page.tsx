import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Contact'});
  return pageMetadata({
    locale,
    path: 'contact',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

export default async function ContactPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Contact');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <div className="max-w-prose">
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            {t('emailLabel')}
          </p>
          {/*
            The address itself is still to be confirmed, so the placeholder from
            PRODUCT_FACTS.md is shown rather than a mailto: that goes nowhere.
          */}
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight">
            {t('email')}
          </p>

          <div className="mt-12 rounded-lg border border-border bg-surface p-7">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              {t('noFormTitle')}
            </h2>
            <p className="mt-3 leading-relaxed text-fg-muted">{t('noForm')}</p>
            <p className="mt-4 leading-relaxed text-fg-muted">{t('noPhone')}</p>
          </div>
        </div>
      </Container>
    </>
  );
}
