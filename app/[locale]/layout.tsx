import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {Eczar, Mukta} from 'next/font/google';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getMessages, getTranslations, setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {SiteHeader} from '@/components/SiteHeader';
import {TranslationNotice} from '@/components/TranslationNotice';
import {SiteFooter} from '@/components/SiteFooter';
import {PageTransition} from '@/components/PageTransition';
import {RevealRoot} from '@/components/Reveal';
import {THEME_STORAGE_KEY} from '@/lib/theme';
import {hasSiteUrl, SITE_URL} from '@/lib/site';
import {clientMessages} from '@/lib/clientMessages';
import '../globals.css';

/*
 * One family covers Latin and Devanagari, so Hindi and Marathi share the Latin
 * metrics. Each subset carries its own unicode-range, so the browser fetches a
 * file only when the page actually contains characters it covers.
 *
 * `preload: false` is the whole of the W12 font fix, and it is worth saying why
 * the default was wrong here. next/font preloads every subset it is given, and
 * a <link rel="preload"> is fetched whether or not one glyph from it is ever
 * drawn — preload deliberately overrides the unicode-range gating, because it
 * runs before the browser knows what is on the page. On a site with two scripts
 * that meant 499 KB of fonts for every visitor, 406 KB of it Devanagari landing
 * on English pages at high priority, competing with the text the reader was
 * waiting for. The patients this site is for are on mid-range Android phones on
 * mobile data, where that is somebody's money.
 *
 * Without the preload, unicode-range does its job: an English page fetches the
 * Latin files and never asks for Devanagari at all. The cost is that fonts are
 * discovered after the stylesheet rather than alongside it, which `display:
 * swap` already covers — the text is readable in the fallback face throughout,
 * and the fallback is metric-adjusted, so the swap does not move the page.
 */
const mukta = Mukta({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-mukta',
  display: 'swap',
  preload: false
});

/*
 * The headline face. Settled: Eczar, not Anek Devanagari.
 *
 * Eczar was drawn Devanagari-first and carries a warm, slightly flared serif
 * for Latin, so an English headline and a Hindi or Marathi one feel like the
 * same voice rather than two fonts taking turns. On a site whose whole promise
 * is reading your own report in your own language, headlines that treat
 * Devanagari as the first thought rather than a port are the argument made in
 * the type itself.
 *
 * Anek is the better-behaved font and the wrong one here. It comes from Ek
 * Type, who also drew Mukta below — so it agrees with the body text instead of
 * answering it, and a page whose headings and paragraphs share a skeleton has
 * no hierarchy left to give a frightened reader. The serif is what makes a
 * heading read as a heading before anyone has parsed a word of it.
 *
 * The one open question is Marathi, which prefers letterforms Hindi does not;
 * the eyelash ra (ऱ) is where that shows first. That belongs to the native
 * speaker reviewing the health wording, not to this decision. If they object,
 * Tiro Devanagari Marathi is the fallback, and it ships one weight — so the
 * headings would lose the 600/700 distinction.
 *
 * The comparison is kept at /styleguide/type/ as the record of why. Changing
 * the face means this import and brand/tokens.json -> font.family.display.
 */
const eczar = Eczar({
  subsets: ['latin', 'devanagari'],
  weight: ['600', '700'],
  variable: '--font-display-face',
  display: 'swap',
  preload: false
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
  const messages = await getMessages();

  return (
    <html lang={locale} dir="ltr" className={`${mukta.variable} ${eczar.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{__html: noFlashTheme}} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider messages={clientMessages(messages)}>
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
