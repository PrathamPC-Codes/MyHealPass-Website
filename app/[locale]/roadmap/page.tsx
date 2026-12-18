import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Thread} from '@/components/Thread';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Roadmap'});
  return pageMetadata({
    locale,
    path: 'roadmap',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

export default async function RoadmapPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Roadmap');

  /*
   * Which phase is live is a fact about the product, so it is written here and
   * not in the message catalogues. It used to be read from a `status` key whose
   * value had to stay the literal string "now" — which meant a translator doing
   * exactly the right thing, putting it into Hindi, would silently turn every
   * "Now" badge into "Coming" with nothing failing.
   */
  const phases = [
    {key: 'one', now: true},
    {key: 'two', now: false},
    {key: 'three', now: false}
  ] as const;

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <ol data-reveal-group className="relative space-y-14">
          {phases.map(({key, now}, index) => {
            const last = index === phases.length - 1;
            return (
              <li key={key} className="relative sm:pl-16">
                <span
                  aria-hidden="true"
                  className={
                    'absolute left-0 top-1 hidden h-8 w-8 rounded-pill border bg-bg sm:block ' +
                    (now ? 'border-primary' : 'border-dashed border-border-strong')
                  }
                />

                {/*
                  A connector per phase rather than one long line positioned by
                  percentages: percentages are tied to how tall the text happens
                  to be, and Hindi and Marathi copy is taller than English, so
                  they would drift the moment W10 lands.
                */}
                {!last && (
                  <Thread
                    viewBox="0 0 2 100"
                    preserveAspectRatio="none"
                    d="M1 0 L1 100"
                    variant={now ? 'solid' : 'dashed'}
                    draw="scroll"
                    tone={now ? 'text-primary' : 'text-border-strong'}
                    className="absolute left-[0.94rem] top-10 hidden h-[calc(100%+2.5rem)] w-[2px] sm:block"
                  />
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    {t(`phases.${key}.name`)}
                  </h2>
                  <span
                    className={
                      'rounded-pill px-3 py-1 text-xs font-semibold uppercase tracking-wider ' +
                      (now
                        ? 'bg-accent-subtle text-on-accent-subtle'
                        : 'border border-dashed border-border-strong text-fg-muted')
                    }
                  >
                    {now ? t('nowLabel') : t('comingLabel')}
                  </span>
                </div>
                <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
                  {t(`phases.${key}.body`)}
                </p>
              </li>
            );
          })}
        </ol>

        <p className="mt-16 max-w-prose rounded-lg border border-border bg-surface p-6 text-lg leading-relaxed text-fg-muted">
          {t('appsNote')}
        </p>
      </Container>
    </>
  );
}
