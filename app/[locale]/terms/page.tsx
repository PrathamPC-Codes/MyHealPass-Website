import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {LegalDraftNotice} from '@/components/LegalDraftNotice';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Terms'});
  // Kept out of search until a lawyer has read it: a draft that ranks is worse
  // than no page, because people would rely on it.
  return pageMetadata({
    locale,
    path: 'terms',
    title: `${t('title')} — MyHealPass`,
    noindex: true
  });
}

export default async function TermsPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Terms');

  const sections = [
    {title: t('scopeTitle'), body: t('scope')},
    {title: t('serviceTitle'), body: t('service')},
    {title: t('notAdviceTitle'), body: t('notAdvice')},
    {title: t('costTitle'), body: t('cost')},
    {title: t('openTitle'), body: t('open')}
  ];

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-14 sm:py-20">
        <div className="max-w-prose">
          <LegalDraftNotice />
          <div className="mt-12 space-y-10">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-xl font-semibold tracking-tight">
                  {section.title}
                </h2>
                <p className="mt-3 text-lg leading-relaxed text-fg-muted">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
