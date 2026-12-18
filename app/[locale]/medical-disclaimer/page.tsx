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
  const t = await getTranslations({locale, namespace: 'MedicalDisclaimer'});
  return pageMetadata({
    locale,
    path: 'medical-disclaimer',
    title: `${t('title')} — MyHealPass`,
    noindex: true
  });
}

export default async function MedicalDisclaimerPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('MedicalDisclaimer');

  const points = [
    {title: t('pointATitle'), body: t('pointA')},
    {title: t('pointBTitle'), body: t('pointB')},
    {title: t('pointCTitle'), body: t('pointC')},
    {title: t('pointDTitle'), body: t('pointD')}
  ];

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-14 sm:py-20">
        <div className="max-w-prose">
          <LegalDraftNotice />
          <div className="mt-12 space-y-10">
            {points.map((point) => (
              <section key={point.title}>
                <h2 className="font-display text-xl font-semibold tracking-tight">
                  {point.title}
                </h2>
                <p className="mt-3 text-lg leading-relaxed text-fg-muted">{point.body}</p>
              </section>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
