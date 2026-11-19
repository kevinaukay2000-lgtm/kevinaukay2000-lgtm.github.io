// Self-hosted variable fonts (latin subset only): no third-party request, no layout jump.
import '@fontsource-variable/space-grotesk/wght.css';
import '@fontsource-variable/inter/wght.css';
import './styles.css';

import { projects } from './projects.js';
import { heroIntro, initReveals, revealAll } from './animations.js';

window.__motionReady = true; // tells the head script the motion layer is alive

/* ---------- Project cards, rendered from src/projects.js ---------- */

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

/** Escape text, then turn every [TODO: ...] into a visible marker. */
const text = (value = '') =>
  escapeHtml(value).replace(/\[TODO:[^\]]*\]/g, (m) => `<mark class="todo">${m}</mark>`);

const img = ({ src, alt, width, height }) =>
  `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async" />`;

function renderVisual(visual) {
  if (!visual) return '';
  const todo = visual.todo ? text(visual.todo).replace('class="todo"', 'class="todo todo--float"') : '';

  if (visual.type === 'gallery') {
    return `
      <div class="case__visual">
        ${todo}
        <div class="gallery">
          ${visual.items.map((item) => `<div class="gallery__item">${img(item)}</div>`).join('')}
        </div>
      </div>`;
  }

  return `
    <div class="case__visual">
      ${todo}
      <div class="devices">
        <div class="device-desktop">
          <div class="device-desktop__bar" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="device-desktop__screen">${img(visual.desktop)}</div>
        </div>
        ${visual.mobile ? `<div class="device-phone"><div class="device-phone__screen">${img(visual.mobile)}</div></div>` : ''}
      </div>
    </div>`;
}

function renderLink({ label, href }) {
  if (!href) {
    return `<span class="case__link case__link--todo">${escapeHtml(label)} <mark class="todo">[TODO: add URL]</mark></span>`;
  }
  const external = /^https?:/.test(href);
  return `<a class="case__link link" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${escapeHtml(label)} <span aria-hidden="true">↗</span></a>`;
}

function renderCase(project) {
  return `
    <article class="case" id="${escapeHtml(project.id)}" data-reveal="self">
      <div class="case__intro">
        <p class="case__meta">
          <span class="case__type">${text(project.type)}</span>
          ${project.detail ? `<span aria-hidden="true">·</span><span>${text(project.detail)}</span>` : ''}
        </p>
        <h3 class="case__heading">
          <span class="case__name">${project.logo ? `<img class="case__logo" src="${escapeHtml(project.logo)}" alt="" height="28" decoding="async" />` : ''}${text(project.name)}</span>
          <span class="case__outcome">${text(project.outcome)}</span>
        </h3>
        ${project.result ? `<p class="case__result">${text(project.result)}</p>` : ''}
        ${project.links?.length ? `<div class="case__links">${project.links.map(renderLink).join('')}</div>` : ''}
      </div>
      ${renderVisual(project.visual)}
      <dl class="case__details">
        <div><dt>The problem</dt><dd>${text(project.problem)}</dd></div>
        <div><dt>What I built</dt><dd><ul class="case__built">${project.built.map((b) => `<li>${text(b)}</li>`).join('')}</ul></dd></div>
        <div>
          <dt>How</dt>
          <dd>
            ${text(project.how)}
            ${project.stack?.length ? `<ul class="case__stack" aria-label="Built with">${project.stack.map((s) => `<li>${text(s)}</li>`).join('')}</ul>` : ''}
          </dd>
        </div>
      </dl>
    </article>`;
}

const caseList = document.getElementById('case-list');
if (caseList) {
  caseList.innerHTML = projects
    .filter((p) => p.show !== false)
    .map(renderCase)
    .join('');
}

/* ---------- Navigation: phone menu ---------- */

const toggle = document.querySelector('.nav__toggle');
const menu = document.getElementById('nav-menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('.nav__toggle-label').textContent = open ? 'Close' : 'Menu';
  menu.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
  if (open) menu.querySelector('a')?.focus();
}

if (toggle && menu) {
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  // Close the panel if the window grows past the phone layout.
  matchMedia('(min-width: 760px)').addEventListener('change', (e) => e.matches && setMenu(false));
}

/* ---------- Footer year ---------- */

document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Motion ---------- */

const hero = document.querySelector('.hero');
heroIntro(hero);
initReveals();

/* ---------- The travelling stone: progressive enhancement over the static SVG ----------
   The stone docks in every [data-stone-anchor] slot (the hero visual plus one slot per
   section) and shatters and re-forms between them as you scroll. See hero3d.js. */

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function canRun3D() {
  if (reducedMotion.matches) return false;
  if (navigator.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency || 8) <= 2) return false; // low-power CPU
  if ((navigator.deviceMemory || 8) <= 2) return false; // low-memory device
  // Software-rendered WebGL (no GPU) is refused inside hero3d.js, where the
  // renderer is created with failIfMajorPerformanceCaveat. Creating a second
  // test context here would cost ~50 ms for nothing.
  return 'WebGLRenderingContext' in window;
}

const visual = document.getElementById('hero-visual');
let hero3d = null;

function start3D() {
  if (!visual || hero3d || !canRun3D()) return;
  import('./hero3d.js')
    .then(({ initHero3D }) => {
      hero3d = initHero3D({
        anchors: [...document.querySelectorAll('[data-stone-anchor]')],
        onReady: () => {
          visual.classList.add('is-3d');
          // Shapes now drift behind the cards: let the cards blur them (see styles.css).
          document.documentElement.classList.add('has-3d');
        },
        onFail: stop3D,
      });
    })
    .catch(() => {}); // the SVG stays, which is the designed fallback
}

function stop3D() {
  visual?.classList.remove('is-3d');
  document.documentElement.classList.remove('has-3d');
  hero3d?.destroy();
  hero3d = null;
}

/* ---------- The black hole: the live drawing over its still picture ----------
   Same rules as the stone: never on save-data or very low-power devices, and if WebGL
   is missing or software-only, the still picture simply stays. With reduced motion it
   draws one still frame instead of animating. See blackhole.js. */

const voidBox = document.querySelector('.void');
let blackHole = null;
let blackHoleLoading = false;

function startVoid() {
  if (!voidBox || blackHole || blackHoleLoading) return;
  if (navigator.connection?.saveData || !('WebGLRenderingContext' in window)) return;
  if ((navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2) return;
  blackHoleLoading = true;
  import('./blackhole.js')
    .then(({ startBlackHole }) => {
      blackHole = startBlackHole(voidBox, { still: reducedMotion.matches });
    })
    .catch(() => {}) // the still picture stays
    .finally(() => (blackHoleLoading = false));
}

function restartVoid() {
  blackHole?.destroy();
  blackHole = null;
  startVoid();
}

// Load the live stone and black hole on the visitor's first interaction (mouse move,
// touch, scroll, wheel or key), not at page load. Until then the still SVG stone and the
// still black hole show. This keeps three.js (~135 KB) and WebGL start-up out of the
// first load, which matters most on phones. Note: Lighthouse never interacts, so its
// score measures the page before either loads.
const whenIdle = (fn) =>
  'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1000 }) : setTimeout(fn, 200);

const intents = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
const onIntent = () => {
  intents.forEach((type) => window.removeEventListener(type, onIntent));
  whenIdle(startVoid);
  whenIdle(start3D);
};
intents.forEach((type) => window.addEventListener(type, onIntent, { passive: true }));

// Respect a reduced-motion switch made mid-visit.
reducedMotion.addEventListener('change', (e) => {
  if (e.matches) {
    stop3D();
    revealAll();
  } else {
    start3D();
  }
  if (blackHole) restartVoid(); // animated <-> one still frame
});

/* ---------- Dev helper: list what still needs real content ---------- */

if (import.meta.env.DEV) {
  const todos = [...document.querySelectorAll('mark.todo')].map((m) => m.textContent);
  if (todos.length) console.info(`${todos.length} TODO markers on the page:\n- ${todos.join('\n- ')}`);
}
