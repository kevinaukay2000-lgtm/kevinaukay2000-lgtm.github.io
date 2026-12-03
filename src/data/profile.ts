/**
 * Everything about you that isn't a project, a skill or a job:
 * name, links, the About card, school, certificates and the "outside the code" note.
 *
 * Any text written as "[TODO: ...]" shows on the page as a highlighted marker,
 * and `npm run build` counts how many are left.
 */

export const profile = {
  name: 'Mark Aukay',
  initials: 'MA',
  role: 'Web · AI automation · Ads',
  tagline: "Designer's eye, developer's hands.",
  location: 'Puerto Princesa City, Palawan, Philippines',
  city: 'Puerto Princesa City, Palawan',
  email: 'kevinaukay2000@gmail.com',
  site: 'https://kevinaukay2000-lgtm.github.io/',
  resume: '/resume/Mark-Aukay-Resume.pdf',
  resumeFile: 'Mark-Aukay-Resume.pdf',
  portrait: {
    src: '/images/mark-portrait-800.webp',
    srcSet: '/images/mark-portrait-400.webp 400w, /images/mark-portrait-800.webp 800w',
    alt: 'Portrait of Mark Aukay in a black suit and tie',
    width: 800,
    height: 1000,
  },
  /** Shown in the hero under "Currently". */
  current: [
    { role: 'Freelance developer', org: 'Websites, AI automation & ads' },
    { role: 'Undergraduate', org: 'Fullbright College, Inc.' },
  ],
};

export type SocialIcon = 'github' | 'linkedin' | 'upwork' | 'mail';

export const socials: { label: string; href: string; icon: SocialIcon }[] = [
  { label: 'GitHub', href: 'https://github.com/kevinaukay2000-lgtm', icon: 'github' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mark-aukay/', icon: 'linkedin' },
  { label: 'Upwork', href: 'https://www.upwork.com/freelancers/~016edca5bcf0916879', icon: 'upwork' },
  { label: 'Email', href: 'mailto:kevinaukay2000@gmail.com', icon: 'mail' },
  // Facebook: add { label: 'Facebook', href: 'https://...', icon: 'mail' } once you have a page.
];

export const about = {
  paragraphs: [
    "I'm Mark Aukay, a web and frontend developer in Puerto Princesa City, Palawan, and an undergraduate at Fullbright College, Inc. I started in graphic design and video editing, so I care how a site looks as much as how it works.",
    'Now I help small businesses grow on three fronts: websites that turn visitors into clients, AI automations that take repetitive work off their hands, and ads that bring the right people in. As a former Student Organization Chairman, I learned to lead a team and deliver what I promise.',
  ],
  facts: [
    { label: 'role', value: 'Freelance developer' },
    { label: 'focus', value: 'Websites, AI workflow automation, advertising' },
    { label: 'stack', value: 'React · TypeScript · Python · Supabase' },
    { label: 'school', value: 'Fullbright College, Inc. (undergraduate)' },
    { label: 'location', value: 'Puerto Princesa City, Palawan' },
    { label: 'background', value: 'Graphic design and video editing' },
    { label: 'leadership', value: 'Former Student Organization Chairman' },
    { label: 'languages', value: 'English, Filipino' },
  ],
};

export type Education = {
  school: string;
  program: string;
  status: string;
  years: string;
  place: string;
};

export const education: Education[] = [
  {
    school: 'Fullbright College, Inc.',
    program: '[TODO: your degree, e.g. Bachelor of Science in Information Technology]',
    status: 'Undergraduate',
    years: '[TODO: start year] – present',
    place: 'Puerto Princesa City, Palawan',
  },
];

export type Certificate = {
  issuer: string;
  name: string;
  /** Link to the certificate or its verification page. */
  href?: string;
  year?: string;
};

/**
 * Certificates. The whole block stays hidden while this list is empty.
 * Add one per finished course, for example:
 *   { issuer: 'freeCodeCamp', name: 'Responsive Web Design', href: 'https://www.freecodecamp.org/certification/...', year: '2027' },
 */
export const certificates: Certificate[] = [];

export const outside =
  "When I'm not building sites, I'm usually designing graphics or editing video, the work I started in before I ever wrote code. [TODO: one line on what you do to switch off, e.g. games, sports, music or time with family]";
