import {useTranslations} from 'next-intl';
import {Container} from './Container';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';

export function SiteFooter() {
  const t = useTranslations('Footer');

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-fg-muted">{t('placeholder')}</p>
        </div>

        <div className="sm:text-right">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            {t('languages')}
          </h2>
          <div className="mt-3 flex sm:justify-end">
            <LanguageSwitcher />
          </div>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="py-5">
          <p className="text-sm text-fg-muted">
            {t('copyright', {year: new Date().getFullYear()})}
          </p>
        </Container>
      </div>
    </footer>
  );
}
