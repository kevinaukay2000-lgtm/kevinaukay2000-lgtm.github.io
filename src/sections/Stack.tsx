import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { stack, stackCount } from '../data/stack';
import { Reveal, Section, ease } from '../components/ui';
import { TechLogo } from '../components/TechLogo';

export function Stack() {
  const [filter, setFilter] = useState('All');
  const groups = filter === 'All' ? stack : stack.filter((g) => g.category === filter);

  return (
    <Section id="stack" eyebrow="Technical stack" title="What I build with." intro="The languages, tools and skills I use day to day.">
      <Reveal>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {['All', ...stack.map((g) => g.category)].map((c) => {
            const on = filter === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(c)}
                className={`pressable rounded-full border px-3.5 py-1.5 text-[13px] ${
                  on ? 'border-accent/40 bg-accent-soft text-accent' : 'border-line text-muted hover:border-accent/30 hover:text-fg'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </Reveal>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {groups.map((g) => (
            <motion.div
              key={g.category}
              layout
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease }}
              className="rounded-2xl border border-line bg-canvas-2 p-5"
            >
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-faint uppercase">{g.category}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="group inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-fg-2 transition-colors hover:border-accent/40"
                  >
                    <TechLogo name={item} size={15} className="shrink-0 text-muted transition-colors group-hover:text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <p className="mt-6 font-mono text-[11px] text-faint">
        {stackCount} entries across {stack.length} categories
      </p>
    </Section>
  );
}
