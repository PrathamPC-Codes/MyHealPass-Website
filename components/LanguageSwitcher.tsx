'use client';

import {useLocale, useTranslations} from 'next-intl';
import {routing} from '@/i18n/routing';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames} from '@/lib/nav';

/**
 * Keeps the reader on the same page when they change language. usePathname
 * here returns the path without the locale prefix, so the same path can be
 * handed back with a different one.
 */
export function LanguageSwitcher() {
  const t = useTranslations('Nav');
  const active = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t('languages')}>
      <ul className="flex items-center gap-1 rounded-pill border border-border bg-surface p-1">
        {routing.locales.map((locale) => {
          const current = locale === active;
          return (
            <li key={locale}>
              <Link
                href={pathname}
                locale={locale}
                lang={locale}
                hrefLang={locale}
                aria-current={current ? 'true' : undefined}
                className={
                  'block rounded-pill px-3 py-1 text-sm font-semibold transition-[background-color,color] duration-150 ' +
                  (current
                    ? 'bg-primary text-on-primary'
                    : 'text-fg-muted hover:bg-surface-strong hover:text-fg')
                }
              >
                {localeNames[locale] ?? locale}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
