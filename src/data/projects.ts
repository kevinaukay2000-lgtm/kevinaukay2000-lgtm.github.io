/**
 * Project content: the one file to edit when you add, remove or reorder work.
 *
 * Fields
 *   group     'client' or 'personal' (drives the filter tabs)
 *   category  short label above the name
 *   title     one line: what it is, in plain words
 *   summary   one or two sentences: the outcome
 *   images    screenshots in /public/images (desktop 1200×750, phone 400×866, WebP).
 *             Client work you can't show: use a stock photo and set `withheld: true`.
 *   diagram   lanes of boxes, read left to right, shown as the last slide
 *   points    what you built, with real numbers where you have them
 *   links     { label, href }. An empty href shows a TODO marker instead of a link.
 */

export type Shot = { src: string; alt: string; width: number; height: number; phone?: boolean };

export type Project = {
  id: string;
  show: boolean;
  group: 'client' | 'personal';
  category: string;
  name: string;
  title: string;
  summary: string;
  problem?: string;
  result?: string;
  images: Shot[];
  withheld?: boolean;
  diagram: { lanes: string[][]; caption: string };
  points: string[];
  tech: string[];
  links: { label: string; href: string }[];
};

const all: Project[] = [
  {
    id: 'gideons-photography',
    show: true,
    group: 'client',
    category: 'Client website',
    name: "Gideon's Photography",
    title: 'A photography portfolio the studio runs itself',
    summary:
      'A photography business in Puerto Princesa City now has a portfolio they update themselves, with no developer needed.',
    problem:
      "Gideon's best photos lived in Facebook albums, mixed in with everything else on the page. New clients had no single place to see the work.",
    result: 'The studio adds albums and films on its own.',
    images: [
      {
        src: '/images/gideons-desktop.webp',
        alt: "Gideon's Photography home page in a desktop browser: the headline, a strip of client photos and the logo",
        width: 1200,
        height: 750,
      },
      {
        src: '/images/gideons-mobile.webp',
        alt: "Gideon's Photography home page on a phone",
        width: 400,
        height: 866,
        phone: true,
      },
    ],
    diagram: {
      lanes: [
        ['Visitor', 'Next.js pages on Netlify', 'Supabase: albums, photos, films'],
        ['Studio admin', 'Photos compressed in the browser', 'Supabase storage'],
      ],
      caption: 'no server to maintain · the studio edits its own content',
    },
    points: [
      "Imported the studio's albums from its Facebook page and sorted them by weddings, debuts, birthdays and more.",
      'Added a films page for same-day-edit videos, filled by pasting a YouTube or Facebook link.',
      'Built a private admin area to upload albums, change categories and add films.',
      'Compressed photos in the browser before upload, so big camera files never slow the site down.',
      'Greeted visitors with a 3D logo made with Three.js.',
    ],
    tech: ['Next.js', 'Supabase', 'Three.js', 'Netlify'],
    // The code is in a private GitHub repository, so it is not linked here.
    links: [{ label: 'Visit the live site', href: 'https://gideons-photography.netlify.app/' }],
  },
  {
    id: 'duely-noted',
    show: true,
    group: 'personal',
    category: 'Web + Android app',
    name: 'Duely Noted',
    title: 'A student task manager for web and Android',
    summary:
      'Students get one place for every assignment and deadline, on the web and as an Android app that works offline.',
    problem:
      'Students track deadlines across class group chats, notebooks and memory. Something always slips.',
    images: [
      {
        src: '/images/duely-desktop.webp',
        alt: 'Duely Noted home dashboard in a desktop browser, with task counts, a streak and upcoming deadlines',
        width: 1200,
        height: 750,
      },
      {
        src: '/images/duely-mobile.webp',
        alt: 'Duely Noted home dashboard on a phone',
        width: 400,
        height: 866,
        phone: true,
      },
    ],
    diagram: {
      lanes: [
        ['Browser', 'React 19 + Vite app', 'localStorage on the device'],
        ['Same code', 'Capacitor', 'Android app (APK), offline'],
      ],
      caption: 'one codebase · two platforms · no account or server',
    },
    points: [
      'Built a dashboard with task counts, today’s progress, a day streak and a 7-day chart.',
      'Added search, filters and sorting by deadline, priority or subject.',
      'Added a focus timer, custom subjects, and light and dark themes.',
      'Turned the same code into an Android app with Capacitor. Everything saves on the device, so it works offline with no account.',
    ],
    tech: ['React 19', 'Vite', 'React Router', 'Capacitor', 'localStorage'],
    links: [
      { label: 'Try the web app', href: 'https://kevinaukay2000-lgtm.github.io/duely-noted/' },
      {
        label: 'Download for Android',
        href: 'https://github.com/kevinaukay2000-lgtm/duely-noted/raw/main/release/duely-noted.apk',
      },
      { label: 'See the code', href: 'https://github.com/kevinaukay2000-lgtm/duely-noted' },
    ],
  },
  {
    id: 'portfolio-v1',
    show: true,
    group: 'personal',
    category: 'Personal site',
    name: 'Portfolio v1',
    title: 'A 3D portfolio with a live black hole',
    summary:
      'My first portfolio: a 3D stone that shatters and re-forms as you scroll, past a black hole drawn live as a WebGL shader, while still scoring 97–99 on mobile Lighthouse.',
    result: 'Lighthouse 97–99 on mobile and 100 on desktop.',
    images: [
      {
        src: '/images/portfolio-v1-desktop.webp',
        alt: 'Portfolio v1 hero: the headline "I build websites that turn visitors into clients", a white 3D stone and a blue black hole',
        width: 1200,
        height: 750,
      },
    ],
    diagram: {
      lanes: [
        ['git push', 'GitHub Actions build', 'GitHub Pages'],
        ['First paint', '3 KB still picture in the CSS', 'Live shader + three.js on first interaction'],
      ],
      caption: 'heavy 3D loads only after the visitor moves',
    },
    points: [
      'Loaded three.js (~135 KB gzipped) only on the first interaction and only on capable devices, so it never blocks the first paint.',
      'Drew the black hole as a WebGL fragment shader at reduced resolution, capped at 30 frames a second and paused in hidden tabs.',
      'Inlined a 3 KB still picture of it into the CSS, so it shows with the first paint and costs no request.',
      'Scored 97–99 on mobile and 100 on desktop in Lighthouse, with 100 for accessibility, best practices and SEO.',
      'Built and published to GitHub Pages by GitHub Actions on every push.',
    ],
    tech: ['Vite', 'JavaScript', 'Three.js', 'GLSL', 'Anime.js', 'GitHub Actions'],
    // The live copy is the v1 tag deployed to Vercel as its own project, mark-aukay-v1.
    links: [
      { label: 'Visit the live site', href: 'https://mark-aukay-v1.vercel.app/' },
      {
        label: 'See the code',
        href: 'https://github.com/kevinaukay2000-lgtm/kevinaukay2000-lgtm.github.io/tree/v1',
      },
    ],
  },
];

export const projects = all.filter((p) => p.show);
