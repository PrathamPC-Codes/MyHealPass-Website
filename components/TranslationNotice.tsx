import {useLocale, useTranslations} from 'next-intl';
import {Container} from './Container';
import type {Locale} from '@/i18n/routing';
import {TRANSLATION_STATUS} from '@/lib/translations';

/**
 * A line at the top of a page whose language is not finished.
 *
 * Where a language stands is read from lib/translations.ts, not from the
 * message catalogue. It used to live in a `Meta.translated` key whose value
 * had to stay the literal English word "review" to work — so a translator
 * doing exactly the right thing with it would have switched the notice off,
 * and nothing would have failed. The same trap as the roadmap's phase status,
 * found in the same milestone.
 *
 * Saying which state a page is in costs one line and is the honest half of
 * shipping a translation early.
 */
export function TranslationNotice() {
  const t = useTranslations('Translation');
  const locale = useLocale() as Locale;
  const status = TRANSLATION_STATUS[locale];

  if (status === 'ready') return null;

  return (
    <div className="border-b border-border bg-primary-subtle text-on-primary-subtle">
      <Container className="py-2.5">
        <p className="text-center text-sm font-medium" lang={locale}>
          {status === 'review' ? t('reviewNotice') : t('notice')}
        </p>
      </Container>
    </div>
  );
}
