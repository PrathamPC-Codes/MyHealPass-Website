'use client';

import {useTranslations} from 'next-intl';
import {Container} from './Container';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';
import {ThemeToggle} from './ThemeToggle';
import {MobileNav} from './MobileNav';
import {Link, usePathname} from '@/i18n/navigation';
import {mainNav, isCurrentPath} from '@/lib/nav';

export function SiteHeader() {
  const t = useTranslations('Nav');
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
      <Container className="flex h-16 items-center gap-4">
        <Link href="/" aria-label={t('home')} className="shrink-0 rounded-sm">
          <Logo />
        </Link>

        <nav aria-label={t('primary')} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const current = isCurrentPath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={
                      'rounded-sm px-3 py-2 text-sm font-medium transition-colors duration-150 ' +
                      (current ? 'text-primary' : 'text-fg-muted hover:text-fg')
                    }
                  >
                    {t(item.labelKey)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <ThemeToggle />
          <MobileNav />
        </div>
      </Container>

      {/* Below the small breakpoint the switcher gets its own row rather than
          crowding the logo off the screen. */}
      <div className="border-t border-border sm:hidden">
        <Container className="flex justify-center py-2">
          <LanguageSwitcher />
        </Container>
      </div>
    </header>
  );
}
