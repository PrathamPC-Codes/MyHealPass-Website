import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Prose} from '@/components/Prose';

export const metadata: Metadata = {
  title: 'Privacy — MyHealPass',
  // Not indexable until it is a real policy.
  robots: {index: false, follow: false}
};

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
      <PageHeader title={t('title')} />

      <Container className="py-14 sm:py-20">
        {/*
          This page is a shell, not a policy. A health product's privacy notice
          carries legal weight in India under the DPDP Act, and writing a
          plausible-sounding one would be worse than having none: people would
          rely on promises nobody has made. It states its own status instead,
          and is marked noindex until a lawyer-reviewed policy replaces it.
        */}
        <div className="max-w-prose rounded-lg border-2 border-dashed border-border bg-surface p-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            {t('status.label')}
          </p>
          <p className="mt-3 font-semibold text-fg">{t('status.heading')}</p>
          <p className="mt-2 text-fg-muted">{t('status.body')}</p>
        </div>

        <div className="mt-10">
          <Prose>
            <p>{t('needs.intro')}</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>{t('needs.a')}</li>
              <li>{t('needs.b')}</li>
              <li>{t('needs.c')}</li>
              <li>{t('needs.d')}</li>
            </ul>
          </Prose>
        </div>
      </Container>
    </>
  );
}
