import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {Section, SectionHeading} from '@/components/Section';
import {Card, CardIcon} from '@/components/Card';
import {ButtonLink} from '@/components/Button';
import {Records, ShieldCheck, Share, Languages, Phone, Clock} from '@/components/Icons';

export default async function HomePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');

  const features = [
    {key: 'a', icon: <Records />, tone: 'primary' as const},
    {key: 'b', icon: <ShieldCheck />, tone: 'accent' as const},
    {key: 'c', icon: <Share />, tone: 'subtle' as const}
  ];

  const steps = ['a', 'b', 'c'];
  const stats = ['a', 'b', 'c'];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-48 h-[36rem] w-[36rem] rounded-full bg-primary opacity-[0.18] blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-56 -left-36 h-[28rem] w-[28rem] rounded-full bg-accent opacity-[0.16] blur-[80px]"
        />

        <Container className="relative">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-pill bg-primary-subtle px-3.5 py-1.5 text-sm font-semibold text-on-primary-subtle">
                <span aria-hidden="true" className="h-2 w-2 rounded-pill bg-primary" />
                {t('hero.eyebrow')}
              </span>

              <h1 className="mt-6 text-display-lg font-extrabold tracking-tight text-balance">
                {t('hero.heading')}
              </h1>

              <p className="mt-5 max-w-prose text-xl text-fg-muted">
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

            {/* A stand-in for the product shot that arrives with real assets. */}
            <div className="rounded-xl border border-border bg-surface p-6 shadow-[0_24px_50px_-24px] shadow-fg/25">
              <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                {t('hero.panelLabel')}
              </p>
              <ul className="mt-4 divide-y divide-border">
                {[
                  {icon: <Records />, tone: 'subtle' as const, key: 'a'},
                  {icon: <Phone />, tone: 'subtle' as const, key: 'b'},
                  {icon: <Clock />, tone: 'subtle' as const, key: 'c'}
                ].map((row) => (
                  <li key={row.key} className="flex items-center gap-3 py-3.5">
                    <CardIcon tone={row.tone}>{row.icon}</CardIcon>
                    <span className="min-w-0">
                      <span className="block font-semibold">
                        {t(`hero.rows.${row.key}.title`)}
                      </span>
                      <span className="block text-sm text-fg-muted">
                        {t(`hero.rows.${row.key}.body`)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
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
