export type NavItem = {
  /** Path without the locale prefix, e.g. '/about'. */
  href: string;
  /** Key under the Nav namespace in messages/*.json. */
  labelKey: string;
};

/**
 * Links in the header. Twelve public pages do not fit across a header, so this
 * is the short list a patient needs; everything else is reachable from the
 * footer, which is grouped.
 */
export const mainNav: NavItem[] = [
  {href: '/how-it-works', labelKey: 'howItWorks'},
  {href: '/roadmap', labelKey: 'roadmap'},
  {href: '/for-doctors', labelKey: 'forDoctors'},
  {href: '/about', labelKey: 'about'},
  {href: '/faq', labelKey: 'faq'},
  {href: '/contact', labelKey: 'contact'}
];

/** Footer, in three columns. Every public page appears in exactly one of them. */
export const footerNav: {titleKey: string; items: NavItem[]}[] = [
  {
    titleKey: 'product',
    items: [
      {href: '/how-it-works', labelKey: 'howItWorks'},
      {href: '/ai-report-summary', labelKey: 'aiReportSummary'},
      {href: '/teleconsultation', labelKey: 'teleconsultation'},
      {href: '/roadmap', labelKey: 'roadmap'}
    ]
  },
  {
    titleKey: 'company',
    items: [
      {href: '/about', labelKey: 'about'},
      {href: '/for-doctors', labelKey: 'forDoctors'},
      {href: '/faq', labelKey: 'faq'},
      {href: '/contact', labelKey: 'contact'}
    ]
  },
  {
    titleKey: 'legal',
    items: [
      {href: '/privacy', labelKey: 'privacy'},
      {href: '/terms', labelKey: 'terms'},
      {href: '/medical-disclaimer', labelKey: 'medicalDisclaimer'}
    ]
  }
];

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
