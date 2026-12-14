import {useTranslations} from 'next-intl';
import {Container} from './Container';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';
import {Link} from '@/i18n/navigation';
import {mainNav, footerNav} from '@/lib/nav';

export function SiteFooter() {
  const t = useTranslations('Footer');
  const nav = useTranslations('Nav');

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="grid gap-10 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-fg-muted">{t('placeholder')}</p>
        </div>

        <nav aria-label={t('pages')}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            {t('pages')}
          </h2>
          <ul className="mt-3 space-y-2">
            {[...mainNav, ...footerNav].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-fg-muted transition-colors duration-150 hover:text-fg"
                >
                  {nav(item.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            {t('languages')}
          </h2>
          <div className="mt-3">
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
