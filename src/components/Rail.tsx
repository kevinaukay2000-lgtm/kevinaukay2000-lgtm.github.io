import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileText,
  FolderGit2,
  GraduationCap,
  History,
  Layers,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';
import { profile, socials } from '../data/profile';
import { SocialGlyph } from './icons';
import { Poke } from './Poke';
import { ThemeToggle } from './ThemeToggle';
import { ease } from './ui';

const nav: { name: string; href: string; Icon: LucideIcon }[] = [
  { name: 'Work', href: '#work', Icon: FolderGit2 },
  { name: 'Services', href: '#services', Icon: Sparkles },
  { name: 'About', href: '#about', Icon: User },
  { name: 'Experience', href: '#experience', Icon: History },
  { name: 'Stack', href: '#stack', Icon: Layers },
  { name: 'Background', href: '#background', Icon: GraduationCap },
  { name: 'Contact', href: '#contact', Icon: Mail },
];

const WIDE = '15rem';
const NARROW = '4.75rem';

/** Which section is on screen, so its nav link can light up. */
function useActiveSection() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const sections = nav
      .map((n) => document.querySelector<HTMLElement>(n.href))
      .filter((el): el is HTMLElement => el !== null);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = sections.find((s) => seen.get(s.id));
        setActive(first ? `#${first.id}` : '');
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return active;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#top" aria-label={`${profile.name}, home`} className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent font-display text-sm font-bold text-accent-fg">
        {profile.initials}
      </span>
      {!compact && <span className="font-display text-[15px] font-semibold tracking-tight text-fg">{profile.name}</span>}
    </a>
  );
}

function ResumeButton({ onClick, compact = false }: { onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Résumé"
      className={`pressable flex h-10 items-center gap-3 rounded-lg border border-line text-sm font-medium text-fg-2 hover:border-accent/50 hover:text-accent ${
        compact ? 'w-10 justify-center' : 'w-full px-3'
      }`}
    >
      <FileText size={16} aria-hidden="true" className="shrink-0" />
      {compact ? <span className="sr-only">Résumé</span> : 'Résumé'}
    </button>
  );
}

function SocialRow({ vertical = false }: { vertical?: boolean }) {
  return (
    <ul className={`flex gap-1 ${vertical ? 'flex-col items-center' : 'items-center'}`}>
      {socials.map((s) => {
        const external = !s.href.startsWith('mailto:');
        return (
          <li key={s.label}>
            <a
              href={s.href}
              aria-label={s.label}
              title={s.label}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="pressable grid h-9 w-9 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-accent"
            >
              <SocialGlyph icon={s.icon} size={15} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Desktop: a fixed side rail that collapses to icons. Phones: a top bar with a menu. */
export function Rail({ onResume }: { onResume: () => void }) {
  const [collapsed, setCollapsed] = useState(
    () => document.documentElement.style.getPropertyValue('--rail').trim() === NARROW,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    document.documentElement.style.setProperty('--rail', collapsed ? NARROW : WIDE);
    try {
      localStorage.setItem('rail-collapsed', collapsed ? '1' : '0');
    } catch {
      /* private mode */
    }
  }, [collapsed]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      {/* Desktop rail */}
      <aside
        aria-label="Site"
        className="fixed top-0 left-0 z-50 hidden h-dvh w-[var(--rail)] flex-col border-r border-line bg-canvas/70 backdrop-blur-md transition-[width] duration-300 motion-reduce:transition-none lg:flex"
      >
        <div className={`flex h-20 shrink-0 items-center ${collapsed ? 'justify-center' : 'justify-between px-5'}`}>
          {!collapsed && <Brand />}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            className="pressable grid h-9 w-9 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-accent"
          >
            {collapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}
          </button>
        </div>

        <nav aria-label="Sections" className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="flex flex-col gap-1">
            {nav.map(({ name, href, Icon }) => {
              const on = active === href;
              return (
                <li key={href}>
                  <a
                    href={href}
                    title={collapsed ? name : undefined}
                    aria-current={on ? 'location' : undefined}
                    className={`relative flex h-10 items-center gap-3 rounded-lg text-sm transition-colors ${
                      collapsed ? 'justify-center' : 'px-3'
                    } ${on ? 'text-accent' : 'text-muted hover:bg-surface-2 hover:text-fg'}`}
                  >
                    {on && (
                      <motion.span
                        layoutId="rail-active"
                        className="absolute inset-0 rounded-lg bg-accent-soft"
                        transition={{ duration: 0.3, ease }}
                      />
                    )}
                    <Icon size={17} aria-hidden="true" className="relative shrink-0" />
                    {collapsed ? <span className="sr-only">{name}</span> : <span className="relative">{name}</span>}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className={`mt-6 border-t border-line pt-5 ${collapsed ? 'flex flex-col items-center gap-3' : 'space-y-3'}`}>
            <ResumeButton onClick={onResume} compact={collapsed} />
            <SocialRow vertical={collapsed} />
          </div>
        </nav>

        <div className={`shrink-0 border-t border-line p-4 ${collapsed ? 'flex flex-col items-center gap-3' : 'space-y-4'}`}>
          <Poke compact={collapsed} />
          <div className={collapsed ? '' : 'flex items-center justify-between'}>
            {!collapsed && <span className="font-mono text-[10px] tracking-[0.15em] text-faint uppercase">Theme</span>}
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Phone and tablet top bar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8">
          <Brand />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="pressable flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-fg hover:border-accent/50"
            >
              {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
              Menu
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease }}
              className="overflow-hidden border-t border-line"
            >
              <nav aria-label="Sections" className="px-5 pt-3 pb-5 sm:px-8">
                <ul className="grid grid-cols-2 gap-1">
                  {nav.map(({ name, href, Icon }) => (
                    <li key={href}>
                      <a
                        href={href}
                        onClick={(e) => {
                          // Closing the menu cancels the browser's own jump, so scroll by hand.
                          e.preventDefault();
                          setMenuOpen(false);
                          history.pushState(null, '', href);
                          document.querySelector(href)?.scrollIntoView();
                        }}
                        className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm ${
                          active === href ? 'bg-accent-soft text-accent' : 'text-fg-2 hover:bg-surface-2'
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <div className="w-36">
                    <ResumeButton
                      onClick={() => {
                        setMenuOpen(false);
                        onResume();
                      }}
                    />
                  </div>
                  <SocialRow />
                </div>
                <div className="mt-4 border-t border-line pt-4">
                  <Poke />
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
