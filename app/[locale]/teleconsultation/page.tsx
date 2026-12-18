import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {AppLink} from '@/components/AppLink';
import {ConsultTime} from '@/components/ConsultTime';
import type {Locale} from '@/i18n/routing';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Teleconsultation'});
  return pageMetadata({
    locale,
    path: 'teleconsultation',
    title: `${t('title')} — MyHealPass`,
    description: t('intro')
  });
}

/** The interactive time-zone helper is milestone W8. */
export default async function TeleconsultationPage({
  params
}: {
  params: Promise<{locale: Locale}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Teleconsultation');
  const tApp = await getTranslations('App');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />

      <Container className="py-16 sm:py-20">
        <div className="grid gap-14 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t('howTitle')}
            </h2>
            <ol data-reveal-group className="mt-6 space-y-6">
              {[t('howA'), t('howB'), t('howC')].map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-pill border border-primary font-display text-sm font-semibold text-primary"
                  >
                    {index + 1}
                  </span>
                  <p className="text-lg leading-relaxed text-fg-muted">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t('prepareTitle')}
            </h2>
            <ul className="mt-6 space-y-4">
              {[t('prepareA'), t('prepareB'), t('prepareC')].map((item) => (
                <li key={item} className="flex gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.7rem] h-[2px] w-5 shrink-0 bg-border-strong"
                  />
                  <p className="text-lg leading-relaxed text-fg-muted">{item}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-16 grid gap-12 border-t border-border pt-12 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {t('helperTitle')}
            </h2>
            <p className="mt-3 max-w-prose text-lg leading-relaxed text-fg-muted">
              {t('time')}
            </p>
          </section>

          <ConsultTime />
        </div>

        <div data-reveal-group className="mt-16 grid gap-6 border-t border-border pt-12 sm:grid-cols-2">
          {[
            {title: t('notPrescriptionTitle'), body: t('notPrescription')},
            {title: t('feeTitle'), body: t('fee')}
          ].map((block) => (
            <section key={block.title}>
              <h2 className="font-display text-lg font-semibold tracking-tight">
                {block.title}
              </h2>
              <p className="mt-2.5 leading-relaxed text-fg-muted">{block.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12">
          <AppLink target="book" locale={locale} size="lg">
            {tApp('book')}
          </AppLink>
        </div>
      </Container>
    </>
  );
}
