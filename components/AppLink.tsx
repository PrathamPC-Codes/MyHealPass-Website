import type {ReactNode} from 'react';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {appLink, type AppTarget} from '@/lib/appLinks';
import type {Locale} from '@/i18n/routing';

type Variant = 'primary' | 'secondary';
type Size = 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-md font-semibold ' +
  'transition-[background-color,border-color,color,translate] duration-150 border ' +
  'active:translate-y-px';

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary border-transparent hover:bg-primary-hover',
  secondary:
    'bg-surface text-fg border-border hover:bg-surface-strong hover:border-border-strong'
};

const sizes: Record<Size, string> = {
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base'
};

/**
 * A button that leads into the web app.
 *
 * Two states, decided at build time:
 *
 *  - the app is deployed  → a real link, opened in the same tab;
 *  - it is not            → the Contact page, labelled "Early access opening
 *                           soon", so the button is honest instead of dead.
 *
 * This is a server component. The decision is made while the page is built,
 * so none of it reaches the browser as JavaScript.
 */
export async function AppLink({
  target,
  locale,
  variant = 'primary',
  size = 'md',
  className,
  children
}: {
  target: AppTarget;
  locale: Locale;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** The label used once the app is open. Ignored while it is not. */
  children: ReactNode;
}) {
  const link = appLink(target, locale);
  const classes = [base, variants[variant], sizes[size], className]
    .filter(Boolean)
    .join(' ');

  if (link.state === 'open') {
    // An absolute URL, so this is a plain anchor rather than the locale-aware
    // Link, which would prefix it with /en and break it.
    return (
      <a href={link.href} className={classes}>
        {children}
      </a>
    );
  }

  const t = await getTranslations('App');
  return (
    <Link href={link.href} className={classes}>
      {t('comingSoon')}
    </Link>
  );
}

/**
 * The same two states as a quiet text link rather than a button, for places
 * where a second solid button would be too loud.
 */
export async function AppTextLink({
  target,
  locale,
  className,
  children
}: {
  target: AppTarget;
  locale: Locale;
  className?: string;
  children: ReactNode;
}) {
  const link = appLink(target, locale);
  const classes = [
    'rounded-sm text-sm font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline',
    className
  ]
    .filter(Boolean)
    .join(' ');

  if (link.state === 'open') {
    return (
      <a href={link.href} className={classes}>
        {children}
      </a>
    );
  }

  const t = await getTranslations('App');
  return (
    <Link href={link.href} className={classes}>
      {t('comingSoon')}
    </Link>
  );
}
