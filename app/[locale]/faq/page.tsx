import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';

export const metadata: Metadata = {title: 'Questions — MyHealPass'};

const questions = ['a', 'b', 'c', 'd'];

export default async function FaqPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Faq');

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <Container className="py-14 sm:py-20">
        {/* Native disclosure elements: they work without JavaScript and are
            already keyboard and screen-reader friendly. */}
        <div className="max-w-prose divide-y divide-border rounded-lg border border-border">
          {questions.map((key) => (
            <details key={key} className="group p-5 open:bg-surface">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {t(`items.${key}.q`)}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-primary transition-transform duration-150 group-open:rotate-45"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>
              <p className="mt-3 text-fg-muted">{t(`items.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </Container>
    </>
  );
}
