import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Thread} from '@/components/Thread';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'HowItWorks'});
  return {title: `${t('title')} — MyHealPass`, description: t('intro')};
}

/**
 * The patient journey. The pinned, scrubbed version is milestone W8; this is
 * the readable structure it will be built on — a plain ordered list, which is
 * also exactly what it must fall back to on a phone and under reduced motion.
 */
export default async function HowItWorksPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('HowItWorks');

  const stages = [
    {key: 'a', phase: 1},
    {key: 'b', phase: 1},
    {key: 'c', phase: 1},
    {key: 'd', phase: 2},
    {key: 'e', phase: 2},
    {key: 'f', phase: 2}
  ];

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <ol className="relative space-y-12">
          {stages.map((stage, index) => (
            <li key={stage.key} className="relative sm:pl-16">
              {/*
                Solid through the stages that exist, dashed through the ones
                still being drawn. One connector per stage, so the line follows
                the text however tall a translation makes it.
              */}
              {index < stages.length - 1 && (
                <Thread
                  viewBox="0 0 2 100"
                  preserveAspectRatio="none"
                  d="M1 0 L1 100"
                  variant={stage.phase === 1 ? 'solid' : 'dashed'}
                  draw="scroll"
                  tone={stage.phase === 1 ? 'text-primary' : 'text-border-strong'}
                  className="absolute left-[0.94rem] top-9 hidden h-[calc(100%+1.5rem)] w-[2px] sm:block"
                />
              )}
              <span
                aria-hidden="true"
                className={
                  'absolute left-0 top-0 hidden h-8 w-8 place-items-center rounded-pill border bg-bg font-display text-sm font-semibold sm:grid ' +
                  (stage.phase === 1
                    ? 'border-primary text-primary'
                    : 'border-dashed border-border-strong text-fg-muted')
                }
              >
                {index + 1}
              </span>

              <p
                className={
                  'text-xs font-semibold uppercase tracking-wider ' +
                  (stage.phase === 1 ? 'text-accent' : 'text-fg-muted')
                }
              >
                {stage.phase === 1 ? t('phase1') : t('phase2')}
              </p>

              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                {t(`stages.${stage.key}.title`)}
              </h2>
              <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
                {t(`stages.${stage.key}.body`)}
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-16 max-w-prose border-t border-border pt-8 text-lg leading-relaxed text-fg-muted">
          {t('note')}
        </p>
      </Container>
    </>
  );
}
