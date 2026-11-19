/**
 * Project content: the one file to edit when you add, remove or reorder work.
 * The layout reads this list; you never need to touch the HTML for a project.
 *
 * Every project follows the same outcome-first format:
 *   outcome → result → problem → built → how → stack → visual → links
 *
 * Any text written as "[TODO: ...]" shows on the page as a highlighted marker,
 * so unfinished content can't ship unnoticed. `npm run build` also counts them.
 *
 * Fields
 *   show      set to false to hide a project without deleting it
 *   logo      optional: path to the project's logo, shown beside its name
 *   outcome   one line: the result this project delivered (shown as the headline)
 *   result    optional: a real number or proof point, shown in the accent color
 *   visual    { type: 'devices', desktop, mobile }  or  { type: 'gallery', items }
 *             images live in /public/images, so paths start with /images/...
 *             use WebP for real screenshots: desktop 1200×750, phone 400×866
 *             (they display at about 550px and 160px wide, so this covers 2x screens)
 *   links     { label, href }. An empty href shows a TODO marker instead of a link.
 */

export const projects = [
  {
    id: 'gideons-photography',
    show: true,
    name: "Gideon's Photography",
    logo: '/images/gideons-logo.svg',
    type: 'Client work',
    detail: 'Puerto Princesa City',
    outcome:
      'A photography business now has a portfolio they update themselves, with no developer needed.',
    // Check this matches the real story before you launch.
    problem:
      "Gideon's best photos lived in Facebook albums, mixed in with everything else on the page. New clients had no single place to see the work.",
    built: [
      'Albums imported from the studio’s Facebook page, sorted by weddings, debuts, birthdays and more',
      'A films page for same-day-edit videos, added by pasting a YouTube or Facebook link',
      'A private admin area to upload albums, change categories and add films',
    ],
    how: 'Next.js builds the pages and Supabase stores the albums, photos and films, so there is no server to maintain. Photos are compressed in the browser before upload, and a 3D logo made with Three.js greets visitors.',
    stack: ['Next.js', 'Supabase', 'Three.js', 'Netlify'],
    visual: {
      type: 'devices',
      // The live home page.
      desktop: {
        src: '/images/gideons-desktop.webp',
        alt: "Gideon's Photography home page in a desktop browser: the headline, a strip of client photos and the logo",
        width: 1200,
        height: 750,
      },
      mobile: {
        src: '/images/gideons-mobile.webp',
        alt: "Gideon's Photography home page on a phone",
        width: 400,
        height: 866,
      },
    },
    // The code is in a private GitHub repository, so it is not linked here.
    links: [{ label: 'Visit the live site', href: 'https://gideons-photography.netlify.app/' }],
  },

  {
    id: 'duely-noted',
    show: true,
    name: 'Duely Noted',
    logo: '/images/duely-logo.svg',
    type: 'Product',
    detail: 'Web and Android',
    outcome:
      'Students get one place for every assignment and deadline, on the web and as an Android app that works offline.',
    problem:
      'Students track deadlines across class group chats, notebooks and memory. Something always slips.',
    built: [
      'A dashboard with task counts, today’s progress, a day streak and a 7-day chart',
      'Search, filters and sorting by deadline, priority or subject',
      'A focus timer, custom subjects, and light and dark themes',
    ],
    how: 'React 19 and Vite run it in the browser, and Capacitor turns the same code into the Android app. Everything is saved on the device, so it works offline with no account or server.',
    stack: ['React 19', 'Vite', 'Capacitor (Android)', 'localStorage'],
    visual: {
      type: 'devices',
      // Home screen, shown with example tasks.
      desktop: {
        src: '/images/duely-desktop.webp',
        alt: 'Duely Noted home dashboard in a desktop browser, with task counts, a streak and upcoming deadlines',
        width: 1200,
        height: 750,
      },
      mobile: {
        src: '/images/duely-mobile.webp',
        alt: 'Duely Noted home dashboard on a phone',
        width: 400,
        height: 866,
      },
    },
    links: [
      { label: 'Try the web app', href: 'https://kevinaukay2000-lgtm.github.io/duely-noted/' },
      {
        label: 'Download for Android',
        href: 'https://github.com/kevinaukay2000-lgtm/duely-noted/raw/main/release/duely-noted.apk',
      },
      { label: 'See the code on GitHub', href: 'https://github.com/kevinaukay2000-lgtm/duely-noted' },
    ],
  },
];
