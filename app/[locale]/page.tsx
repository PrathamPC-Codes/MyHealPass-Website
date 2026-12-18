import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {ButtonLink} from '@/components/Button';
import {AppLink} from '@/components/AppLink';
import {isAppOpen} from '@/lib/appLinks';
import {Thread} from '@/components/Thread';
import {CyclingHeadline} from '@/components/hero/CyclingHeadline';
import {HeroScene} from '@/components/hero/HeroScene';
import {heroHeadlines} from '@/lib/headlines';
import {Link} from '@/i18n/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {JsonLd} from '@/components/JsonLd';
import {organizationSchema} from '@/lib/structuredData';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Home'});
  return pageMetadata({locale, title: 'MyHealPass', description: t('hero.body')});
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function HomePage({
  params
}: {
  // generateStaticParams only ever emits the three routing locales, so this is
  // narrower than a bare string and lets the app links be type-checked.
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  const tApp = await getTranslations('App');
  const appOpen = isAppOpen();
  const headlines = heroHeadlines(locale);
  // Undefined until the site has an address; nothing half-built is emitted.
  const organization = organizationSchema(locale, t('hero.body'));

  const can = [
    {key: 'a', href: '/ai-report-summary'},
    {key: 'b', href: '/ai-report-summary'},
    {key: 'c', href: '/teleconsultation'}
  ];

  return (
    <>
      {organization ? <JsonLd data={organization} /> : null}
      {/*
        Hero. No background orbs and no gradient: the composition is the globe
        and the thread. The headline is real text rendered on the server in the
        visitor's own language, so it reads before any script arrives.
      */}
      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-fg-muted">
                {t('hero.eyebrow')}
              </p>

              <h1 className="mt-5 font-display text-display-lg font-semibold leading-[1.1] tracking-tight text-balance">
                <CyclingHeadline variants={headlines} />
              </h1>

              <p className="mt-7 max-w-prose text-xl leading-relaxed text-fg-muted">
                {t('hero.body')}
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <AppLink target="report" locale={locale} size="lg">
                  {tApp('report')}
                </AppLink>
                <ButtonLink href="/how-it-works" size="lg" variant="secondary">
                  {t('hero.primary')}
                </ButtonLink>
              </div>
            </div>

            <HeroScene />
          </div>
        </Container>
      </section>

      {/*
        What you can do. Not three identical cards in a row: a numbered list
        with the thread running down it, because these are three parts of one
        journey rather than three unrelated features.
      */}
      <section className="border-t border-border py-20">
        <Container>
          <div data-reveal className="max-w-prose">
            <h2 className="font-display text-display-sm font-semibold tracking-tight text-balance">
              {t('can.title')}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-fg-muted">{t('can.body')}</p>
          </div>

          <ol data-reveal-group className="relative mt-14 space-y-14">
            {/* The thread, drawn as the list is scrolled past. Decorative. */}
            <Thread
              viewBox="0 0 2 100"
              preserveAspectRatio="none"
              d="M1 0 L1 100"
              draw="scroll"
              className="absolute left-[0.9rem] top-2 hidden h-[calc(100%-3rem)] w-[2px] sm:block"
            />

            {can.map((item, index) => (
              <li key={item.key} className="relative sm:pl-16">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 hidden h-8 w-8 place-items-center rounded-pill border border-border-strong bg-bg font-display text-sm font-semibold text-primary sm:grid"
                >
                  {index + 1}
                </span>
                <h3 className="font-display text-2xl font-semibold tracking-tight">
                  {t(`can.items.${item.key}.title`)}
                </h3>
                <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
                  {t(`can.items.${item.key}.body`)}
                </p>
                <Link
                  href={item.href}
                  className="mt-4 inline-block font-semibold text-primary underline decoration-border-strong underline-offset-4 transition-colors duration-150 hover:decoration-primary"
                >
                  {t(`can.items.${item.key}.link`)}
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* How to start */}
      <section className="border-t border-border bg-surface py-20">
        <Container>
          <div data-reveal className="max-w-prose">
            <h2 className="font-display text-display-sm font-semibold tracking-tight">
              {t('steps.title')}
            </h2>
            <p className="mt-4 text-lg text-fg-muted">{t('steps.body')}</p>
          </div>

          <ol data-reveal-group className="mt-12 grid gap-10 sm:grid-cols-3">
            {['a', 'b', 'c'].map((key, index) => (
              <li key={key}>
                <p
                  aria-hidden="true"
                  className="font-display text-4xl font-semibold text-border-strong"
                >
                  {index + 1}
                </p>
                <h3 className="mt-3 text-lg font-semibold">
                  {t(`steps.items.${key}.title`)}
                </h3>
                <p className="mt-2 leading-relaxed text-fg-muted">
                  {t(`steps.items.${key}.body`)}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/*
        What MyHealPass does not do. Unusual to put the limits on a front page,
        and the reason it is here: a patient deciding whether to trust this with
        a medical report is better served by the boundary than by another claim.
      */}
      <section className="border-t border-border py-20">
        <Container>
          <div data-reveal className="rounded-lg border border-border-strong p-8 sm:p-10">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t('limits.title')}
            </h2>
            <ul className="mt-6 space-y-4">
              {['a', 'b', 'c'].map((key) => (
                <li key={key} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-[0.7rem] h-[2px] w-6 shrink-0 bg-border-strong"
                  />
                  <p className="text-lg leading-relaxed">{t(`limits.${key}`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Early access */}
      <section className="border-t border-border bg-surface py-20">
        <Container>
          <div data-reveal className="max-w-prose">
            <h2 className="font-display text-display-sm font-semibold tracking-tight text-balance">
              {t('cta.heading')}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-fg-muted">{t('cta.body')}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {appOpen && (
                <AppLink target="signup" locale={locale} size="lg">
                  {tApp('signup')}
                </AppLink>
              )}
              <ButtonLink
                href="/contact"
                size="lg"
                variant={appOpen ? 'secondary' : 'primary'}
              >
                {t('cta.button')}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
