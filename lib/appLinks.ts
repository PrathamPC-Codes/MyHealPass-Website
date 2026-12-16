import type {Locale} from '@/i18n/routing';

/**
 * Every link from this website into the web app is built here, and nowhere
 * else. The targets and their query parameter are fixed by the shared
 * contract in docs/PROJECT_BRIEF.md section 7; the app repository holds the
 * same table. Do not add a target or change a path without changing both.
 */
export type AppTarget = 'signup' | 'login' | 'report' | 'book';

const PATHS: Record<AppTarget, string> = {
  signup: '/signup',
  login: '/login',
  report: '/reports/new',
  book: '/doctors'
};

/**
 * The app's origin, or '' while the app is not deployed.
 *
 * This is read at build time, not in the browser: the site is a static export,
 * so whatever is set when `next build` runs is baked into the HTML. Changing
 * the variable therefore needs a rebuild and a redeploy, not just a restart.
 */
function appOrigin(): string {
  const raw = (process.env.NEXT_PUBLIC_APP_URL ?? '').trim();
  if (raw === '') return '';

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(
      `NEXT_PUBLIC_APP_URL is not a valid URL: ${JSON.stringify(raw)}. ` +
        'Use a full address such as https://app.example.com, or leave it empty ' +
        'until the app is deployed.'
    );
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(
      `NEXT_PUBLIC_APP_URL must be http or https, not ${parsed.protocol}`
    );
  }
  if (parsed.search !== '' || parsed.hash !== '') {
    throw new Error(
      'NEXT_PUBLIC_APP_URL must be a plain address with no query string or #fragment: ' +
        `got ${JSON.stringify(raw)}`
    );
  }

  // A trailing slash here would produce //signup once a path is appended.
  return (parsed.origin + parsed.pathname).replace(/\/+$/, '');
}

/** True once NEXT_PUBLIC_APP_URL is set, i.e. the app can actually be reached. */
export function isAppOpen(): boolean {
  return appOrigin() !== '';
}

export type ResolvedAppLink =
  /** A real link into the app. Absolute, so it cannot use the locale-aware Link. */
  | {state: 'open'; href: string; absolute: true}
  /**
   * The app is not deployed yet. The link goes to this locale's Contact page
   * instead, and the caller shows the "early access" label. Never a dead link.
   */
  | {state: 'comingSoon'; href: '/contact'; absolute: false};

/**
 * Resolve one app target for one locale.
 *
 * The visitor's current language travels with them into the app, so they do
 * not land in English and have to find the switcher again.
 */
export function appLink(target: AppTarget, locale: Locale): ResolvedAppLink {
  const origin = appOrigin();
  if (origin === '') {
    return {state: 'comingSoon', href: '/contact', absolute: false};
  }
  return {
    state: 'open',
    href: `${origin}${PATHS[target]}?lang=${encodeURIComponent(locale)}`,
    absolute: true
  };
}
