import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Container} from '@/components/Container';
import {ButtonLink} from '@/components/Button';

export default async function PlaceholderHomePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Setup');

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      {/* Two soft washes of brand colour. Decorative only, hidden from readers
          who are not looking at the page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-48 h-[34rem] w-[34rem] rounded-full bg-primary opacity-[0.18] blur-[80px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 -left-36 h-[26rem] w-[26rem] rounded-full bg-accent opacity-[0.16] blur-[80px]"
      />

      <Container className="relative">
        <span className="inline-flex items-center gap-2 rounded-pill bg-primary-subtle px-3.5 py-1.5 text-sm font-semibold text-on-primary-subtle">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-pill bg-primary"
          />
          {t('badge')}
        </span>

        <h1 className="mt-6 max-w-3xl text-display-lg font-extrabold tracking-tight">
          {t('heading')}
        </h1>

        <p className="mt-5 max-w-prose text-xl text-fg-muted">{t('note')}</p>

        <div className="mt-9">
          <ButtonLink href="/styleguide" size="lg">
            {t('styleguideLink')}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
