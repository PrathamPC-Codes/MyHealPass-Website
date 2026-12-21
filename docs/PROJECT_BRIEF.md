# MyHealPass Website — Project Brief

This repository is **`MyHealPass-Website`**: the public Next.js website for MyHealPass.
The product itself (Flutter web app + backend) lives in a separate repository, **`MyHealPass-App`**, which is being built separately. Section 7 defines how the two connect.

**Read this file and `docs/PRODUCT_FACTS.md` at the start of every session, before doing anything else.** They are the source of truth for this repository. If something here conflicts with a later message from me, ask which one wins.

---

## 1. How we work together

**Never write or change code before I approve a plan.** I may approve several milestones at once (for example "do W6 and W7"); that counts as approval for those milestones only.

For every step:

1. **Plan:** what you will build, which files change, which packages you install, and why.
2. **Explain in two ways:**
   - **Technical:** architecture, libraries, rendering, performance and trade-offs, in engineering terms.
   - **Simple:** the same in plain language for a non-engineer, with a short analogy where it helps.
3. **Risks and choices:** what could go wrong, anything that could cost money, and decisions I must make, with your recommendation.
4. **Ask:** "Do you approve this plan? (yes / change something)". Then stop and wait.
5. **Code:** only the approved step.
6. **Report:** what you built (technical + simple), the preview link, the checks you ran, any manual setup I must do, and the next step.

Other rules:

- Small steps. Ask before installing packages, creating cloud resources, deleting files, or running anything that cannot be undone.
- If something is unclear, ask. Never guess product facts.
- No secrets in git. Use `.env` (ignored), `.env.example`, and GitHub repository secrets.
- Work only inside this repository. If the app repo needs a change, write it in `docs/APP_CHANGES.md` for me.

### Git rules (strict)

- Commit only after I approve. Use short, simple commit names (for example "Add creative direction").
- **Never push unless I say "push".** When I do, first show me what will be pushed.
- **No AI or tool attribution anywhere in this repository**: no co-author trailers, no session links, no tool names in files, commit messages or ignore files. Author and committer are always `PrathamPC-Codes <PrathamPC-Codes@users.noreply.github.com>`. Scan the staged diff and the commit message before every commit.
- Never force-push or rewrite pushed history unless I explicitly ask.
- One branch per milestone, created from `main`, named after it (for example `w5-creative`). `main` changes only through a pull request that I merge.
- This development environment may be temporary: remind me at the end of each session that unpushed work will be lost.

---

## 2. What the website is for

MyHealPass helps patients who are considering treatment in India understand their medical reports in their own language and consult Indian specialists online before they travel (details in `docs/PRODUCT_FACTS.md`).

The website must do three jobs, in this order:
1. **Earn trust** from a worried patient or family member in under 10 seconds.
2. **Explain clearly** what MyHealPass does now (Phase 1) and what is coming (Phases 2 and 3).
3. **Send visitors into the web app** (sign up, upload a report, book a consultation), or to the Contact page while the app is in early access.

Languages: **English, Hindi and Marathi** (`/en`, `/hi`, `/mr`).

### Content rules

- **Every factual statement comes from this file or `docs/PRODUCT_FACTS.md`.** If a needed fact is in neither, show a visible placeholder and list it for me.
- **No fake content:** no invented testimonials, statistics, patient counts, success rates, hospital names or logos, and no cure claims (Indian law restricts medical advertising).
- No app-store buttons or badges in Phase 1. Android and iOS apps appear only as "coming" on the Roadmap page.
- **Demo content** (the sample report and its explanations, section 5) is clearly labelled "Example", uses a made-up patient, and every medical explanation in it is approved by me (I am a pharmacist) before it ships.
- Legal pages are drafts, clearly marked "to be reviewed by a lawyer", and `noindex` until reviewed. These are the only copies; the app links to them.
- Hindi and Marathi: natural, simple language, not word-for-word translation. Mark unsure wording; a native speaker reviews the health wording before launch.

---

## 3. Creative direction

### The idea: "One thread, from report to recovery"

The whole site is built around **one continuous line, the thread**: a single violet stroke that stands for the patient's journey.
- In the **hero**, the thread is a glowing arc in 3D that travels from the visitor's city to India.
- As the visitor **scrolls**, the same thread draws itself down the page and connects each section, like a path.
- On the **AI Report Summary** page, the thread underlines a confusing medical term and "unties" it into plain words.
- On the **Roadmap**, it runs through Phase 1 (solid), Phase 2 and Phase 3 (dashed, still being drawn).

One strong idea, used consistently, is what makes a site memorable. It also stops the site from looking like a template.

### What it should feel like

Calm, warm and confident, like a good doctor who explains things slowly. Modern and crafted, never flashy. Motion should make things **clearer**, never just decorate.

### Anti-slop rules (do not do these)

- No purple-blue gradient blobs, glassmorphism cards, glowing orbs or "aurora" backgrounds.
- No sparkle icons, robot icons or "AI magic" imagery. No emoji.
- No stock photos of smiling doctors, stethoscopes or handshakes. No Taj Mahal or other tourist clichés.
- No rows of three identical icon cards repeated down the page.
- No buzzwords: "revolutionising", "seamless", "cutting-edge", "empower", "unlock", "world-class".
- No scroll-jacking (taking over the scroll speed), no custom cursors, no cursor followers, no auto-playing video.
- No animation that delays reading: text is readable immediately; motion only adds to it.

### What to do instead

- **Editorial typography:** large, confident headlines, generous white space, short sentences.
- **Real interface pieces** (the sample report, the booking time widget) instead of illustrations of "technology".
- **Warm background** (a soft off-white "paper" tone from the tokens) instead of stark white, so it feels human.
- **One accent at a time:** violet is the ink of the brand; the mint accent appears only when something becomes clear or done (an explained term, a confirmed step).
- **Indian identity through language,** not clichés: Devanagari is a design element (headlines that change between English, Hindi and Marathi).

### Visual system

| Element | Direction |
|---|---|
| Colour | Violet Rx tokens from `brand/tokens.json` only. Violet = brand and the thread; mint = "clear / done"; warm neutrals for surfaces. No new colours without my approval. Every pair must pass WCAG AA (text) and 1.4.11 (non-text) |
| Type | Mukta stays for body text. In W5, propose two free display faces for headlines that cover **both Latin and Devanagari**, shown side by side in all three languages, for my choice |
| Imagery | The thread, abstract 3D, and real product UI. No stock photography |
| Icons | One simple line-icon set, same stroke width as the thread |
| Corners and depth | Soft radii from the tokens; depth from layering and light shadows, not glass or blur |
| Dark mode | Every page, every animation and the 3D scene must look intentional in dark mode |

---

## 4. Motion and 3D system

### Libraries (all free, including commercial use)

| Purpose | Library |
|---|---|
| Animation | `gsap` with ScrollTrigger, SplitText, DrawSVG and MotionPath, plus `@gsap/react` (`useGSAP` hook for clean-up) |
| 3D | `three` with `@react-three/fiber` and `@react-three/drei` |

### Motion rules

- **Motion tokens:** define durations (fast 150 ms, base 300 ms, slow 600 ms) and two or three easing curves once, and use only those.
- **Scroll reveals** are short and quiet: fade plus a small upward move. No bouncing, no spinning.
- **Scrubbed scroll animation** (linked to the scroll position) only for the signature moments in section 5, never for ordinary text.
- **Devanagari text** must never be split into single characters: that breaks conjunct letters and vowel signs. Split by words, or by grapheme clusters using `Intl.Segmenter`.
- Call `ScrollTrigger.refresh()` after fonts load, so positions are measured correctly.
- **Reduced motion:** when the visitor's device asks for reduced motion, there is no scrubbed or pinned animation and the 3D scene is replaced by its static picture. All content stays fully usable.
- Pinned sections must not trap keyboard users. Every interactive element works with keyboard and screen reader.

### 3D rules

- 3D appears **only in the home page hero**. Inner pages use GSAP and SVG only.
- The 3D scene is a **client component loaded after the page is visible** (dynamic import, no server rendering), so text appears first.
- Load 3D only on capable devices: WebGL available, no data-saver, no reduced motion, and enough device memory. Everyone else sees a **static picture (SVG or image) with the same composition**.
- Pause rendering when the hero is off-screen or the tab is hidden. Cap the pixel ratio at 1.5.
- The canvas is decorative (`aria-hidden`); everything it shows is also said in text.

### Performance budget (patients use mid-range Android phones on mobile data)

| Measure | Budget |
|---|---|
| Largest Contentful Paint, mobile 4G | <= 2.5 s |
| JavaScript before the 3D loads (home) | <= 150 KB gzipped |
| 3D bundle (loaded later, capable devices only) | <= 250 KB gzipped |
| Lighthouse mobile | Performance >= 85, Accessibility >= 95, SEO >= 95 |
| Layout shift (CLS) | <= 0.05 |

---

## 5. Pages: content, look and interaction

| Page (route) | Content (from PRODUCT_FACTS) | Look and interaction |
|---|---|---|
| **Home** `/<lang>/` | Promise, what you can do (3 things), how to start (3 steps), Phase 1 now / coming next, early-access call to action | **3D hero:** a dotted globe (made of points, not a realistic Earth) with the thread arcing from the visitor's city to India. A small city picker (for example Nairobi, Dhaka, Baghdad, Tashkent, Dubai, London) redraws the arc and shows **the live local time there and in India** (calculated in the browser, so always true). **Headline** gently changes between English, हिंदी and मराठी. Below: the thread draws down the page and links the sections. No statistics |
| **How it works** `/how-it-works/` | The full patient journey, first contact to aftercare | **Pinned journey:** as you scroll, the thread moves through the stages (report → summary → consultation → visa → flight → stay → treatment → aftercare). Phase 1 stages are solid; Phase 2 stages are dashed and labelled "coming". Becomes a simple vertical list on mobile and with reduced motion |
| **AI Report Summary** `/ai-report-summary/` | What it does, the 3 languages, privacy, its limits | **Sample report explorer:** a made-up example report, labelled "Example". Tap or hover a highlighted term and the thread underlines it and opens a plain explanation; a language switch shows it in English, Hindi or Marathi. Static, pre-written text approved by me; no AI call on the website |
| **Teleconsultation** `/teleconsultation/` | How booking works, Google Meet, what to prepare, "written opinion, not a prescription" | **Time-zone helper:** pick your country and see an example consultation time in India converted to your local time (real calculation). Simple step-by-step booking illustration |
| **Roadmap** `/roadmap/` | Phase 1 (now), Phase 2 (coming), Phase 3 (coming) | The thread draws on scroll (DrawSVG): solid through Phase 1, dashed for Phases 2 and 3. Each phase has a clear "Now" or "Coming" label |
| **For doctors and hospitals** `/for-doctors/` | Partnership invitation, contact email | Calmer, professional layout; minimal motion |
| **About** `/about/` | Founder and mission | Editorial layout; placeholder for a real founder photo that I provide |
| **FAQ** `/faq/` | Questions answered only from PRODUCT_FACTS | Native `<details>` accordions with a soft open animation; works without JavaScript |
| **Contact** `/contact/` | Contact email, early-access note | Simple and clear; no form until a free form service is approved |
| **Privacy, Terms, Medical disclaimer** | Drafts, marked for lawyer review | Plain, readable document layout; no animation; `noindex` |
| **Styleguide** (internal, `noindex`) | Tokens, type, components, motion tokens | Also demonstrates the motion tokens and the reduced-motion behaviour |

---

## 6. Tech stack (everything free)

The website must cost **₹0 per month**. Never pick an option that needs a credit card or pay-as-you-go billing; if something has no free option, stop and tell me.

| Part | Technology |
|---|---|
| Framework | Next.js (App Router) + TypeScript, static export (`output: 'export'`) |
| Styling | Tailwind CSS v4, values from `brand/tokens.json` (semantic roles, light and dark) |
| Fonts | Mukta (self-hosted, Latin + Devanagari) + a display face chosen in W5 (self-hosted) |
| Languages | next-intl, `messages/en.json`, `hi.json`, `mr.json` |
| Motion | GSAP (+ ScrollTrigger, SplitText, DrawSVG, MotionPath), `@gsap/react` |
| 3D | three, `@react-three/fiber`, `@react-three/drei` (home hero only) |
| Checks | lint, typecheck, translation-key check, contrast check, route-export check, link check, bundle-size check (all in CI) |
| Hosting | Cloudflare Pages (free), deployed by GitHub Actions (section 8) |

Keep the existing folder structure and checks. Do not use the Vercel Hobby plan (non-commercial use only).

---

## 7. How the website connects to the app (shared contract)

The same contract is in the app repository. Do not change it on your own.

| Item | Value |
|---|---|
| `NEXT_PUBLIC_WEBSITE_URL` | This site's URL (free Cloudflare Pages URL now, own domain later) |
| `NEXT_PUBLIC_APP_URL` | The web app's URL. **Empty for now: the app is not deployed yet** |
| Language codes | `en`, `hi`, `mr` in both repos |

Buttons must use exactly these links, passing the visitor's current language:

| Button | Link |
|---|---|
| Sign up | `{APP_URL}/signup?lang={lang}` |
| Log in | `{APP_URL}/login?lang={lang}` |
| Get your report explained | `{APP_URL}/reports/new?lang={lang}` |
| Book a teleconsultation | `{APP_URL}/doctors?lang={lang}` |

Rules:
- Build every app link through one helper, `lib/appLinks.ts`.
- **While `NEXT_PUBLIC_APP_URL` is empty,** app buttons show an "Early access opening soon" state that links to the Contact page. Never a dead link.
- App links open in the same tab.
- `brand/tokens.json` is shared with the app repo. Tell me if it changes so I can copy it there.
- The website never calls the backend and never handles passwords or medical data.

---

## 8. Hosting and deployment

GitHub Actions builds and deploys; it does not host anything itself.

- **Cloudflare Pages (default).** The site is served at the root, `public/_redirects` works, and pages load fast in India. `deploy-website.yml` runs on push to `main`: build the static export, then upload `out/` with Cloudflare's official Pages deploy action. GitHub secrets I add: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_WEBSITE_URL`.
- **GitHub Pages (only if I ask).** It needs `.nojekyll`, `basePath` and `assetPrefix` from an environment variable, and a replacement for `_redirects`. GitHub's rules also say Pages is not meant for running an online business, so explain the trade-offs first.

---

## 9. Milestones

| # | Milestone | What gets built | Done when | Status |
|---|---|---|---|---|
| W0 | Setup | Next.js static export, 3 languages, CI | Builds `en`, `hi`, `mr`; CI green | Done |
| W1 | Design system | Violet Rx tokens, Mukta, contrast checks | 22/22 colour pairs pass AA | Done |
| W2 | Layout shell | Header, footer, language switcher, dark mode, base components | Works in 3 languages, light and dark | Done |
| W3 | Home layout | First home page structure | Builds, placeholder copy | Done (to be redesigned in W5-W6) |
| W4 | Inner pages | About, FAQ, Contact, Privacy shell, Styleguide | Builds, placeholder copy | Done |
| **W5** | **Creative direction + motion system + hero prototype** | Install GSAP and 3D libraries; motion tokens; the thread as a reusable component; two display-font options; **home hero prototype**: dotted globe, thread arc, city picker with live times, changing headline; static fallback; reduced-motion behaviour; bundle-size check in CI | Preview link works on phone and laptop, light and dark; fallback and reduced motion verified; budgets met; I approve the look | **Today** |
| W6 | Real content (English) + all pages | English copy for every page from PRODUCT_FACTS; add the 7 missing pages; rebuild Home in the new direction; remove the statistics section | Every page has real English text or a visible placeholder; nothing invented | Next |
| W7 | App links | `lib/appLinks.ts`, early-access state, link check in CI | No dead links; check passes | Next |
| W8 | Signature interactions | Pinned journey (How it works), sample report explorer (AI page), time-zone helper (Teleconsultation), thread drawing on Roadmap | Each works with touch, keyboard and reduced motion; I approve the demo explanations | Later |
| W9 | Motion polish | Section reveals, page transitions, micro-interactions, dark-mode check of every animation | Smooth on a mid-range Android phone; no animation delays reading | Later |
| W10 | Hindi and Marathi | Translate the approved English; word-level animation for Devanagari | All keys translated; native-speaker review done for health wording | Later |
| W11 | SEO | Metadata, `hreflang`, sitemap, robots, structured data (Organization, FAQPage), social preview images | Valid in Google's Rich Results test | Later |
| W12 | Performance and accessibility | Meet section 4 budgets; Lighthouse; keyboard and screen-reader pass; low-end device test | All budgets met; Lighthouse targets met | Done — LCP, CLS and the 3D budget met, Lighthouse 89–99; JavaScript still 6–12 KB over 150 KB |
| W13 | Launch | GitHub Pages deploy workflow, settings guide, launch checklist; custom domain later | Site live on the free github.io URL after I say "push" and merge | Done — see `docs/LAUNCH.md`; GitHub Pages chosen over Cloudflare Pages at my request |
