import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import tokens from '@/brand/tokens.json';
import {Thread} from '@/components/Thread';
import {GSAP_EASE} from '@/lib/motion';
import {pageMetadata} from '@/lib/seo';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  return pageMetadata({locale, path: 'styleguide', title: 'Design system — MyHealPass', noindex: true});
}

type Ramp = Record<string, string>;

const brand = tokens.color.brand as unknown as Ramp;
const accent = tokens.color.accent as unknown as Ramp;
const neutral = tokens.color.neutral as unknown as Ramp;
const semantic = tokens.color.semantic as unknown as Ramp;

const shades = (ramp: Ramp) =>
  Object.entries(ramp).filter(([key]) => !key.startsWith('$'));

function Section({
  title,
  description,
  children
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border pt-10">
      <h2 className="text-display-sm font-semibold tracking-tight">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-prose text-fg-muted">{description}</p>
      ) : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Ramp({name, ramp}: {name: string; ramp: Ramp}) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wider text-fg-muted">
        {name}
      </h3>
      <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-px overflow-hidden rounded-lg border border-border bg-border">
        {shades(ramp).map(([shade, hex]) => (
          <div key={shade} className="bg-bg">
            <div className="h-14" style={{backgroundColor: hex}} />
            <div className="px-2 py-1.5">
              <div className="text-xs font-semibold">{shade}</div>
              <div className="font-mono text-[0.6875rem] text-fg-muted">
                {hex.toUpperCase()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Role({name, token}: {name: string; token: string}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-surface p-3">
      <span
        className="h-9 w-9 shrink-0 rounded-sm border border-border"
        style={{backgroundColor: `var(${token})`}}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium">{name}</span>
        <span className="block truncate font-mono text-xs text-fg-muted">
          {token}
        </span>
      </span>
    </div>
  );
}

const scriptSamples = [
  {
    script: 'Latin',
    lang: 'en',
    heading: 'Your health records, in one place',
    body: 'Mukta carries Latin and Devanagari in one family, so the two scripts share a baseline and an x-height instead of fighting each other.'
  },
  {
    script: 'Devanagari — Hindi',
    lang: 'hi',
    heading: 'आपके स्वास्थ्य रिकॉर्ड, एक ही जगह',
    body: 'देवनागरी में शिरोरेखा, मात्राएँ और संयुक्ताक्षर ऊपर-नीचे दोनों ओर जगह माँगते हैं, इसलिए पंक्ति-अंतर थोड़ा बढ़ाया गया है।'
  },
  {
    script: 'Devanagari — Marathi',
    lang: 'mr',
    heading: 'तुमच्या आरोग्याच्या नोंदी, एकाच ठिकाणी',
    body: 'मराठीत ळ, ऱ्य आणि जोडाक्षरे वापरली जातात; तीच अक्षरे नीट दिसावीत म्हणून हाच फॉन्ट दोन्ही भाषांसाठी निवडला आहे.'
  }
];

const typeScale = [
  {name: 'display-xl', cls: 'text-display-xl', note: 'Hero, desktop only'},
  {name: 'display-lg', cls: 'text-display-lg', note: 'Hero, tablet'},
  {name: 'display-md', cls: 'text-display-md', note: 'Section heading'},
  {name: 'display-sm', cls: 'text-display-sm', note: 'Sub-heading'},
  {name: 'xl', cls: 'text-xl', note: 'Lead paragraph'},
  {name: 'base', cls: 'text-base', note: 'Body'},
  {name: 'sm', cls: 'text-sm', note: 'Secondary, captions'}
];

export default async function StyleguidePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <div className="mx-auto max-w-page px-5 py-16 sm:px-8">
      <header className="pb-10">
        <p className="font-mono text-sm text-fg-muted">
          Milestone W1 · brand/tokens.json v{tokens.version}
        </p>
        <h1 className="mt-2 text-display-lg font-bold tracking-tight">
          MyHealPass design system
        </h1>
        <p className="mt-4 max-w-prose text-xl text-fg-muted">
          An internal reference, not a public page. Everything below is driven by{' '}
          <code className="rounded-sm bg-surface-strong px-1.5 py-0.5 font-mono text-base">
            brand/tokens.json
          </code>
          . This page follows your operating system&rsquo;s light or dark setting.
        </p>
      </header>

      <div className="space-y-14">
        <Section
          title="Semantic roles"
          description="Components reference these, never the raw palette. Light and dark are one decision made in one place, so a component written once works in both."
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Role name="Page background" token="--role-bg" />
            <Role name="Surface" token="--role-surface" />
            <Role name="Surface, strong" token="--role-surface-strong" />
            <Role name="Border" token="--role-border" />
            <Role name="Text" token="--role-fg" />
            <Role name="Text, muted" token="--role-fg-muted" />
            <Role name="Primary" token="--role-primary" />
            <Role name="Primary, subtle" token="--role-primary-subtle" />
            <Role name="Accent" token="--role-accent" />
            <Role name="Accent, subtle" token="--role-accent-subtle" />
            <Role name="Focus ring" token="--role-ring" />
          </div>
        </Section>

        <Section
          title="Palette"
          description="Teal-green for care and clinical trust; warm amber for action. The neutrals lean green rather than blue so they sit quietly beside the brand colour."
        >
          <div className="space-y-8">
            <Ramp name="Brand" ramp={brand} />
            <Ramp name="Accent" ramp={accent} />
            <Ramp name="Neutral" ramp={neutral} />
          </div>
        </Section>

        <Section
          title="Status colours"
          description="Each is checked against the page background by scripts/check-contrast.mjs, which runs in CI."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shades(semantic).map(([name, hex]) => (
              <div
                key={name}
                className="rounded-md border border-border bg-surface p-4"
              >
                <span
                  className="block h-8 w-8 rounded-sm"
                  style={{backgroundColor: hex}}
                />
                <div className="mt-3 text-sm font-medium capitalize">{name}</div>
                <div className="font-mono text-xs text-fg-muted">
                  {hex.toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Typeface across three scripts"
          description="Mukta, by Ek Type, drawn for Latin and Devanagari together. One family keeps the download small, which matters on Indian mobile networks, and the Devanagari files carry their own unicode-range so English visitors never fetch them."
        >
          <div className="space-y-6">
            {scriptSamples.map((sample) => (
              <article
                key={sample.script}
                lang={sample.lang}
                className="rounded-lg border border-border bg-surface p-6"
              >
                <p
                  lang="en"
                  className="font-mono text-xs uppercase tracking-wider text-fg-muted"
                >
                  {sample.script}
                </p>
                <h3 className="mt-3 text-display-sm font-semibold tracking-tight">
                  {sample.heading}
                </h3>
                <p className="mt-3 max-w-prose text-fg-muted">{sample.body}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section
          title="Type scale"
          description="Four display sizes above Tailwind's defaults. Headings tighten their tracking; Devanagari headings get extra leading so matras clear the line above."
        >
          <div className="divide-y divide-border rounded-lg border border-border">
            {typeScale.map((step) => (
              <div
                key={step.name}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 p-5"
              >
                <span
                  className={`${step.cls} font-semibold tracking-tight`}
                >
                  MyHealPass
                </span>
                <span className="font-mono text-xs text-fg-muted">
                  text-{step.name} · {step.note}
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Weights"
          description="Mukta 400, 500, 600 and 700. Contrast comes from weight and size rather than a second family."
        >
          <div className="space-y-1">
            {[
              ['font-normal', 400],
              ['font-medium', 500],
              ['font-semibold', 600],
              ['font-bold', 700]
            ].map(([cls, weight]) => (
              <div key={cls} className="flex items-baseline gap-4">
                <span className={`${cls} text-display-sm`}>
                  स्वास्थ्य · Health
                </span>
                <span className="font-mono text-xs text-fg-muted">
                  {cls} / {weight}
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Controls"
          description="Illustrations of the roles in use. The real components arrive with the layout shell in W2; nothing here is a finished button."
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="rounded-md bg-primary px-5 py-2.5 font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Primary
            </button>
            <button
              type="button"
              className="rounded-md bg-accent px-5 py-2.5 font-medium text-on-accent transition-colors hover:bg-accent-hover"
            >
              Accent
            </button>
            <button
              type="button"
              className="rounded-md border border-border bg-surface px-5 py-2.5 font-medium transition-colors hover:bg-surface-strong"
            >
              Secondary
            </button>
            <span className="rounded-pill bg-primary-subtle px-3 py-1 text-sm font-medium text-on-primary-subtle">
              Brand chip
            </span>
            <span className="rounded-pill bg-accent-subtle px-3 py-1 text-sm font-medium text-on-accent-subtle">
              Accent chip
            </span>
          </div>
          <p className="mt-4 text-sm text-fg-muted">
            Tab to any control above to see the focus ring. It is a two-pixel
            outline in the brand colour with a two-pixel offset, applied
            globally via <code className="font-mono">:focus-visible</code>.
          </p>
        </Section>

        <Section
          title="Corner radii"
          description="Four steps plus a pill. Larger surfaces take larger radii."
        >
          <div className="flex flex-wrap gap-4">
            {Object.entries(tokens.radius).map(([name, value]) => (
              <div key={name} className="text-center">
                <div
                  className="h-20 w-20 border border-border bg-primary-subtle"
                  style={{borderRadius: value}}
                />
                <div className="mt-2 font-mono text-xs text-fg-muted">
                  {name}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Motion"
          description="Three durations and three curves, from brand/tokens.json. Nothing in the site may invent its own, and npm run check:motion fails the build if anything tries. Hover a swatch to see its duration."
        >
          <div className="flex flex-wrap gap-4">
            {Object.entries(tokens.motion.duration).map(([name, value]) => (
              <div key={name} className="text-center">
                <div
                  className="h-20 w-20 rounded-md border border-border-strong bg-primary-subtle transition-colors hover:bg-primary"
                  style={{
                    transitionDuration: value,
                    transitionTimingFunction: tokens.motion.ease.out
                  }}
                />
                <div className="mt-2 font-mono text-xs text-fg-muted">
                  {name} · {value}
                </div>
              </div>
            ))}
          </div>

          <dl className="mt-8 grid gap-2 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
            {Object.entries(tokens.motion.ease)
              .filter(([name]) => !name.startsWith('$'))
              .map(([name, value]) => (
                <div key={name} className="contents">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="font-mono text-xs text-fg-muted">
                    {value}
                    {name in GSAP_EASE ? (
                      <span>
                        {' · gsap '}
                        {GSAP_EASE[name as keyof typeof GSAP_EASE]}
                      </span>
                    ) : null}
                  </dd>
                </div>
              ))}
          </dl>
        </Section>

        <Section
          title="The thread"
          description="One violet stroke, the same width as the line icons. Solid means a thing that is already true; dashed means a thing still being drawn. Both draw themselves on scroll, and both sit still for anyone who has asked for reduced motion."
        >
          <div className="flex flex-wrap items-start gap-12">
            <div className="text-center">
              <Thread
                viewBox="0 0 2 180"
                preserveAspectRatio="none"
                d="M1 0 C1 60 1 120 1 180"
                variant="solid"
                draw="mount"
                className="h-44 w-[2px]"
              />
              <p className="mt-3 font-mono text-xs text-fg-muted">solid</p>
            </div>
            <div className="text-center">
              <Thread
                viewBox="0 0 2 180"
                preserveAspectRatio="none"
                d="M1 0 C1 60 1 120 1 180"
                variant="dashed"
                draw="mount"
                className="h-44 w-[2px]"
              />
              <p className="mt-3 font-mono text-xs text-fg-muted">dashed</p>
            </div>

            <p className="max-w-prose text-sm leading-relaxed text-fg-muted">
              Reduced motion: the thread is simply already drawn, the hero&rsquo;s
              globe is replaced by its still picture, and the headline stops
              changing language. Nothing is lost, because none of those carried
              information — every one is also said in text. To check it, turn on
              &ldquo;reduce motion&rdquo; in your system settings and reload.
            </p>
          </div>
        </Section>
      </div>
    </div>
  );
}
