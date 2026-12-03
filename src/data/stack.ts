/** The tools you work with, by category. The page counts the entries for you. */

export const stack: { category: string; items: string[] }[] = [
  { category: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'Java', 'HTML', 'CSS'] },
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'Motion', 'Three.js', 'Anime.js'],
  },
  { category: 'Backend & data', items: ['Node.js', 'Supabase', 'localStorage'] },
  { category: 'Mobile', items: ['Capacitor (Android)'] },
  { category: 'Hosting & tooling', items: ['Git', 'GitHub', 'GitHub Actions', 'GitHub Pages', 'Netlify'] },
  { category: 'Design', items: ['Graphic design', 'Video editing'] },
  // Add the automation and ad tools you use (n8n, Make, Zapier, Meta Ads, Google Ads...)
  // and give each a logo in src/components/TechLogo.tsx.
  { category: 'AI & automation', items: ['Claude Code'] },
  { category: 'IT support', items: ['Setup and troubleshooting'] },
];

export const stackCount = stack.reduce((n, group) => n + group.items.length, 0);
