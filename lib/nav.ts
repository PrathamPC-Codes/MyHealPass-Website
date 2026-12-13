export type NavItem = {
  /** Path without the locale prefix, e.g. '/about'. */
  href: string;
  /** Key under the Nav namespace in messages/*.json. */
  labelKey: string;
};

/**
 * The header and footer render these. It is deliberately empty: the pages it
 * would point at are milestone W4, and a link to a page that does not exist is
 * worse than no link. Add entries here as those pages land.
 */
export const mainNav: NavItem[] = [];

export const localeNames: Record<string, string> = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी'
};
