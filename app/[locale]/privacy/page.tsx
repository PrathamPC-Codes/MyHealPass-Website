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
  const t = await getTranslations({locale, namespace: 'Privacy'});
  return pageMetadata({
    locale,
    path: 'privacy',
    title: `${t('title')} — MyHealPass`,
    noindex: true
  });
}

export default async function PrivacyPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Privacy');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-14 sm:py-20">
        <div className="max-w-prose">
          <LegalDraftNotice />

          <section className="mt-12">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t('scopeTitle')}
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-fg-muted">{t('scope')}</p>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t('promisesTitle')}
            </h2>
            <ul className="mt-5 space-y-4">
              {[t('promiseA'), t('promiseB'), t('promiseC')].map((promise) => (
                <li key={promise} className="flex gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.7rem] h-[2px] w-5 shrink-0 bg-accent"
                  />
                  <p className="text-lg leading-relaxed">{promise}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {t('openTitle')}
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-fg-muted">{t('open')}</p>
          </section>

          <p className="mt-10 border-t border-border pt-6 text-fg-muted">
            {t('contactLine')}
          </p>
        </div>
      </Container>
    </>
  );
}
