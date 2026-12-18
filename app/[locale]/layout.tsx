import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {Eczar, Mukta} from 'next/font/google';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {SiteHeader} from '@/components/SiteHeader';
import {TranslationNotice} from '@/components/TranslationNotice';
import {SiteFooter} from '@/components/SiteFooter';
import {PageTransition} from '@/components/PageTransition';
import {RevealRoot} from '@/components/Reveal';
import {THEME_STORAGE_KEY} from '@/lib/theme';
import {hasSiteUrl, SITE_URL} from '@/lib/site';
import '../globals.css';

// One family covers Latin and Devanagari, so Hindi and Marathi share the Latin
// metrics. The devanagari subset carries its own unicode-range, so English
// visitors never download it.
const mukta = Mukta({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-mukta',
  display: 'swap'
});

// The headline face. Eczar was drawn Devanagari-first and carries a warm,
// slightly flared serif for Latin, so an English headline and a Hindi or
// Marathi one feel like the same voice rather than two fonts taking turns.
// Compare it against Anek Devanagari at /styleguide/type/; changing the face
// means changing this import and brand/tokens.json -> font.family.display.
const eczar = Eczar({
  subsets: ['latin', 'devanagari'],
  weight: ['600', '700'],
  variable: '--font-display-face',
  display: 'swap'
});

/*
 * Only the fallback title lives here. Every page builds its own canonical,
 * language links and social tags through pageMetadata() in lib/seo.ts.
 *
 * metadataBase is what Next.js resolves a relative metadata URL against. All
 * of ours are already absolute, so it changes nothing today; it is set because
 * the moment one is not, the alternative to a base is a silently relative
 * og:image, which no messaging app can fetch.
 */
export const metadata: Metadata = {
  title: 'MyHealPass',
  ...(hasSiteUrl ? {metadataBase: new URL(SITE_URL)} : {})
};

// Tells the static export which locales to build. Without this, only the
// default locale is emitted.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

/**
 * Applies the stored theme before the first paint. Without it a reader who
 * chose dark sees a white flash on every page load, because the HTML is static
 * and cannot know their choice.
 */
const noFlashTheme = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}}catch(e){}})();`;

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Opts this subtree into static rendering for the given locale.
  setRequestLocale(locale);

  const t = await getTranslations('Nav');

  return (
    <html lang={locale} dir="ltr" className={`${mukta.variable} ${eczar.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{__html: noFlashTheme}} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-on-primary"
          >
            {t('skipToContent')}
          </a>
          <TranslationNotice />
          <SiteHeader />
          <main id="main" className="flex-1">
            <PageTransition>{children}</PageTransition>
          </main>
          <SiteFooter />
          <RevealRoot />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
