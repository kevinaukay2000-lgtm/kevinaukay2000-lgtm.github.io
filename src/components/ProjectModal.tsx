import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Project } from '../data/projects';
import { Diagram } from './Diagram';
import { useModal } from './useModal';
import { Chip, T, ease } from './ui';

type Slide = { kind: 'shot'; src: string; alt: string; phone?: boolean } | { kind: 'diagram' };

/** Screenshots first, then the how-it-works diagram. Arrow keys move between them. */
function Carousel({ project }: { project: Project }) {
  const slides: Slide[] = [
    ...project.images.map((i) => ({ kind: 'shot' as const, src: i.src, alt: i.alt, phone: i.phone })),
    { kind: 'diagram' },
  ];
  const [n, setN] = useState(0);
  const count = slides.length;
  const go = useCallback((d: number) => setN((x) => (x + d + count) % count), [count]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const slide = slides[n];

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
        <div className="relative aspect-[16/10]">
          <AnimatePresence initial={false} mode="wait">
            {slide.kind === 'diagram' ? (
              <motion.div
                key="diagram"
                role="img"
                aria-label={`How ${project.name} works: ${project.diagram.lanes.map((l) => l.join(' to ')).join('; ')}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0 overflow-y-auto"
              >
                <Diagram diagram={project.diagram} />
              </motion.div>
            ) : (
              <motion.img
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className={`absolute inset-0 h-full w-full ${slide.phone ? 'object-contain py-3' : 'object-cover object-top'}`}
              />
            )}
          </AnimatePresence>
        </div>
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous picture"
              className="pressable absolute top-1/2 left-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-canvas/80 text-muted backdrop-blur-sm hover:border-accent/50 hover:text-accent"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next picture"
              className="pressable absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-canvas/80 text-muted backdrop-blur-sm hover:border-accent/50 hover:text-accent"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <span className="absolute right-3 bottom-3 rounded-md border border-line bg-canvas/85 px-2 py-1 font-mono text-[10px] text-muted backdrop-blur-sm">
              {n + 1} / {count}
            </span>
          </>
        )}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {slides.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setN(i)}
            aria-label={s.kind === 'diagram' ? 'Show the diagram' : `Show picture ${i + 1}`}
            aria-current={i === n ? 'true' : undefined}
            className={`h-12 w-20 shrink-0 overflow-hidden rounded-lg border transition-colors ${
              i === n ? 'border-accent' : 'border-line opacity-60 hover:opacity-100'
            }`}
          >
            {s.kind === 'diagram' ? (
              <span className="flex h-full w-full items-center justify-center bg-accent-soft font-mono text-[9px] tracking-[0.15em] text-accent uppercase">
                How
              </span>
            ) : (
              <img src={s.src} alt="" className={`h-full w-full ${s.phone ? 'object-contain' : 'object-cover object-top'}`} />
            )}
          </button>
        ))}
      </div>
      {project.withheld && (
        <p className="mt-3 font-mono text-[10px] leading-relaxed text-faint">
          Stock photo: the real screens belong to the client.
        </p>
      )}
    </div>
  );
}

export function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useModal<HTMLDivElement>(project !== null, onClose);

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-canvas/85 p-4 backdrop-blur-sm md:items-center md:p-8"
        >
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-title"
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-canvas-2 shadow-2xl outline-none"
          >
            <div className="flex items-start gap-4 border-b border-line p-4 md:p-5">
              <div className="min-w-0">
                <span className="inline-block rounded-full border border-accent/30 bg-accent-soft px-3 py-1 font-mono text-[10px] tracking-[0.15em] text-accent uppercase">
                  {project.category}
                </span>
                <h2 id="project-title" className="mt-2.5 font-display text-lg font-bold tracking-tight text-fg md:text-xl">
                  {project.name}
                  <span className="font-medium text-muted"> · {project.title}</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project"
                className="pressable ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted hover:border-accent/50 hover:text-accent"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-6 p-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:p-6">
              <Carousel key={project.id} project={project} />

              <div className="min-w-0 space-y-5 md:max-h-[62vh] md:overflow-y-auto md:pr-1">
                <p className="text-[15px] leading-relaxed text-fg-2">
                  <T>{project.summary}</T>
                </p>
                {project.problem && (
                  <div>
                    <h3 className="font-mono text-[11px] tracking-[0.15em] text-faint uppercase">The problem</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      <T>{project.problem}</T>
                    </p>
                  </div>
                )}
                <div>
                  <h3 className="font-mono text-[11px] tracking-[0.15em] text-faint uppercase">What I built</h3>
                  <ol className="mt-2 space-y-2">
                    {project.points.map((point, i) => (
                      <li
                        key={i}
                        className="flex gap-3 rounded-lg border border-line bg-canvas px-3 py-2.5 text-[13px] leading-relaxed text-muted"
                      >
                        <span className="font-mono text-accent">{String(i + 1).padStart(2, '0')}</span>
                        <span>
                          <T>{point}</T>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
                {project.result && (
                  <p className="rounded-lg border border-accent/30 bg-accent-soft px-3 py-2.5 text-sm font-medium text-accent">
                    <T>{project.result}</T>
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <Chip key={t} name={t} />
                  ))}
                </div>
                {project.links.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.links.map((link, i) =>
                      link.href ? (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={
                            i === 0
                              ? 'pressable inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg hover:opacity-90'
                              : 'card-edge pressable inline-flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-4 py-2.5 text-sm font-semibold text-fg hover:border-accent/50 hover:text-accent'
                          }
                        >
                          {link.label} <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      ) : (
                        <mark key={link.label} className="todo text-sm">
                          [TODO: link for “{link.label}”]
                        </mark>
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
