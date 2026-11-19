# Mark Aukay · Portfolio

Static site built with Vite, vanilla JavaScript, Three.js (hero) and Anime.js (motion).

## Run it

```bash
npm install
npm run dev       # local dev server at http://localhost:5173
npm run build     # production build in /dist (also counts leftover [TODO] markers)
npm run preview   # serve the production build at http://localhost:4173
npm run still     # redraw the black hole's still picture (after changing its shader)
```

## Where things live

```
index.html          page structure and all non-project copy (hero, about, contact)
src/projects.js     every project card: edit this to add, remove or reorder work
src/main.js         renders projects, phone menu, decides whether to load the 3D
src/hero3d.js       the travelling Three.js stone (loaded lazily, only on capable devices)
src/blackhole.frag  the black hole, drawn as a WebGL shader (its look lives here)
src/blackhole.js    runs that shader live in the background (loaded lazily, like the stone)
src/assets/void-still.webp  its still picture, inlined into the CSS (made by npm run still)
scripts/still.mjs   renders that still picture from the shader with headless Chrome
src/animations.js   Anime.js hero entrance and scroll reveals
src/styles.css      design tokens (60/30/10 colors), glass, layout, components
public/images/      screenshots and photos (placeholders are .svg; use .webp for real ones)
```

## The stone

The stone docks in every element marked `data-stone-anchor` (the hero visual plus one
empty `.stone-slot` per section). Every section after the hero opens with an empty band
(`--band`), and the slot sits in it, so the docked stone never covers text.

- **Wide screens (1024px+):** each section keeps one side free as the stone's lane
  (`lane-left` / `lane-right` on the section, alternating). Between slots the stone
  shatters into its 80 faces, linked by thin lines, travels down the free lane, crosses
  sides inside the next section's band, and re-forms there. So it zigzags down the page.
- **Phones:** no room for a lane, so the stone shatters and fades where it is, and the
  next one assembles in its own slot. Nothing flies over the content.

Each slot shows its own shape, set with `data-stone-shape`: `stone`, `octahedron`, `cube`,
`pyramid`, `dodecahedron` or `ring` (default `stone`). The main shape becomes the next
slot's shape halfway between slots. Today: hero stone, Problem octahedron, Work cube,
Process pyramid, About dodecahedron, Contact ring.

**Scrolling discombobulates everything.** While you scroll, every shape breaks into its
shards (linked by thin lines); the moment you stop, each one re-forms where it stopped.

**Small shapes.** A few smaller shapes (4 on wide screens, 3 on phones) keep the main one
company. Each new scroll sends them to new random spots, often as a different shape. They
only stop in free space (the top bands, the gaps between sections, the free lane, around
the hero stone) or behind the glass cards. The cards blur whatever sits behind them, and a
shape behind a card shows at about half strength, so the text on top stays readable.
On phones the card blur switches on only once the shapes have loaded (`html.has-3d`).

To add a section: give it `lane-left` or `lane-right` (opposite to the one above it) and
an empty `<div class="stone-slot stone-slot--left" data-stone-shape="cube" data-stone-anchor aria-hidden="true">`
on the same side. `data-stone-anchor="0.6"` draws the shape at 60% of the slot's size.

The live stone loads on the visitor's first interaction (mouse move, touch, scroll, wheel
or key). Until then, and always for reduced-motion visitors, low-power devices and
browsers without a GPU, the still SVG stone shows in the hero.

## The black hole

Behind everything, top right: a dark shadow with a thin bright ring at its edge, a glowing
disk crossing in front of it, the far side of that disk bent up over the top into a thin
arc that flares out into the disk on both sides, and a thin ring under the bottom, all in
a soft blue haze. The gas streams around the hole in long, soft streaks, faster near the
centre. It is clean on purpose: every part is one smooth family of curves, so there are no
gaps, seams or corners, and nothing finer than a few pixels. Drawn in the site's blues,
never pure white, at 70% strength. Its light and haze cover a little over 40% of the
screen (measured 41–45% on phones, tablets and desktops).

- **At load:** a 2–3 KB still picture of it (`.void-still`), inlined into the CSS, so it
  shows with the first paint and costs no request. It is opaque and drawn with screen
  blending, because a WebP with transparency is about five times bigger.
- **On the first interaction:** `blackhole.js` draws the shader live into `.void`, fades
  it in over the still, then hides the still. It renders at reduced resolution (the soft,
  blurred look is on purpose), at most 30 frames a second, and pauses while the tab is
  hidden. With reduced motion it draws one still frame. Without WebGL, with software-only
  WebGL, on save-data or on very low-power devices, the still picture stays.
- **Placement** is set by `--r` (the shadow's radius), `--x` and `--y` (where the hole
  sits) on `.void, .void-still` in `src/styles.css`, with one size for landscape screens,
  a slightly bigger one for squarer landscape screens (4:3 to 3:2), and one for portrait
  screens (phones, upright tablets). The box is 12 × 7 radii with the hole 9 radii from its
  left and 3.5 from its top; `blackhole.frag` assumes the same layout.
- **Changing the look:** edit `src/blackhole.frag`, then run `npm run still` so the still
  picture matches the first live frame (needs Chrome; set `CHROME` to use another
  Chromium-based browser).

## Glass and performance

The glass is clear glassmorphism, not frosted: a see-through tint that catches light at
the top-left, a bright 1px rim, and a light blur on wide screens only. Phones skip the
blur and the blurred pink shadows: in testing, stacked blur, grain and glow added seconds
of blocking time at first paint on Lighthouse's lab phone. The highlight glass (nav,
"After" card, project cards, contact panel) has a thin pink rim with a soft glow; pink
text carries a faint halo; the "clients" underline is a clean line with no glow.

Lighthouse does not interact with the page, so its score measures the site before the 3D
and the live black hole load. Real visitors download three.js (~135 KB gzipped) and the
black hole (~4 KB) on their first interaction. Last check: mobile 97–99, desktop 100,
with accessibility, best practices and SEO at 100 on both.

## Colors

```
--primary   #0C0C0C  near-black, lit by glowing #000066 blue        60%
--secondary off-whites #F4F4F2 / #D8DADE / #A9AEB8 (never pure white) 30%
--accent    #FF2E97  electric pink                                   10%
```
Pink passes WCAG AA as text on the black and blue (5.7:1 and 5.1:1). Text on pink
buttons stays near-black: white on pink would be 3.4:1 and fail.

## Fill in the TODOs

Every `[TODO: ...]` shows on the page as a highlighted marker, and `npm run build`
prints how many are left. In dev, the browser console lists them all.

## Adding a project

Copy one object in `src/projects.js`, change the text, drop screenshots into
`public/images/` and point `visual.desktop.src` / `visual.mobile.src` at them.
Screenshot sizes: desktop 1200×750, phone 400×866, WebP.

## Deploy

Live at **https://kevinaukay2000-lgtm.github.io/** (GitHub Pages, repository
`kevinaukay2000-lgtm/kevinaukay2000-lgtm.github.io`). Every push to `main` rebuilds and
publishes the site automatically (`.github/workflows/deploy.yml`); the repository's
Pages source is set to "GitHub Actions". To publish a change: commit it and `git push`.

Other hosts work too. Vercel: import the repo, framework preset "Vite", build
`npm run build`, output `dist`. Netlify: build command `npm run build`, publish
directory `dist`. If the address changes, update the 4 `kevinaukay2000-lgtm.github.io`
links at the top of `index.html` (canonical and share-preview tags).
