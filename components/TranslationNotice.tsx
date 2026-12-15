import {useLocale, useMessages, useTranslations} from 'next-intl';
import {Container} from './Container';

/**
 * Shown only on a language whose catalogue has not been translated yet.
 *
 * Hindi and Marathi currently carry the English text, key for key, so nothing
 * is missing and nothing has been machine translated into health wording that
 * nobody has checked. Saying so on the page is the honest half of that
 * decision — without it, an English page under /hi/ just looks broken.
 *
 * Reads Meta.translated, which is "yes" only where the copy really is in that
 * language. When W10 lands the translations, the flag flips and this component
 * disappears on its own.
 */
export function TranslationNotice() {
  const t = useTranslations('Translation');
  const locale = useLocale();
  const messages = useMessages() as {Meta?: {translated?: string}};

  if (messages.Meta?.translated === 'yes') return null;

  return (
    <div className="border-b border-border bg-primary-subtle text-on-primary-subtle">
      <Container className="py-2.5">
        <p className="text-center text-sm font-medium" lang={locale}>
          {t('notice')}
        </p>
      </Container>
    </div>
  );
}
