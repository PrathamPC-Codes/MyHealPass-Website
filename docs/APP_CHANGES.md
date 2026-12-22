# App changes requested from the website

This file is the one-way channel from this repository to the MyHealPass app
repository. Nothing here is applied automatically, and this repository never
edits the app repository.

Each entry records a change the website needs from the app, why it is needed,
and whether it has been done.

## How to use

Add an entry under **Open**. Move it to **Done** once the app ships it, with
the date and, if known, the app version.

## Open

### 1. Confirm the web app's URL and its four entry routes

The website builds every app link through `lib/appLinks.ts` (milestone W7) using
the contract in section 7 of the project brief:

| Button | Link |
|---|---|
| Sign up | `{APP_URL}/signup?lang={lang}` |
| Log in | `{APP_URL}/login?lang={lang}` |
| Get your report explained | `{APP_URL}/reports/new?lang={lang}` |
| Book a teleconsultation | `{APP_URL}/doctors?lang={lang}` |

**Needed from the app:** confirmation that these four routes exist and accept a
`lang` parameter of `en`, `hi` or `mr`, and the app's deployed URL for
`NEXT_PUBLIC_APP_URL`.

**Until then:** every app button on the website shows an "Early access opening
soon" state pointing at the Contact page. No dead links are shipped.

Note that `NEXT_PUBLIC_APP_URL` is baked in when the site is built, because the
site is a static export. When the app is deployed, the website needs a rebuild
and redeploy — changing a setting alone will not do it.

**Website side: done.** Every one of these links is now built by
`lib/appLinks.ts` and nothing else constructs an app URL. Setting
`NEXT_PUBLIC_APP_URL` and rebuilding is the whole switch-over — no page needs
editing. A CI check (`npm run check:links`) proves it both ways: with the
variable empty it fails if any `?lang=` link escapes, and with it set it fails
if any app link strays from the four paths above or loses its `lang`.

### 2. `brand/tokens.json` has changed — please copy it across

Version 2.0.0 to 3.0.0. Colour values are untouched; the additions are:

- `motion` — durations (150/300/600 ms), two easing curves, reveal distance and
  the thread's stroke width.
- `font.family.display` — the headline face, currently `Eczar`.

Section 7 of the brief asks that this file stay identical in both repositories.

### 3. Example report explanations — please read and approve

`lib/sampleReport.ts` holds the example report shown on the Report summary
page, with six explained terms in English, Hindi and Marathi.

Section 2 of the brief says the demo explanations must be approved by you
before they ship. They are written to define a word, never to interpret a
result, and the patient and laboratory are invented.

### 4. Hindi and Marathi are translated and waiting on your review

All 250 strings are now in Hindi and Marathi, and the example report's six
explanations are in all three languages. The brief requires a native speaker to
check the health wording before launch, so until you do:

- both languages are marked `review` in `lib/translations.ts`;
- every Hindi and Marathi page carries one line at the top saying the
  translation is still being checked;
- and those pages are `noindex`, so an unreviewed medical sentence cannot
  appear in a search result without that line.

`docs/TRANSLATION_REVIEW.md` is the review itself: the twenty health-critical
strings side by side in all three languages, and the eleven wording choices
worth a second opinion. Changing those two languages to `ready` in
`lib/translations.ts` is the entire sign-off: the notice goes, and the pages
join the sitemap and the language links.

**If the app repository uses the same wording** for anything medical — the
"not a diagnosis" and "not a prescription" lines especially — it is worth
copying the approved Hindi and Marathi from `messages/hi.json` and
`messages/mr.json` rather than translating twice and ending up with two
different promises in the same product.

## 5. Do not publish a second copy of these pages

The website now tells search engines, on every page, which address is the
canonical one for that page and that language. That only works while there is
one copy.

When the web app is deployed, it should **link to** the website's privacy,
terms and medical-disclaimer pages rather than serve its own copies at the app
address. Two addresses holding the same text means search engines pick one and
the other disappears, and — more seriously for legal text — it means two copies
that can drift apart. The website is the only home for them, as agreed in
`docs/PROJECT_BRIEF.md`.

The same applies to any marketing page the app might be tempted to add: if it
describes the product rather than operating it, it belongs on the website.

## 6. The page background is no longer pure white

`brand/tokens.json` is shared between the two repositories, and it has gone
from 3.0.0 to 3.1.0. One group was added, `color.paper`, and nothing was
removed or changed — so an app reading 3.0.0 keeps working exactly as it did.

```
color.paper.page    #FCFAF6   the page itself
color.paper.tint    #F6F3EC   the alternating bands
color.paper.strong  #EFEBE1   the step above those
color.paper.line    #D3CBB2   the rule drawn on any of them
```

The website now paints its light-mode page, surfaces and rules from these
instead of from the violet-leaning neutrals. The reason is in
`docs/PROJECT_BRIEF.md`: a warm off-white, not stark white.

**What the app should do.** If the app wants to look like the same product,
point its light-mode background, surface and border at `color.paper` rather
than `color.neutral.0`, `.50`, `.100` and `.200`. Dark mode is unchanged in
both.

**What the app must not do.** `color.neutral.0` is still pure white and must
stay that way: it is the text on violet buttons and mint chips, where warm
white reads as a mistake. The paper colours are for backgrounds and rules
only, never for text on a coloured surface.

One thing worth knowing before copying the values: a violet rule on warm paper
all but disappears, which is why `paper.line` is both warmer and darker than
the `neutral.200` it replaces. Changing the background without also changing
the rule leaves the dividers at about 1.3:1, which is on the edge of not being
visible at all.

## Done

_None yet._
