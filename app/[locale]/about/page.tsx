import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'About'});
  return pageMetadata({
    locale,
    path: 'about',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

export default async function AboutPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('About');

  const sections = [
    {title: t('missionTitle'), body: t('mission')},
    {title: t('whoTitle'), body: t('who')},
    {title: t('statusTitle'), body: t('status')}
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
          </div>

          <aside className="h-fit rounded-lg border border-border bg-surface p-7">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t('founderTitle')}
            </h2>
            <p className="mt-3 leading-relaxed text-fg-muted">{t('founder')}</p>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-fg-muted">
              {t('companyLabel')}
            </p>
            {/* Shown as written in PRODUCT_FACTS.md, which has no name yet. */}
            <p className="mt-1.5 leading-relaxed text-fg-muted">{t('company')}</p>
          </aside>
        </div>
      </Container>
    </>
  );
}
