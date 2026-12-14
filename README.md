# MyHealPass — website

The public marketing site for MyHealPass. Built with Next.js and exported as
static HTML, so it can be served for free from Cloudflare Pages.

## Status

Milestones **W0 (setup)**, **W1 (design system)**, **W2 (layout shell)**,
**W3 (home page)** and **W4 (inner pages)** are complete. Every page carries
placeholder text only — real copy arrives in milestone W5.

Pages that exist today, in all three languages:

| Route | What it is |
| --- | --- |
| `/<locale>/` | Home — hero, features, how it works, stats, closing call to action |
| `/<locale>/about/` | About |
| `/<locale>/faq/` | Questions, as `<details>` blocks that work without JavaScript |
| `/<locale>/contact/` | Contact — deliberately carries no address, phone or form yet |
| `/<locale>/privacy/` | A shell, **not** a policy. `noindex` until a real one is written |
| `/<locale>/styleguide/` | Design-system reference for developers. `noindex` |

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
| `npm run check:messages` | Fail if the three translation files disagree |
| `npm run check:contrast` | Fail if any colour pair drops below WCAG AA |
| `npm run check:routes` | Fail if the build is missing a page (needs `out/`, so run it after `npm run build`) |
| `npm run check` | Lint, typecheck and both colour/message checks |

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

1. `public/_redirects` — Cloudflare Pages sends `/` to `/en/` with a 302.
2. `public/index.html` — if that file is served instead, it detects the
   browser's language, falls back to a `<meta http-equiv="refresh">`, and
   offers three plain links for visitors without JavaScript.

Translations live in `messages/en.json`, `messages/hi.json` and
`messages/mr.json`. Adding a language means adding a file there and listing the
locale in `i18n/routing.ts`.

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

Not configured yet. Cloudflare Pages, driven by a GitHub Actions workflow, is
milestone W8. Pushing to `main` will publish the live site once that exists.
