import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Prose} from '@/components/Prose';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'ForDoctors'});
  return pageMetadata({
    locale,
    path: 'for-doctors',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

export default async function ForDoctorsPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('ForDoctors');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <Prose>
          <p>{t('bodyA')}</p>
          <p>{t('bodyB')}</p>
        </Prose>

        <div className="mt-12 max-w-prose rounded-lg border border-border bg-surface p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            {t('contactLabel')}
          </p>
          {/*
            PRODUCT_FACTS.md has no contact address yet, so the placeholder it
            carries is shown as written rather than replaced by a guess.
          */}
          <p className="mt-2 font-display text-xl font-semibold">{t('email')}</p>
          <p className="mt-4 text-sm leading-relaxed text-fg-muted">{t('statusNote')}</p>
        </div>
      </Container>
    </>
  );
}
