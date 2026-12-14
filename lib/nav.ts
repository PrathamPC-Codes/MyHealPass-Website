export type NavItem = {
  /** Path without the locale prefix, e.g. '/about'. */
  href: string;
  /** Key under the Nav namespace in messages/*.json. */
  labelKey: string;
};

/** Links in the header. Add a page here once its route exists. */
export const mainNav: NavItem[] = [
  {href: '/about', labelKey: 'about'},
  {href: '/faq', labelKey: 'faq'},
  {href: '/contact', labelKey: 'contact'}
];

/** Links in the footer, beyond those above. */
export const footerNav: NavItem[] = [{href: '/privacy', labelKey: 'privacy'}];

export const localeNames: Record<string, string> = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी'
};

/**
 * Whether a nav item points at the page being shown.
 *
 * next.config.ts sets trailingSlash, so usePathname() returns '/about/' while
 * the hrefs above are written '/about'. Comparing them raw never matches, and
 * the current page silently loses its marker. Both sides are trimmed here so
 * every caller gets the same answer.
 */
export function isCurrentPath(pathname: string, href: string) {
  const trim = (value: string) => value.replace(/\/+$/, '') || '/';
  return trim(pathname) === trim(href);
}
