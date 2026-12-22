'use client';

import {useTranslations} from 'next-intl';
import {THEME_STORAGE_KEY} from '@/lib/theme';

/**
 * Flips between light and dark and remembers the choice. With nothing stored,
 * the site follows the operating system, which is what globals.css already
 * does; the no-flash script in the layout applies a stored choice before paint.
 *
 * The button holds no React state on purpose. Which icon and which label show
 * is decided in CSS from the data-theme attribute, so the server and the
 * browser render identical markup and there is nothing to hydrate.
 */
export function ThemeToggle() {
  const t = useTranslations('Theme');

  function toggle() {
    const root = document.documentElement;
    const dark =
      root.dataset.theme === 'dark' ||
      (!root.dataset.theme &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    const next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private browsing can refuse storage; the page still works.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="grid h-11 w-11 place-items-center rounded-md border border-border bg-surface text-fg transition-[background-color,border-color] duration-150 hover:border-border-strong hover:bg-surface-strong"
    >
      <span className="theme-light-only items-center justify-center">
        <span className="sr-only">{t('toDark')}</span>
        <svg
          aria-hidden="true"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>

      <span className="theme-dark-only items-center justify-center">
        <span className="sr-only">{t('toLight')}</span>
        <svg
          aria-hidden="true"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      </span>
    </button>
  );
}
