import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import {Card, CardIcon} from '@/components/Card';
import {Prose} from '@/components/Prose';
import {Mail} from '@/components/Icons';

export const metadata: Metadata = {title: 'Contact — MyHealPass'};

export default async function ContactPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Contact');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-14 sm:py-20">
        <Prose>
          <p>{t('p1')}</p>
        </Prose>

        {/*
          No address, phone number or form here on purpose. Publishing an
          invented contact route for a health product would send real people
          nowhere. Real details land with the copy in W5.
        */}
        <Card className="mt-8 max-w-prose">
          <CardIcon tone="subtle">
            <Mail />
          </CardIcon>
          <h2 className="mt-4 text-lg font-semibold">{t('pending.title')}</h2>
          <p className="mt-2 text-fg-muted">{t('pending.body')}</p>
        </Card>
      </Container>
    </>
  );
}
