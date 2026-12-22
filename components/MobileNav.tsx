'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {mainNav, footerNav, isCurrentPath} from '@/lib/nav';
import {AppEntryMobile} from './AppEntry';

export function MobileNav() {
  const t = useTranslations('Nav');
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Escape closes it, which keyboard users expect of anything overlaying.
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // The drawer carries every public page: the header's short list first, then
  // the footer's groups flattened, with duplicates dropped.
  const items = [
    ...mainNav,
    ...footerNav
      .flatMap((column) => column.items)
      .filter((item) => !mainNav.some((main) => main.href === item.href))
  ];

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="grid h-11 w-11 place-items-center rounded-md border border-border bg-surface text-fg transition-[background-color,border-color] duration-150 hover:border-border-strong hover:bg-surface-strong"
      >
        <span className="sr-only">{open ? t('closeMenu') : t('openMenu')}</span>
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {open ? (
            <path d="m6 6 12 12M18 6 6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      <div
        id="mobile-nav"
        hidden={!open}
        className={
          'absolute inset-x-0 top-full border-b border-border bg-bg shadow-lg ' +
          // The class is only present while the drawer is open, so the fade
          // plays each time it is opened and never on the way out.
          (open ? 'panel-enter' : '')
        }
      >
        <ul className="px-5 py-3">
          {items.map((item) => {
            const current = isCurrentPath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={
                    'block rounded-md px-3 py-3 font-medium transition-colors duration-150 ' +
                    (current
                      ? 'bg-primary-subtle text-on-primary-subtle'
                      : 'text-fg hover:bg-surface-strong')
                  }
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            );
          })}
        </ul>

        <AppEntryMobile onNavigate={() => setOpen(false)} />
      </div>
    </div>
  );
}
