import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {Section, SectionHeading} from '@/components/Section';
import {Card, CardIcon} from '@/components/Card';
import {CyclingHeadline} from '@/components/hero/CyclingHeadline';
import {HeroScene} from '@/components/hero/HeroScene';
import {heroHeadlines} from '@/lib/headlines';
import {ButtonLink} from '@/components/Button';
import {Records, ShieldCheck, Share, Languages} from '@/components/Icons';

export default async function HomePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  // All three languages, the visitor's own first, for the cycling headline.
  const headlines = heroHeadlines(locale);

  const features = [
    {key: 'a', icon: <Records />, tone: 'primary' as const},
    {key: 'b', icon: <ShieldCheck />, tone: 'accent' as const},
    {key: 'c', icon: <Share />, tone: 'subtle' as const}
  ];

  const steps = ['a', 'b', 'c'];
  const stats = ['a', 'b', 'c'];

  return (
    <>
      {/*
        Hero.
        No background orbs: the composition is carried by the globe and the
        thread, not by blurred colour. The headline is real text on the server
        in the visitor's own language, so it reads before any script loads.
      */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-fg-muted">
                {t('hero.eyebrow')}
              </p>

              <h1 className="mt-5 font-display text-display-lg font-semibold tracking-tight text-balance">
                <CyclingHeadline variants={headlines} />
              </h1>

              <p className="mt-6 max-w-prose text-xl leading-relaxed text-fg-muted">
                {t('hero.body')}
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href="/about" size="lg">
                  {t('hero.primary')}
                </ButtonLink>
                <ButtonLink href="/faq" size="lg" variant="secondary">
                  {t('hero.secondary')}
                </ButtonLink>
              </div>

            </div>

            <HeroScene />
          </div>
        </Container>
      </section>

      {/* Features */}
      <Section className="border-t border-border">
        <SectionHeading
          eyebrow={t('features.eyebrow')}
          title={t('features.title')}
          body={t('features.body')}
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.key}>
              <CardIcon tone={feature.tone}>{feature.icon}</CardIcon>
              <h3 className="mt-4 text-lg font-semibold">
                {t(`features.items.${feature.key}.title`)}
              </h3>
              <p className="mt-2 text-fg-muted">
                {t(`features.items.${feature.key}.body`)}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      {/* Steps */}
      <Section className="border-t border-border bg-surface">
        <SectionHeading title={t('steps.title')} body={t('steps.body')} />
        <ol className="mt-10 grid gap-5 sm:grid-cols-3">
          {steps.map((key, index) => (
            <li
              key={key}
              className="rounded-lg border border-border bg-bg p-6"
            >
              <span className="grid h-9 w-9 place-items-center rounded-pill bg-primary font-bold text-on-primary">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                {t(`steps.items.${key}.title`)}
              </h3>
              <p className="mt-2 text-fg-muted">{t(`steps.items.${key}.body`)}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Numbers — deliberately shown as dashes until real figures exist. */}
      <Section className="border-t border-border">
        <SectionHeading title={t('stats.title')} body={t('stats.body')} />
        <dl className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
          {stats.map((key) => (
            <div key={key} className="bg-bg p-7">
              <dt className="text-sm text-fg-muted">
                {t(`stats.items.${key}.label`)}
              </dt>
              <dd className="mt-1 text-display-sm font-extrabold tracking-tight text-primary">
                {t(`stats.items.${key}.value`)}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Closing call to action */}
      <Section className="border-t border-border">
        <div className="relative overflow-hidden rounded-xl border border-border bg-surface px-7 py-14 text-center sm:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-primary opacity-[0.16] blur-[70px]"
          />
          <div className="relative mx-auto max-w-prose">
            <CardIcon tone="primary">
              <Languages />
            </CardIcon>
            <h2 className="mt-5 text-display-sm font-extrabold tracking-tight text-balance">
              {t('cta.heading')}
            </h2>
            <p className="mt-3 text-lg text-fg-muted">{t('cta.body')}</p>
            <div className="mt-7 flex justify-center">
              <ButtonLink href="/contact" size="lg">
                {t('cta.button')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
