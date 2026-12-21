# MyHealPass — website

The public marketing site for MyHealPass. Built with Next.js and exported as
static HTML, so it can be served for free from GitHub Pages.

## Status

Milestones **W0**–**W13** are complete: setup, design system, layout shell, home
layout, inner pages, creative direction, real English content, app links, the
signature interactions, the motion polish, the Hindi and Marathi translations,
the search-engine metadata, the performance and accessibility work, and the
deploy to GitHub Pages. The site is live at
**https://prathampc-codes.github.io/MyHealPass-Website/**, carrying `noindex`
until the remaining placeholders are filled and the legal drafts are reviewed.

English copy is real and comes only from `docs/PRODUCT_FACTS.md`. Hindi and
Marathi are now translated in full — all 250 strings, plus the example report's
explanations — and are **waiting on the native-speaker review of the health
wording** that the brief requires before launch. Until that happens they are
marked `review` in `lib/translations.ts`, which puts a line at the top of every
Hindi and Marathi page and keeps those pages out of search engines.
`docs/TRANSLATION_REVIEW.md` is the review sheet, and signing off is a two-line
edit to that file.

Pages that exist today, in all three languages:

| Route | What it is |
| --- | --- |
| `/<locale>/` | Home — promise, what you can do, how to start, the limits, early access |
| `/<locale>/how-it-works/` | The patient journey; Phase 1 stages solid, later ones dashed |
| `/<locale>/ai-report-summary/` | Report summaries and questions, and what they will not do |
| `/<locale>/teleconsultation/` | Booking, what to prepare, "a written opinion, not a prescription" |
| `/<locale>/roadmap/` | Phases 1, 2 and 3, marked Now or Coming |
| `/<locale>/for-doctors/` | Partnership invitation for specialists and NABH-accredited hospitals |
| `/<locale>/about/` | The problem, who it is for, who is behind it |
| `/<locale>/faq/` | Questions, as `<details>` blocks that work without JavaScript |
| `/<locale>/contact/` | Contact — no form and no phone number, by design |
| `/<locale>/privacy/` | Draft. `noindex` |
| `/<locale>/terms/` | Draft. `noindex` |
| `/<locale>/medical-disclaimer/` | Draft. `noindex` |
| `/<locale>/styleguide/` | Design-system and motion reference. `noindex` |
| `/<locale>/styleguide/type/` | Display-font specimen, for choosing the headline face. `noindex` |

### Waiting on a decision

- **Two `[FILL IN]` placeholders are live on the site** — the company name on
  About and the contact email on Contact and For doctors. They appear exactly
  as written in `docs/PRODUCT_FACTS.md`, on purpose: the content rules say show
  a visible placeholder rather than invent one.
- **The headline face is not final.** Eczar is in use; Anek Devanagari is the
  alternative. Compare them at `/en/styleguide/type/` and change
  `brand/tokens.json` → `font.family.display` plus the import in
  `app/[locale]/layout.tsx`.

## Requirements

- Node.js 22 (see `.nvmrc`)
- npm 10 or newer

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the development server on <http://localhost:3000> |
| `npm run build` | Build the static site into `out/` |
| `npm start` | Serve the built `out/` folder locally (downloads `serve` on first run) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm run check:messages` | Fail if the three catalogues disagree, or a string is still in English |
| `npm run check:contrast` | Fail if any colour pair drops below WCAG AA |
| `npm run check:classes` | Fail if a colour utility names a token that does not exist |
| `npm run check:motion` | Fail on a duration or easing that is not one of the tokens |
| `npm run check:routes` | Fail if the build is missing a page (needs `out/`) |
| `npm run check:bundle` | Fail if a route's JavaScript goes over budget (needs `out/`) |
| `npm run check:links` | Fail on a dead link, or an app link that breaks the contract (needs `out/`) |
| `npm run check:seo` | Fail on a wrong canonical, a broken language link or a sitemap that disagrees with the pages (needs `out/`) |
| `npm run check:a11y` | Fail on a missing landmark, a second `h1`, a skipped heading level, an unnamed control or a duplicate id (needs `out/`) |
| `npm run check:deploy` | Fail when the folder the site is served from and the address it publishes disagree (run before building) |
| `npm run check:built` | All four of the above, after a build |
| `npm run check` | Lint, typecheck, messages, contrast, colour classes and motion |

Note: `npm run dev` serves `/en/`, `/hi/` and `/mr/`, but the bare `/` returns
404 there. The dev server does not serve `public/index.html` at the root the way
a static host does. The built site handles `/` correctly.

## How the site is built

Every page is pre-rendered to a plain HTML file at build time
(`output: 'export'`). There is no server at runtime, no API routes, no
Next.js image optimisation and no middleware.

## Languages

The site ships in English, Hindi and Marathi. The locale is always part of the
URL:

- `/en/` — English
- `/hi/` — हिन्दी
- `/mr/` — मराठी

Because a static export cannot run middleware, the bare `/` is handled by two
belt-and-braces fallbacks that both lead to the same place:

1. `public/index.html` — it detects the browser's language, falls back to a
   `<meta http-equiv="refresh">`, and offers three plain links for visitors
   without JavaScript. Its links are **relative**, so the same file works
   whether the site is served from the root of a domain or from a sub-folder.
2. `public/_redirects` — a 302 from `/` to `/en/`. GitHub Pages ignores this
   file; it is kept so that moving the site to Cloudflare Pages later needs no
   new work.

Translations live in `messages/en.json`, `messages/hi.json` and
`messages/mr.json`. Adding a language means adding a file there and listing the
locale in `i18n/routing.ts`.

## Hindi and Marathi

Three things make the difference between a translated site and one that merely
contains translated strings.

**Nothing may quietly fall back to English.** `npm run check:messages` fails if
a Hindi or Marathi string is byte-identical to its English original, except for
four keys that are shared on purpose and listed with their reason in the script.
A new English key added later and never carried across now breaks the build
instead of appearing as English on a Hindi page.

**Devanagari is never split into characters.** The cycling headline runs
SplitText with `type: 'words'`, because splitting per character tears conjuncts
apart and detaches vowel signs — `समझें` becomes four pieces that are not
letters. The W10 test watches a full cycle of the headline and asserts that no
fragment begins with a combining mark, that no fragment is a single Devanagari
character, and that the fragments always rejoin into exactly the headline.

**Logic never lives in a message catalogue.** The roadmap used to decide which
phase was live by comparing a `status` string from the catalogue against the
literal `"now"` — so a translator doing exactly the right thing, putting it into
Hindi, would have turned every "Now" badge into "Coming" with nothing failing.
Which phase is live is now a fact in the page.

Devanagari also sets taller: `:lang(hi)` and `:lang(mr)` get extra leading in
`app/globals.css` so matras and conjuncts do not collide. The test checks six
pages in both languages at 390, 768, 1024 and 1280 px for overflow and clipping,
and checks that the header still fits on one line in all three languages.

## Layout

```
app/[locale]/      Pages, one build per locale
components/        Header, footer, buttons and the rest of the shell
lib/               Navigation config and small shared values
brand/tokens.json  Single source of truth for colour, type and spacing
i18n/              Locale list, message loading, locale-aware Link
messages/          Translations, one file per language
scripts/           Checks that run in CI
public/            Files copied verbatim into the build
docs/              Notes, including changes requested from the app repo
```

The header and footer read their links from `lib/nav.ts`. Because
`trailingSlash` is on, `usePathname()` returns `/about/` while the hrefs are
written `/about`, so both navigations compare them through `isCurrentPath()`
in that same file rather than matching the strings raw.

Dark mode follows the operating system until the reader presses the toggle,
after which their choice is kept in `localStorage` and applied by a small
inline script before the first paint, so there is no white flash.

## The three interactions

Each one had to work with a tap, a keyboard and reduced motion before it
counted as done.

**The journey** (`/how-it-works/`). A marker travels down the thread as you
scroll and the stage you have reached comes forward. It does not pin the page
or touch the scroll position — the marker follows the reader, never the other
way round. Below the small breakpoint, and under reduced motion, it is the
plain numbered list the server rendered, with every stage at full contrast.

**The report explorer** (`/ai-report-summary/`). An invented report with some
of its words explained. Each explainable word is a real button, so a tap, a
mouse, hover and the Tab key all reach it; the panel is a live region, so a
screen reader hears the explanation change. Its language switch is independent
of the page's language — an English reader can press हिन्दी to see what a
relative would be shown. No AI runs on the website: the text is written,
reviewed and shipped with the page. Content lives in `lib/sampleReport.ts`.

**The consultation clock** (`/teleconsultation/`). Example slots on an Indian
clock, converted to the visitor's own. The conversion is a real calculation
done by the browser from IANA time zones, so half-hour offsets, daylight
saving and date rollovers are all correct; the Indian instant is found by
probing `Intl` rather than by assuming +05:30. The visitor's country is
pre-selected from their browser's own time zone — no location prompt, nothing
sent anywhere.

## Links into the web app

Every link from this site into the web app is built by `lib/appLinks.ts`, and
nothing else is allowed to construct one. It reads `NEXT_PUBLIC_APP_URL`.

While that variable is **empty** — which it is today, because the app is not
deployed — each app button becomes "Early access opening soon" and links to the
Contact page in the visitor's own language. There is never a dead link and
never a button that goes nowhere.

When the app exists, set the variable, rebuild, and every button turns into a
real link carrying the visitor's language: `{APP_URL}/signup?lang=hi` and so on,
per section 7 of the brief. No page needs editing. Log in and Create a free
account also appear in the header at that point; they are hidden while there is
no account to make.

The variable is read at **build** time, not in the browser — this is a static
export, so a change needs a rebuild and a redeploy. A malformed value fails the
build with a message saying why, rather than shipping a broken link.

Copy `.env.example` to `.env.local` to set it locally. `.env*` is gitignored.

## Motion and 3D

`gsap` (with ScrollTrigger, SplitText and DrawSVG) and `three` with
`@react-three/fiber` do the moving parts. Both are free for commercial use —
GSAP's plugins stopped being paid add-ons in 2025, and three and R3F are MIT.

Durations and easings live in `brand/tokens.json` under `motion`, mirrored into
`--duration-*` and `--ease-*` for CSS and into `DURATION`, `EASE` and
`GSAP_EASE` in `lib/motion.ts` for everything else. Nothing may invent its own,
and `npm run check:motion` fails the build if anything tries: three durations
(150 / 300 / 600 ms) and three curves (`out`, `inOut`, `linear`, the last only
for animation the scroll drives).

Five rules the code holds to, each for a concrete reason:

- **GSAP is imported inside effects, never at module scope.** It is 45 KB
  gzipped with its plugins; importing it normally puts that in the first
  payload, ahead of the text. Loading it afterwards keeps the home page at
  ~199 KB instead of ~242 KB.
- **The 3D hero never renders on the server and only loads on capable devices**
  — WebGL present, no data saver, no reduced-motion preference, enough memory.
  Everyone else gets `GlobeStatic`, the same composition in plain SVG, which is
  in the HTML from the start. Rendering pauses off-screen and on a hidden tab.
- **Devanagari is only ever split by word.** Splitting Hindi or Marathi per
  character breaks conjuncts and detaches vowel signs.
- **A section reveal never hides anything the visitor can see.** `RevealRoot`
  measures every candidate when GSAP has finished loading and leaves alone
  anything whose top edge is already inside the window. A reader who arrives
  mid-page, or who scrolls faster than the chunk downloads, never watches text
  fade in — only blocks that were below the fold move. Sections opt in with a
  plain attribute, `data-reveal` or `data-reveal-group`, so a page pays no extra
  JavaScript for them.
- **The page cross-fade never runs on the first load.** An element at opacity 0
  is not a candidate for the Largest Contentful Paint, so fading a page in on
  arrival postpones LCP by the length of the fade. Only a page the visitor
  navigated to fades, and it is done with the browser's own animation API, so
  it costs nothing to download.

With reduced motion every one of these switches off: no reveals are wired up at
all, pages swap instantly, and because the HTML is rendered fully visible, the
reader loses nothing.

The cycling headline is `aria-hidden` with a fixed `sr-only` copy beside it, so
a screen reader is never fed a headline that changes every few seconds.

## Being found

Every page's title, description, canonical URL, language links and social tags
are built in one place, `lib/seo.ts`, and each page passes only its locale,
route, title and description. Fourteen pages writing their own would be
fourteen chances to point a canonical at the wrong page, and a wrong canonical
is invisible: nothing looks broken, the page simply stops being found.

**One address, read once.** `lib/site.ts` is the only file that reads
`NEXT_PUBLIC_WEBSITE_URL`. While it is empty the absolute tags — canonical,
`hreflang`, sitemap entries, `og:image` — are left out rather than guessed, and
`npm run check:seo` says so instead of failing. Set the variable and they all
appear. A canonical pointing at an address that does not exist is worse than
none: it tells a search engine the real page is elsewhere, and elsewhere is
nothing.

**A language is indexed when it has been checked.** `lib/translations.ts` holds
each language's status. `review` puts the notice at the top of the page *and*
sets `noindex`, so unreviewed health wording cannot appear in a search result
without the notice that sits above it. Today that is Hindi and Marathi.
`hreflang` is a set of mutual claims between pages that may be indexed, so
while only English qualifies the annotations are omitted entirely rather than
emitted as a cluster of one.

**`robots.txt` blocks nothing, deliberately.** `Disallow` stops a crawler
fetching a page, which means it never reads the `noindex` on it — the page can
still be listed, with no description, on the strength of links alone. The
`noindex` is the stronger instruction and blocking the page switches it off.

**Structured data claims only what is true.** `Organization` and `FAQPage`,
built from the same message keys the pages render. Not `MedicalBusiness`,
`MedicalOrganization` or `Physician`: each would earn a richer result and each
states that we provide medical care, which the medical disclaimer denies in
three languages. `check:seo` fails the build if one ever appears.

**The social cards are rendered once, not at build time.** `public/og/en.png`,
`hi.png` and `mr.png` are 1200x630 typographic cards — wordmark, that
language's headline in Eczar, the thread. `node scripts/make-og.mjs` regenerates
them from the fonts the build itself downloaded; it needs a browser, so it is
not part of `npm run build` and CI never runs it.

`npm run check:seo` reads the exported `out/` folder, not the source, because
every bug it looks for happens between the two: a canonical that points
somewhere else, a language link with no page behind it, a sitemap listing a
page that tells crawlers to ignore it, FAQ structured data that answers a
question differently from the page.

## Performance budgets

`brand/budgets.json` holds them and `npm run check:bundle` enforces them.

The brief's budget is 150 KB of JavaScript before the 3D loads. The home page
is at 162 KB and the other pages at 156–160 KB, so the budget is not met yet.
About 138 KB of that is Next.js App Router, React 19 and next-intl themselves —
react-dom alone is 70 KB gzipped. The check fails at 210 KB and prints the
distance to 150 KB on every run, so the gap stays visible rather than quietly
accepted. The one remaining lever is next-intl, which costs 17 KB in the
browser; removing it means passing translated strings into the eight client
components as props instead.

The lazily loaded 3D chunk is about 237 KB gzipped, inside its 250 KB budget.
The `<script noModule>` polyfill chunk, 39 KB, is reported separately and not
counted: no browser that runs this site ever requests it.

Measured in Chromium on the Lighthouse mobile profile (1.6 Mbps, 150 ms round
trip, CPU slowed four times), serving the built site compressed the way
GitHub Pages serves it (gzip, same as the host):

| page | LCP | CLS | total bytes | Lighthouse performance |
| --- | --- | --- | --- | --- |
| `/en/` | 0.53 s | 0.020 | 700 KB | 93 |
| `/en/faq/` | 0.47 s | 0.002 | 363 KB | 99 |
| `/hi/` | 0.64 s | 0.007 | 845 KB | 89 |
| `/mr/` | 0.61 s | 0.008 | 845 KB | 91 |

Largest Contentful Paint is well inside the 2.5 s budget and layout shift
inside 0.05. The scores are computed from Lighthouse's own published scoring
curves rather than by running Lighthouse, which is not installed here.

Two fixes did most of that work. The fonts were being preloaded, and a
`<link rel="preload">` ignores the `unicode-range` that otherwise stops a
browser fetching Devanagari for an English page: every visitor was downloading
499 KB of fonts in every language. Turning the preload off restores that
gating — 217 KB on an English page, 359 KB on a Hindi one. Second, the client
bundle was carrying the whole message catalogue for all three languages;
`lib/clientMessages.ts` now ships only the eight namespaces client components
actually read, which took the home page's HTML from 76 KB to 58 KB.

## Accessibility

`npm run check:a11y` reads the exported `out/` folder and checks what static
markup can prove: one `<main>`, one `<h1>`, no skipped heading level, a header
and footer landmark, the right `lang` on `<html>`, an accessible name on every
link, button, image and form control, unique ids, `aria-labelledby` and
`aria-describedby` that resolve, and a skip link first in the tab order.

What markup cannot prove was checked in a real browser instead, outside CI:
every one of the 33 tab stops on the home page shows a focus ring; the mobile
menu reports `aria-expanded`, closes on Escape, returns focus to its button and
can be tabbed out of; the 3D canvas and the cycling copy of the headline are
out of the accessibility tree, with a stable screen-reader copy of the headline
behind them; reduced motion stops the headline cycling and leaves nothing
faded; and every one of 487 text blocks across ten pages meets WCAG AA contrast
in both light and dark themes.

Next.js writes the not-found page itself. It is a bare `<html>` with no `lang`,
English-only text and no way back to the site. Changing it needs a root layout
this site does not have, so `check:a11y` lists it as not checked rather than
passing it, and it is still owed.

## Design tokens

`brand/tokens.json` is the only place brand values are defined. They are
mirrored into CSS custom properties and Tailwind theme variables in
`app/globals.css`; nothing else should hard-code a colour or a font.

Components use **semantic roles** (`bg-primary`, `text-fg-muted`,
`border-border`) rather than raw palette steps, so light and dark are one
decision made in one place and a component written once works in both.

`npm run check:contrast` verifies every text pair against WCAG AA and every
control edge against 1.4.11, and fails the build if a change breaks one.

`/<locale>/styleguide/` renders the whole system — colour ramps, type scale,
buttons, cards — on one page, so a token change can be eyeballed in one place.
It is `noindex` and is for developers, not visitors.

## Placeholder content

Until W5 brings real copy, the site states plainly that it is unfinished rather
than inventing content:

- `components/PlaceholderNotice.tsx` shows a bar on every page saying so.
- Every statistic is an em dash, not a made-up number.
- The contact page lists no address, phone number or form.
- The privacy page says it is not yet a privacy policy and is `noindex`.

## Licensing

This repository has **no licence file**. That is deliberate, not an omission:
without one, default copyright applies and nobody may reuse the site. Add a
licence only if you decide the code should be reusable.

## Deployment

Live at **https://prathampc-codes.github.io/MyHealPass-Website/**, published by
`.github/workflows/deploy-website.yml` on every push to `main`. The workflow runs every check first and publishes only if they all
pass, so a broken build can never reach the live site — the last good version
keeps serving. There are no secrets: GitHub Pages is published with a token the
workflow holds for the length of the run.

Repository variables decide where the site thinks it lives and whether search
engines may index it:

| variable | what it does |
| --- | --- |
| `BASE_PATH` | The folder the host serves the site from, `/MyHealPass-Website` for a project site and empty for a custom domain |
| `NEXT_PUBLIC_WEBSITE_URL` | The site's own address, including that folder |
| `NEXT_PUBLIC_APP_URL` | The web app's address. **Do not create this variable yet** — GitHub rejects an empty value, and an absent variable means the same thing. While it is absent, every app button stays in its "Early access opening soon" state |
| `NEXT_PUBLIC_SITE_INDEXABLE` | `true` lets search engines in; anything else puts `noindex` on every page while the site stays live and shareable |

All of them are read while the site is **built**, so changing one in Settings
does nothing until the workflow runs again. `npm run check:deploy` runs before the
build and fails if `BASE_PATH` and the folder at the end of
`NEXT_PUBLIC_WEBSITE_URL` disagree — a mismatch that otherwise produces a site
that looks right and sends every search engine to pages that do not exist.

**`docs/LAUNCH.md` has the step-by-step setup, what a good run looks like, what
each failure means, the checklist to finish before letting Google in, and how
to move to a custom domain.**

## Source of truth

`docs/PROJECT_BRIEF.md` and `docs/PRODUCT_FACTS.md`. Every factual statement on
the site comes from one of them; if a fact is in neither, the page shows a
visible placeholder rather than a guess.
