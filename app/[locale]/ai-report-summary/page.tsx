import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Link} from '@/i18n/navigation';
import {AppLink} from '@/components/AppLink';
import {ReportExplorer} from '@/components/ReportExplorer';
import type {Locale} from '@/i18n/routing';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'AiReportSummary'});
  return pageMetadata({
    locale,
    path: 'ai-report-summary',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

/**
 * What the report summary does, and an example of it.
 *
 * The example report is invented and labelled as such; its explanations
 * define words rather than interpret anyone's results.
 */
export default async function AiReportSummaryPage({
  params
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('AiReportSummary');
  const tApp = await getTranslations('App');

  const sections = [
    {title: t('whatTitle'), body: t('what')},
    {title: t('languagesTitle'), body: t('languages')},
    {title: t('privacyTitle'), body: t('privacy')}
  ];

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-12">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {section.title}
                </h2>
                <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
                  {section.body}
                </p>
              </section>
            ))}

            <div>
              <AppLink target="report" locale={locale} size="lg">
                {tApp('report')}
              </AppLink>
            </div>
          </div>

          <aside className="rounded-lg border border-border-strong p-7">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t('limitsTitle')}
            </h2>
            <ul data-reveal-group className="mt-5 space-y-5">
              {[t('limitA'), t('limitB'), t('limitC')].map((limit) => (
                <li key={limit} className="flex gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.6rem] h-[2px] w-5 shrink-0 bg-border-strong"
                  />
                  <p className="leading-relaxed">{limit}</p>
                </li>
              ))}
            </ul>
            <Link
              href="/medical-disclaimer"
              className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline decoration-border-strong underline-offset-4 transition-colors duration-150 hover:decoration-primary"
            >
              {t('disclaimerLink')}
            </Link>
          </aside>
        </div>

        <section className="mt-20 border-t border-border pt-14">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {t('explorer.title')}
          </h2>
          <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
            {t('explorer.intro')}
          </p>

          <div className="mt-8 max-w-3xl">
            <ReportExplorer />
          </div>
        </section>
      </Container>
    </>
  );
}
