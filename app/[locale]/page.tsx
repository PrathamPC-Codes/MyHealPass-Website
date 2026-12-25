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
import {Faq} from '@/components/Faq';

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
  const tRoadmap = await getTranslations('Roadmap');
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

  const NEXT_PAGES = [
    {key: 'a', href: '/how-it-works'},
    {key: 'b', href: '/faq'},
    {key: 'c', href: '/roadmap'},
    {key: 'd', href: '/for-doctors'}
  ] as const;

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
                  className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline decoration-border-strong underline-offset-4 transition-colors duration-150 hover:decoration-primary"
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

      {/*
        What works now, and what is coming.
        The phase descriptions are the roadmap page's own, read here rather than
        written again, so the front page can never promise a phase something the
        roadmap does not.
      */}
      <section className="border-t border-border py-20">
        <Container>
          <div data-reveal className="max-w-prose">
            <h2 className="font-display text-display-sm font-semibold tracking-tight text-balance">
              {t('phases.title')}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-fg-muted">{t('phases.body')}</p>
          </div>

          <ol
            data-reveal-group
            className="mt-10 divide-y divide-border border-y border-border"
          >
            {(['one', 'two', 'three'] as const).map((key, index) => (
              <li
                key={key}
                className="flex flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:gap-8"
              >
                <div className="flex items-baseline gap-3 sm:w-48 sm:shrink-0">
                  <h3 className="font-display text-lg font-semibold tracking-tight">
                    {tRoadmap(`phases.${key}.name`)}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                      index === 0 ? 'bg-accent-100 text-accent-900' : 'bg-surface text-fg-muted'
                    }`}
                  >
                    {index === 0 ? t('phases.nowLabel') : t('phases.comingLabel')}
                  </span>
                </div>
                <p className="text-lg leading-relaxed text-fg-muted">
                  {tRoadmap(`phases.${key}.body`)}
                </p>
              </li>
            ))}
          </ol>

          <div data-reveal className="mt-8">
            <Link href="/roadmap" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              {t('phases.link')}
            </Link>
          </div>
        </Container>
      </section>

      {/*
        The four questions that decide whether someone keeps reading: two
        practical, two about the limits of what this is. The other four are a
        click away. The structured data for them stays on the FAQ page alone —
        one set of questions should have one home as far as a search engine is
        concerned.
      */}
      <section className="border-t border-border bg-surface py-20">
        <Container>
          <div data-reveal className="max-w-prose">
            <h2 className="font-display text-display-sm font-semibold tracking-tight text-balance">
              {t('faq.title')}
            </h2>
          </div>

          <div data-reveal className="mt-8">
            <Faq keys={['a', 'c', 'f', 'g']} />
          </div>

          <div data-reveal className="mt-8">
            <Link href="/faq" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              {t('faq.link')}
            </Link>
          </div>
        </Container>
      </section>

      {/*
        Signposts to the pages this one could not otherwise reach: without them
        About, the FAQ, the roadmap and the page for doctors are only in the
        header and the footer. A list rather than a row of cards — four boxes
        with an icon each would say less than four sentences do.
      */}
      <section className="border-t border-border py-20">
        <Container>
          <div data-reveal className="max-w-prose">
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t('next.title')}
            </h2>
          </div>

          <ul
            data-reveal-group
            className="mt-8 grid border-b border-border sm:grid-cols-2 sm:gap-x-12"
          >
            {NEXT_PAGES.map(({key, href}) => (
              <li
                key={key}
                /*
                   The whole row is the target, not just the title, so the
                   whole row has to answer a thumb.
                   A background step rather than the buttons' 1px settle: a
                   single pixel is invisible across a row this wide, and on a
                   phone there is no hover to precede it, so the press is the
                   only signal a thumb ever gets. It has to be one that can be
                   seen. No scale and no shadow, which would dress a row of
                   text up as a button.
                */
                className="relative border-t border-border px-3 py-5 transition-colors duration-[var(--duration-fast)] hover:bg-surface active:bg-surface-strong sm:-mx-3"
              >
                <h3 className="font-display text-lg font-semibold tracking-tight">
                  <Link href={href} className="underline-offset-4 hover:underline">
                    {/*
                      Stretched over the whole row, so the description and the
                      space beside it are part of the target rather than dead
                      ground next to a short piece of text. The row is the
                      positioned ancestor it stretches to.
                    */}
                    <span className="absolute inset-0" aria-hidden="true" />
                    {t(`next.items.${key}.title`)}
                  </Link>
                </h3>
                <p className="mt-1.5 text-fg-muted">{t(`next.items.${key}.body`)}</p>
              </li>
            ))}
          </ul>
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
