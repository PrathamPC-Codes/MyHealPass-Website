import type {Metadata} from 'next';
import {Anek_Devanagari, Eczar} from 'next/font/google';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {Container} from '@/components/Container';
import {PageHeader} from '@/components/PageHeader';
import en from '@/messages/en.json';

/**
 * Display-face specimen: the two candidates for headlines, side by side, in all
 * three languages. Internal, like the rest of the styleguide.
 *
 * Both faces are loaded here only. Eczar is also loaded in the layout because
 * it is the current choice; Anek Devanagari is fetched on this page alone, so
 * comparing them costs visitors nothing.
 */

const eczar = Eczar({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '600', '700'],
  variable: '--specimen-eczar',
  display: 'swap'
});

const anek = Anek_Devanagari({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '600', '700'],
  variable: '--specimen-anek',
  display: 'swap'
});

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  return pageMetadata({locale, path: 'styleguide/type', title: 'Display type — MyHealPass', noindex: true});
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

// The real hero headline, which exists in all three languages.
const SAMPLES = [
  {lang: 'en', label: 'English', text: en.Home.hero.headingCycle.en},
  {lang: 'hi', label: 'हिन्दी', text: en.Home.hero.headingCycle.hi},
  {lang: 'mr', label: 'मराठी', text: en.Home.hero.headingCycle.mr}
];

const CANDIDATES = [
  {
    id: 'eczar',
    name: 'Eczar',
    varName: 'var(--specimen-eczar)',
    note: 'Serif, drawn Devanagari-first by Rob Keller. Slightly flared stems, five weights. Warm and editorial — it reads like a considered letter rather than an interface.'
  },
  {
    id: 'anek',
    name: 'Anek Devanagari',
    varName: 'var(--specimen-anek)',
    note: 'Variable sans from Ek Type, the same foundry that drew Mukta. Pairs with the body text by construction. Calmer and more modern; less voice of its own.'
  }
];

export default async function TypeSpecimenPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <div className={`${eczar.variable} ${anek.variable}`}>
      <PageHeader
        title="Display type"
        intro="Two free faces that cover Latin and Devanagari, for headlines. Mukta stays for body text either way. Pick one; it changes in brand/tokens.json and the layout import."
      />

      <Container className="pb-24">
        <div className="grid gap-10 lg:grid-cols-2">
          {CANDIDATES.map((face) => (
            <section
              key={face.id}
              className="rounded-lg border border-border bg-surface p-6"
            >
              <header className="border-b border-border pb-4">
                <h2 className="text-xl font-bold">{face.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{face.note}</p>
              </header>

              <div className="mt-6 space-y-7">
                {SAMPLES.map((sample) => (
                  <div key={sample.lang}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                      {sample.label}
                    </p>
                    <p
                      lang={sample.lang}
                      style={{fontFamily: face.varName, fontWeight: 600}}
                      className="mt-2 text-3xl leading-tight tracking-tight text-balance sm:text-4xl"
                    >
                      {sample.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 border-t border-border pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Weights
                </p>
                <div className="mt-3 space-y-1">
                  {[400, 600, 700].map((weight) => (
                    <p
                      key={weight}
                      style={{fontFamily: face.varName, fontWeight: weight}}
                      className="text-lg"
                    >
                      {weight} — Understand your report. अपनी रिपोर्ट समझें.
                    </p>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>

        <p className="mt-10 max-w-prose text-sm leading-relaxed text-fg-muted">
          Marathi note: both faces cover the Devanagari range, but Marathi prefers
          some letterforms that Hindi does not, and the eyelash ra (ऱ्) is where
          those differences show first. A Marathi reader should check the samples
          above before the choice is locked. Tiro Devanagari Marathi is drawn
          specifically for Marathi and is held in reserve, but it ships only one
          weight, which is too few for a headline face.
        </p>
      </Container>
    </div>
  );
}
