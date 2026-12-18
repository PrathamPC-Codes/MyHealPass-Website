import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Journey, type JourneyStage} from '@/components/Journey';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'HowItWorks'});
  return pageMetadata({
    locale,
    path: 'how-it-works',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

/**
 * The patient journey.
 *
 * The list is built here, on the server, so it is readable before any script
 * arrives; Journey adds the travelling thread on top of it.
 */
export default async function HowItWorksPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('HowItWorks');

  const stages: JourneyStage[] = (
    [
      {key: 'a', phase: 1},
      {key: 'b', phase: 1},
      {key: 'c', phase: 1},
      {key: 'd', phase: 2},
      {key: 'e', phase: 2},
      {key: 'f', phase: 2}
    ] as const
  ).map((stage) => ({
    key: stage.key,
    phase: stage.phase,
    phaseLabel: stage.phase === 1 ? t('phase1') : t('phase2'),
    title: t(`stages.${stage.key}.title`),
    body: t(`stages.${stage.key}.body`)
  }));

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <Journey stages={stages} />

        <p className="mt-16 max-w-prose border-t border-border pt-8 text-lg leading-relaxed text-fg-muted">
          {t('note')}
        </p>
      </Container>
    </>
  );
}
