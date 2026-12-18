import {useLocale, useMessages, useTranslations} from 'next-intl';
import {Container} from './Container';

/**
 * A line at the top of a page whose language is not finished.
 *
 * Meta.translated says where a catalogue stands, and there are three answers:
 *
 *   yes     — the copy really is in that language, and nothing is shown.
 *   review  — it has been translated, but no native speaker has checked the
 *             health wording yet. The brief requires that check before launch,
 *             so until it happens the page says so rather than letting a reader
 *             assume a medical sentence has been through a human.
 *   no      — the catalogue still carries English, which is what Hindi and
 *             Marathi did before W10.
 *
 * Saying which of the three it is costs one line and is the honest half of
 * shipping a translation early.
 */
export function TranslationNotice() {
  const t = useTranslations('Translation');
  const locale = useLocale();
  const messages = useMessages() as {Meta?: {translated?: string}};
  const state = messages.Meta?.translated;

  if (state === 'yes') return null;

  return (
    <div className="border-b border-border bg-primary-subtle text-on-primary-subtle">
      <Container className="py-2.5">
        <p className="text-center text-sm font-medium" lang={locale}>
          {state === 'review' ? t('reviewNotice') : t('notice')}
        </p>
      </Container>
    </div>
  );
}
