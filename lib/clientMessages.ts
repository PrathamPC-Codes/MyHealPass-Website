import type {AbstractIntlMessages} from 'next-intl';

/**
 * The only translations the browser needs.
 *
 * `NextIntlClientProvider` with no `messages` ships the whole catalogue into
 * the page — every FAQ answer, every legal paragraph, on every page, in the
 * HTML. Almost none of it is used there: the site is server-rendered, so a
 * string that a server component printed is already in the markup, as text.
 * Only the handful of components that run in the browser need the catalogue
 * itself, and only the namespaces they read from.
 *
 * That is 17.3 KB down to 3.3 KB (5.8 KB to 1.6 KB gzipped) on every page.
 *
 * Adding a client component that calls useTranslations means adding its
 * namespace here. If one is forgotten, next-intl throws where the message is
 * read rather than printing the key, so the page-sweep test catches it on the
 * first run — a loud failure in development, not a quiet one in production.
 */
const CLIENT_NAMESPACES = [
  // The shell, on every page.
  'Nav', // SiteHeader, MobileNav, LanguageSwitcher
  'Theme', // ThemeToggle
  'App', // AppEntry
  // Interactive pieces, each on one page.
  'Home.hero.picker', // HeroScene
  'Home.hero.cities', // HeroScene
  'AiReportSummary.explorer', // ReportExplorer
  'Teleconsultation.helper', // ConsultTime
  'Teleconsultation.regions' // ConsultTime
] as const;

type Messages = Record<string, unknown>;

function read(source: Messages, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    return value && typeof value === 'object'
      ? (value as Messages)[key]
      : undefined;
  }, source);
}

function write(target: Messages, path: string, value: unknown): void {
  const keys = path.split('.');
  let node = target;
  for (const key of keys.slice(0, -1)) {
    node[key] ??= {};
    node = node[key] as Messages;
  }
  node[keys.at(-1)!] = value;
}

/** Narrows a full catalogue to the namespaces the browser reads. */
export function clientMessages(all: AbstractIntlMessages): AbstractIntlMessages {
  const subset: Messages = {};
  for (const path of CLIENT_NAMESPACES) {
    const value = read(all as Messages, path);
    if (value !== undefined) write(subset, path, value);
  }
  return subset as AbstractIntlMessages;
}
