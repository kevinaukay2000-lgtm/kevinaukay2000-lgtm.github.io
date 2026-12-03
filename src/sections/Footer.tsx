import { ArrowUp } from 'lucide-react';
import { profile } from '../data/profile';

export function Footer() {
  return (
    <footer className="border-t border-line px-5 py-8 sm:px-8 lg:px-14">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-[13px] text-faint">
        <p>
          © {new Date().getFullYear()} {profile.name} · {profile.city}
        </p>
        <p className="font-mono text-[11px]">Built with React, Tailwind CSS and Motion</p>
        <a href="#top" className="inline-flex items-center gap-1.5 hover:text-accent">
          Back to top <ArrowUp size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
