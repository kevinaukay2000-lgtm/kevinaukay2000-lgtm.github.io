/**
 * Motion layer (Anime.js v4).
 *
 * Rules: motion reveals content in story order and never decorates.
 * Durations stay between 300 and 800 ms. With prefers-reduced-motion,
 * nothing animates and everything is visible from the start.
 * Hover states live in CSS; they need no JavaScript.
 */
import { animate, stagger } from 'animejs';

const motionAllowed = () =>
  document.documentElement.classList.contains('motion') &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Clear the inline styles Anime leaves behind, so CSS hover transforms work again. */
function clean(elements) {
  for (const el of elements) {
    el.style.removeProperty('opacity');
    el.style.removeProperty('transform');
  }
}

/**
 * Hero entrance: words rise out of their masks, then the sub-line and buttons
 * fade up, then the accent underline draws under "clients". About 1.15 s total.
 */
export function heroIntro(hero) {
  if (!hero) return;
  if (!motionAllowed()) {
    hero.classList.add('is-entered');
    return;
  }

  const words = [...hero.querySelectorAll('.hero__title .word > span')];
  const items = [...hero.querySelectorAll('[data-hero-item]')];
  const underline = hero.querySelector('.hero__underline');

  // When every part has finished, hand control back to CSS.
  let pending = underline ? 3 : 2;
  const done = () => {
    if (--pending) return;
    hero.classList.add('is-entered');
    clean([...words, ...items, underline].filter(Boolean));
  };

  animate(words, {
    translateY: ['108%', '0%'],
    duration: 760,
    delay: stagger(40, { start: 60 }),
    ease: 'outExpo',
    onComplete: done,
  });

  animate(items, {
    opacity: [0, 1],
    translateY: [14, 0],
    duration: 600,
    delay: stagger(90, { start: 280 }),
    ease: 'outQuad',
    onComplete: done,
  });

  if (underline) {
    animate(underline, {
      scaleX: [0, 1],
      duration: 520,
      delay: 620,
      ease: 'outExpo',
      onComplete: done,
    });
  }
}

/**
 * Scroll reveals. Mark a container with data-reveal and its direct children
 * fade and slide up in order when it enters the viewport. data-reveal="self"
 * reveals the element itself. Each group plays once.
 */
export function initReveals(root = document) {
  const groups = [...root.querySelectorAll('[data-reveal]:not(.is-revealed)')];
  if (!groups.length) return;

  if (!motionAllowed() || !('IntersectionObserver' in window)) {
    groups.forEach((g) => g.classList.add('is-revealed'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        reveal(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
  );

  groups.forEach((g) => io.observe(g));
}

function reveal(group) {
  const items = group.dataset.reveal === 'self' ? [group] : [...group.children];

  animate(items, {
    opacity: [0, 1],
    translateY: [28, 0],
    duration: 720,
    delay: stagger(90),
    ease: 'outExpo',
    onBegin: () => group.classList.add('is-revealing'),
    onComplete: () => {
      group.classList.add('is-revealed');
      clean(items);
    },
  });
}

/** Reveal everything at once, e.g. when the visitor turns on reduced motion mid-visit. */
export function revealAll() {
  document.querySelectorAll('[data-reveal]').forEach((g) => g.classList.add('is-revealed'));
  document.documentElement.classList.remove('motion');
}
