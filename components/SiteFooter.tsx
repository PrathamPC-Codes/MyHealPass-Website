import {useTranslations} from 'next-intl';
import {Container} from './Container';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';
import {Link} from '@/i18n/navigation';
import {footerNav} from '@/lib/nav';

export function SiteFooter() {
  const t = useTranslations('Footer');
  const nav = useTranslations('Nav');

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="grid gap-10 py-14 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
            {t('description')}
          </p>
          <p className="mt-4 text-sm font-semibold text-fg">{t('earlyAccess')}</p>
        </div>

        {footerNav.map((column) => (
          <nav key={column.titleKey} aria-label={t(column.titleKey)}>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              {t(column.titleKey)}
            </h2>
            <ul className="mt-1">
              {column.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center text-sm text-fg-muted transition-colors duration-150 hover:text-fg"
                  >
                    {nav(item.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="text-sm text-fg-muted">
            {t('copyright', {year: new Date().getFullYear()})}
          </p>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              {t('languages')}
            </span>
            <LanguageSwitcher />
          </div>
        </Container>
      </div>
    </footer>
  );
}
