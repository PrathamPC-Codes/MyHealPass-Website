# Launch

How this site gets from the repository to a public address, what you have to
do by hand, and what to check before you let Google find it.

The site is hosted on **GitHub Pages**. GitHub Actions builds it and publishes
it; GitHub Pages serves it. There is no other account, no API key, and no card.

**It is already live, at https://prathampc-codes.github.io/MyHealPass-Website/.**
Section 1 below is kept because it is what you would do again on a new
repository, and because steps 1b and 2 are the two that caught us out the first
time. If the site is already running and you only want to change something,
skip to section 4.

---

## 1. What you do once

All of it in this repository's **Settings** tab on github.com. Do them in this
order — step 2 needs the address that step 1 gives you.

### Step 1 — turn on Pages, with Actions as the source

**Settings → Pages**

Under **Build and deployment**, set **Source** to **GitHub Actions**.

That is the whole step. Do *not* pick "Deploy from a branch" — that is the old
way, it runs Jekyll over the files and Jekyll deletes the `_next` folder this
site keeps its JavaScript and fonts in. Choosing "GitHub Actions" is what makes
the workflow in `.github/workflows/deploy-website.yml` the thing that publishes.

The page will tell you the address your site will have. For this repository it
is:

```
https://prathampc-codes.github.io/MyHealPass-Website/
```

### Step 1b — let `main` deploy to the `github-pages` environment

Only needed if Pages was ever set to "Deploy from a branch" first, which it was
here. It is worth knowing about because the failure it causes looks like
nothing to do with branches.

**Settings → Environments → `github-pages` → Deployment branches**
`https://github.com/PrathamPC-Codes/MyHealPass-Website/settings/environments`

GitHub's own documentation explains why: "If the environment is created from
running implicit page builds (for example, from a branch or folder source), the
source branch will be added as a protection rule to the environment." So the
first time Pages was pointed at a branch, GitHub quietly created a
`github-pages` environment locked to that branch — and switching Source to
GitHub Actions afterwards does **not** remove the lock.

Delete any rule naming a branch that is not `main`, then
**Add deployment branch or tag rule** → Ref type **Branch** → pattern `main` →
**Add rule**. Setting the dropdown to "All branches" also works, but naming
`main` is tighter: only `main` should ever publish the live site.

If you skip this, the build job goes green, the site uploads, and the publish
job fails instantly with:

```
Branch "main" is not allowed to deploy to github-pages
due to environment protection rules.
```

That message does not appear in the step log — it is an annotation on the run's
summary page, which is why it is easy to miss.

### Step 2 — add three repository variables

**Settings → Secrets and variables → Actions → Variables tab → New repository
variable**

Or go straight there:
`https://github.com/PrathamPC-Codes/MyHealPass-Website/settings/variables/actions`

"Variables" is a tab along the top of that screen, next to "Secrets" — not an
item in the sidebar.

These are *variables*, not secrets. They are public addresses that appear in
the page source anyway, and keeping them readable means that when a deploy goes
wrong you can see what it was built with.

| Name | Value | Why |
| --- | --- | --- |
| `BASE_PATH` | `/MyHealPass-Website` | The folder Pages serves the site from. No trailing slash. |
| `NEXT_PUBLIC_WEBSITE_URL` | `https://prathampc-codes.github.io/MyHealPass-Website` | The site's own address, used for canonical links, the sitemap and social previews. No trailing slash. |
| `NEXT_PUBLIC_SITE_INDEXABLE` | `false` | Keeps the whole site out of Google for now. Change it to `true` when section 4 below is done. |

**`NEXT_PUBLIC_APP_URL` is deliberately not in that list.** GitHub will not let
you save a variable with an empty value, so do not create it at all: a variable
that does not exist and a variable that is empty are the same thing to the
workflow. Until the web app is deployed, every app button on the site says
"Early access opening soon" and goes to the Contact page, which is what we
want. Create the variable, with a real address in it, on the day the app goes
live — then run the workflow again. No code changes.

`BASE_PATH` and the end of `NEXT_PUBLIC_WEBSITE_URL` have to name the same
folder. If they disagree the deploy stops before it builds and tells you so —
that mismatch would otherwise produce a site that looks fine and sends every
search engine to pages that do not exist.

### Step 3 — publish

Push anything to `main`, or go to **Actions → Deploy website → Run workflow**.

Watch the run. It does the checks first, builds, then publishes. When the
**Publish to GitHub Pages** job turns green it prints the live address.

All of these variables are read while the site is **built**, so changing one in
Settings does nothing on its own. After changing any of them, run the workflow
again.

---

## 2. What a good run looks like

Twelve steps green, then the publish job. The steps worth recognising:

- **Check deployment settings** prints the folder, the address and whether the
  site is indexable. Read these three lines: they are the quickest way to spot
  a variable you set on the wrong repository.
- **Check search-engine metadata** prints `every canonical is at …` followed by
  your address. If that line shows the wrong address, `NEXT_PUBLIC_WEBSITE_URL`
  is wrong.
- **Check performance budgets** prints a table and `All performance budgets met`.

## 3. When it goes wrong

**The site loads but has no styling, and the page is plain black text on
white.** `BASE_PATH` is wrong or missing. The browser is asking for the
stylesheet at the root of github.io instead of inside your folder. Fix the
variable and run the workflow again.

**Everything 404s except the front page.** Same cause.

**The front page is a blank white screen.** The bare address has no page of its
own — it is a redirect to `/en/`. If it stays blank, the redirect file did not
reach the build; check that `public/index.html` is still there.

**The build job is green but the publish job fails in seconds, having run no
steps at all.** An environment protection rule is rejecting the branch. See
step 1b. Open the run's summary page rather than the job log — the reason is
written there as an annotation, not in the log.

**"Get Pages site failed" or a permissions error in the publish job.** Step 1
was not done, or Source is still "Deploy from a branch".

**A check fails and nothing is published.** That is the workflow doing its job.
The live site is untouched and still serving the last good version. Read the
failing step, fix it, push again.

---

## 4. Before you let Google in

`NEXT_PUBLIC_SITE_INDEXABLE` stays `false` until every line here is true. The
site is live and shareable the whole time; it is simply not advertised.

- [ ] The company name on the About page is filled in — it is `[FILL IN]` today.
- [ ] The contact email on the Contact, About and For doctors pages is filled in.
- [ ] A lawyer has read `privacy`, `terms` and `medical-disclaimer`, and the
      "draft, to be reviewed by a lawyer" notices have been removed from the
      pages they have cleared.
- [ ] You have opened the site on a phone and read the home page in all three
      languages.
- [ ] The social preview looks right: paste the address into WhatsApp and see
      what card comes up.

Hindi and Marathi have a **separate** hold, in `lib/translations.ts`. They stay
out of search until a native speaker has checked the health wording, even after
you set `NEXT_PUBLIC_SITE_INDEXABLE` to `true`. See `docs/TRANSLATION_REVIEW.md`.

## 5. The day you turn it on

1. Set `NEXT_PUBLIC_SITE_INDEXABLE` to `true` and run the workflow again.
2. Open `https://prathampc-codes.github.io/MyHealPass-Website/en/` and view the
   page source: `<meta name="robots">` should no longer say `noindex`.
3. Open `/sitemap.xml` and check it lists the English pages.
4. Run one page through Google's Rich Results test — the last item left over
   from W11, which needed a public address to do.
5. Add the site to Google Search Console and submit the sitemap **by its full
   address**. This matters more than usual here: `robots.txt` is only read at
   the root of a domain, and this site lives in a folder, so Google will never
   see ours. Nothing is lost — our `robots.txt` blocks nothing, and the
   `noindex` on each page is what does the real work — but it does mean the
   sitemap has to be handed over rather than found.

---

## 6. Things to know about GitHub Pages

**It is free, with no card, and it is not meant for running a business.**
GitHub's terms say Pages must not be used "as a free web-hosting service to run
your online business, e-commerce site, or any other website that is primarily
directed at either facilitating commercial transactions or providing commercial
SaaS". This site sells nothing, takes no payments, handles no medical data and
runs no application — it explains a product and links to one. That is the right
side of the line as the terms are written, but it is GitHub's judgement, not
ours, and if MyHealPass ever starts transacting on this site it should move.
Moving is cheap: the build already supports an empty `BASE_PATH`, so Cloudflare
Pages or Netlify would need a new workflow file and nothing else.

**There is no server, so there are no redirects.** Cloudflare's `_redirects`
file does nothing here. `public/index.html` does the job instead, with a meta
refresh and a small script, and its links are deliberately relative so the same
file works at a root address or inside a folder. `public/_redirects` is kept in
the repository so that moving to Cloudflare later needs no new work; on GitHub
Pages it is an unused file.

**`.nojekyll`** sits in `public/` so the `_next` folder survives. Publishing
through Actions does not run Jekyll at all, so it is belt and braces — but it
costs nothing and it is what saves you if Source is ever switched back.

**Limits.** 1 GB of files, 100 GB of traffic a month, 10 builds an hour. This
site is about 8 MB. You will not come close.

**Speed in India.** Pages is served from a CDN with Indian points of presence.
Measured on a throttled mobile profile the pages paint in well under a second
(see the performance section of `README.md`); the host is not the limiting
factor.

---

## 7. A custom domain, later

When `myhealpass.com` exists:

1. **Settings → Pages → Custom domain**, enter it, and tick **Enforce HTTPS**
   once the certificate is issued.
2. At your domain registrar, point the domain at GitHub Pages as the Pages
   settings screen instructs.
3. Change **two** repository variables: `BASE_PATH` to empty, and
   `NEXT_PUBLIC_WEBSITE_URL` to `https://myhealpass.com`. A custom domain is
   served from the root, so the folder prefix has to go.
4. Run the workflow again.
5. Add the new address in Search Console and submit the sitemap there too. Now
   that the site is at a domain root, `robots.txt` will finally be read.

Step 3 is the one that is easy to forget, and the deployment settings check
will stop you: if you change the address and not the folder, the build fails
before it starts rather than publishing a broken site.
