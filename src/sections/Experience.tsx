import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { experience } from '../data/experience';
import { Reveal, Section, T, ease } from '../components/ui';

export function Experience() {
  const [n, setN] = useState(0);
  const job = experience[n];
  const total = experience.length;
  const tabs = total > 1;

  return (
    <Section id="experience" eyebrow="Where I've worked" title="Experience.">
      <Reveal>
        <div className={tabs ? 'grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-10' : ''}>
          {/* With one job there is nothing to switch between, so the tab list is left out. */}
          {tabs && (
          <div role="tablist" aria-label="Roles" aria-orientation="vertical" className="flex gap-2 overflow-x-auto md:flex-col">
            {experience.map((j, i) => {
              const on = i === n;
              return (
                <button
                  key={j.role}
                  id={`job-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="job-panel"
                  onClick={() => setN(i)}
                  className={`pressable relative flex min-w-[13rem] items-center gap-3 rounded-lg border px-4 py-3 text-left md:min-w-0 ${
                    on ? 'border-accent/40 text-fg' : 'border-line text-muted hover:text-fg'
                  }`}
                >
                  {on && (
                    <motion.span layoutId="job-tab" className="absolute inset-0 rounded-lg bg-accent-soft" transition={{ duration: 0.3, ease }} />
                  )}
                  <span className={`relative font-mono text-xs ${on ? 'text-accent' : 'text-faint'}`}>
                    {String(total - i).padStart(2, '0')}
                  </span>
                  <span className="relative text-sm font-medium">{j.role}</span>
                </button>
              );
            })}
          </div>
          )}

          <div
            id="job-panel"
            role={tabs ? 'tabpanel' : undefined}
            aria-labelledby={tabs ? `job-tab-${n}` : undefined}
            className={tabs ? 'min-h-[16rem]' : ''}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={n}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease }}
              >
                <p className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                  <T>{job.start}</T> – <T>{job.end}</T>
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-fg">{job.role}</h3>
                <p className="mt-1 text-sm text-muted">
                  <T>{job.org}</T> · <T>{job.place}</T>
                </p>
                <ul className="mt-6 space-y-3">
                  {job.points.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-fg-2">
                      <span aria-hidden="true" className="mt-0.5 text-accent">
                        –
                      </span>
                      <span>
                        <T>{point}</T>
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
