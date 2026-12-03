import {
  siCapacitor,
  siClaude,
  siCss,
  siGit,
  siGithub,
  siGithubactions,
  siGithubpages,
  siHtml5,
  siJavascript,
  siNetlify,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPython,
  siReact,
  siReactrouter,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVite,
  siWebgl,
  type SimpleIcon,
} from 'simple-icons';
import { Clapperboard, Code2, HardDrive, Palette, Sparkles, Wand2, Wrench, type LucideIcon } from 'lucide-react';

// Free brand logos from Simple Icons (CC0). Shown in one color so the page stays calm.
const brands: Record<string, SimpleIcon> = {
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  Python: siPython,
  Java: siOpenjdk,
  HTML: siHtml5,
  CSS: siCss,
  React: siReact,
  'React 19': siReact,
  'React Router': siReactrouter,
  'Next.js': siNextdotjs,
  Vite: siVite,
  'Tailwind CSS': siTailwindcss,
  'Three.js': siThreedotjs,
  GLSL: siWebgl,
  'Node.js': siNodedotjs,
  Supabase: siSupabase,
  Capacitor: siCapacitor,
  'Capacitor (Android)': siCapacitor,
  Git: siGit,
  GitHub: siGithub,
  'GitHub Actions': siGithubactions,
  'GitHub Pages': siGithubpages,
  Netlify: siNetlify,
  'Claude Code': siClaude,
};

// No brand logo exists for these, so a plain icon stands in.
const generic: Record<string, LucideIcon> = {
  Motion: Sparkles,
  'Anime.js': Wand2,
  localStorage: HardDrive,
  'Graphic design': Palette,
  'Video editing': Clapperboard,
  'Setup and troubleshooting': Wrench,
};

export function TechLogo({ name, size = 14, className }: { name: string; size?: number; className?: string }) {
  const brand = brands[name];
  if (brand) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
        <path d={brand.path} />
      </svg>
    );
  }
  const Icon = generic[name] ?? Code2;
  return <Icon size={size} aria-hidden="true" className={className} />;
}
