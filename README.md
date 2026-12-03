# Mark Aukay · Portfolio v2

One-page portfolio built with Vite, React 19, TypeScript, Tailwind CSS v4 and Motion.
Hosted on GitHub Pages. The v1 site (Three.js stone and black hole) is kept at the git tag `v1`.

## Run it

```bash
npm install
npm run dev        # local dev server at http://localhost:5173
npm run build      # typecheck, build to /dist, and count leftover [TODO] markers
npm run preview    # serve the production build at http://localhost:4173
```

## Where things live

```
index.html              meta tags, share preview, JSON-LD, and the no-flash theme script
src/data/profile.ts     name, links, About card, school, certificates, "outside the code"
src/data/projects.ts    every project: edit this to add, remove or reorder work
src/data/experience.ts  jobs and leadership, newest first
src/data/services.ts    what you offer, before/after, how you work
src/data/stack.ts       tools by category (the page counts them)
src/sections/           one file per page section
src/components/         side rail, modals, odometer, work reel, poke, theme switch
src/lib/                contact form and poke counter backends
src/index.css           colors (dark + light), fonts, grain, glow
public/                 images, résumé PDF, robots.txt, sitemap.xml, llms.txt, og-image
supabase/pokes.sql      one-time setup for the shared Poke counter
```

You should only need to touch `src/data/` for content changes.

## Fill in the TODOs

Every `[TODO: ...]` shows on the page as a yellow highlighted marker, and `npm run build`
prints how many are left. In dev, the browser console lists them all. Today they cover your
degree and start year at Fullbright College, the freelance start date, the student
organization's name and years, and one line about what you do outside work.

## Certificates

`certificates` in `src/data/profile.ts` is empty, so the Certificates block is hidden.
Add one entry per finished course (issuer, name, verification link, year) and it appears
under Education, grouped by issuer.

## Contact form

- **No setup:** the form opens the visitor's email app with their message filled in.
- **Direct to your inbox:** get a free access key at https://web3forms.com, then add it as
  the repository variable `WEB3FORMS_KEY` (Settings > Secrets and variables > Actions >
  Variables). The key is meant to be public. For local testing, put it in `.env.local` as
  `VITE_WEB3FORMS_KEY` (see `.env.example`).

Bots are filtered by a hidden `botcheck` box, and the message is capped at 5,000 characters.

## Poke counter

- **No setup:** each visitor sees their own pokes, saved in their browser.
- **Shared by everyone, per month:** run `supabase/pokes.sql` once in a Supabase project,
  then add the repository variables `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Visitors can
  only read the count and add to it (at most 50 per request); clicks are batched and sent
  0.7 s after the last one, or when the page closes.

## Résumé

`public/resume/Mark-Aukay-Resume.pdf`. Replace the file to update it; the Résumé button
(side rail, phone menu, About) opens it in a dialog with Download and Open buttons.
Update the PDF's Education line to Fullbright College, Inc. when you next export it.

## Colors

```
dark   canvas #0C0C0C · text #F4F4F2 / #D8DADE / #A9AEB8 · accent #FF2E97 · glow #000066
light  canvas #F7F7F5 · text #0C0C0C / #26272C / #4B4F58 · accent #C8006A
```
Pink #FF2E97 passes WCAG AA as text on the dark canvas (5.7:1). On the light canvas it is
darkened to #C8006A (5.3:1), because the bright pink there is only 3.2:1.

## Accessibility and motion

Skip link, labelled icon buttons, keyboard dialogs (focus stays inside, Escape closes,
arrow keys move the project pictures), and every animation follows the visitor's
reduce-motion setting. The work reel starts paused for those visitors.

## Deploy

Live at **https://kevinaukay2000-lgtm.github.io/** (GitHub Pages). Every push to `main`
rebuilds and publishes the site (`.github/workflows/deploy.yml`). This redesign lives on
the `redesign/v2` branch until it is merged into `main`.

Before merging, push the v1 tag so the "Portfolio v1" project's code link works:

```bash
git push origin v1
```
