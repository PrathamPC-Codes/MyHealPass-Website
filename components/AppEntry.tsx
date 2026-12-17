'use client';

import {useLocale, useTranslations} from 'next-intl';
import {appLink, isAppOpen} from '@/lib/appLinks';
import type {Locale} from '@/i18n/routing';

/**
 * The header's way in to the web app: Log in, then Create a free account.
 *
 * It renders nothing until NEXT_PUBLIC_APP_URL is set. There is no account to
 * create while the app is not deployed, so a header button would either be a
 * dead end or a second copy of the "early access" message the home page already
 * carries. The moment the variable is set and the site is rebuilt, both appear.
 *
 * This is a client component because the header is one, but the decision is
 * still made at build time: the variable is inlined into the bundle, so no
 * check happens in the visitor's browser.
 */
export function AppEntry({className}: {className?: string}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('App');

  if (!isAppOpen()) return null;

  const login = appLink('login', locale);
  const signup = appLink('signup', locale);
  if (login.state !== 'open' || signup.state !== 'open') return null;

  return (
    <div className={['flex items-center gap-2', className].filter(Boolean).join(' ')}>
      <a
        href={login.href}
        className="hidden whitespace-nowrap rounded-sm px-3 py-2 text-sm font-medium text-fg-muted transition-colors duration-150 hover:text-fg xl:inline-flex"
      >
        {t('login')}
      </a>
      <a
        href={signup.href}
        className="inline-flex items-center justify-center whitespace-nowrap rounded-md border border-transparent bg-primary px-3.5 py-2 text-sm font-semibold text-on-primary transition-[background-color,translate] duration-150 hover:bg-primary-hover active:translate-y-px"
      >
        {t('signupShort')}
      </a>
    </div>
  );
}

/** The same two links stacked, for the mobile drawer. */
export function AppEntryMobile({onNavigate}: {onNavigate?: () => void}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('App');

  if (!isAppOpen()) return null;

  const login = appLink('login', locale);
  const signup = appLink('signup', locale);
  if (login.state !== 'open' || signup.state !== 'open') return null;

  return (
    <div className="mt-2 flex flex-col gap-2 border-t border-border px-3 pb-2 pt-4">
      <a
        href={signup.href}
        onClick={onNavigate}
        className="inline-flex items-center justify-center rounded-md border border-transparent bg-primary px-4 py-3 font-semibold text-on-primary"
      >
        {t('signup')}
      </a>
      <a
        href={login.href}
        onClick={onNavigate}
        className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-4 py-3 font-semibold text-fg"
      >
        {t('login')}
      </a>
    </div>
  );
}
