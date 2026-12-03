import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { projects, type Project } from '../data/projects';
import { ProjectModal } from '../components/ProjectModal';
import { Section, T, ease } from '../components/ui';

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'client', label: 'Client work' },
  { id: 'personal', label: 'Personal' },
] as const;

type Tab = (typeof tabs)[number]['id'];

export function Work() {
  const [tab, setTab] = useState<Tab>('all');
  const [open, setOpen] = useState<Project | null>(null);
  const shown = tab === 'all' ? projects : projects.filter((p) => p.group === tab);
  const countOf = (t: Tab) => (t === 'all' ? projects.length : projects.filter((p) => p.group === t).length);

  return (
    <Section
      id="work"
      eyebrow="Selected work"
      title="Things I've built."
      intro="A real system for a local business, an app built from scratch, and the site before this one. Open any of them for the full story."
    >
      <div role="tablist" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const on = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.id)}
              className={`pressable relative rounded-lg px-3.5 py-2 font-mono text-xs tracking-[0.1em] uppercase ${
                on ? 'text-accent' : 'text-muted hover:text-fg'
              }`}
            >
              {on && (
                <motion.span
                  layoutId="work-tab"
                  className="absolute inset-0 rounded-lg border border-accent/30 bg-accent-soft"
                  transition={{ duration: 0.3, ease }}
                />
              )}
              <span className="relative">
                {t.label} <span className="text-faint">{countOf(t.id)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="grid gap-5 sm:grid-cols-2">
        {shown.map((p, i) => (
          <motion.li key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.05, ease }}>
            <button
              type="button"
              onClick={() => setOpen(p)}
              aria-label={`${p.name}: ${p.title}. Open details`}
              className="card-edge group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 text-left transition-colors hover:border-accent/40"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-surface">
                <img
                  src={p.images[0].src}
                  alt=""
                  width={p.images[0].width}
                  height={p.images[0].height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">{p.category}</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-fg">{p.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  <T>{p.summary}</T>
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] text-fg-2 uppercase group-hover:text-accent">
                  View project <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </div>
            </button>
          </motion.li>
        ))}
      </motion.ul>

      <ProjectModal project={open} onClose={() => setOpen(null)} />
    </Section>
  );
}
