import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Prose} from '@/components/Prose';

export const metadata: Metadata = {title: 'About — MyHealPass'};

export default async function AboutPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('About');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-14 sm:py-20">
        <Prose>
          <p>{t('p1')}</p>
          <p>{t('p2')}</p>
          <p>{t('p3')}</p>
        </Prose>
      </Container>
    </>
  );
}
