import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { projects } from '../data/projects';

const SECONDS = 4.5;

const frames = projects
  .map((p) => ({ project: p, shot: p.images.find((i) => !i.phone) ?? p.images[0] }))
  .filter((f) => f.shot);

/**
 * The hero's moving picture: a short reel of the work that cycles on its own.
 * It starts paused for visitors who prefer reduced motion, and can always be paused.
 */
export function Showcase() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(!reduce);

  useEffect(() => {
    if (!playing || frames.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % frames.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [playing, index]);

  if (!frames.length) return null;
  const { project, shot } = frames[index];

  return (
    <figure className="card-edge relative overflow-hidden rounded-2xl border border-line bg-canvas-2">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-surface-2" />
          <span className="h-2.5 w-2.5 rounded-full bg-surface-2" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
        </span>
        <span className="truncate font-mono text-[11px] text-faint">
          {String(index + 1).padStart(2, '0')}/{String(frames.length).padStart(2, '0')} · {project.name}
        </span>
        {frames.length > 1 && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause the work reel' : 'Play the work reel'}
            className="pressable ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-muted hover:border-accent/50 hover:text-accent"
          >
            {playing ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
          </button>
        )}
      </div>

      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        <AnimatePresence initial={false}>
          <motion.img
            key={shot.src}
            src={shot.src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        </AnimatePresence>
      </div>

      <figcaption className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
        <span className="truncate font-mono text-[11px] tracking-wide text-muted">{project.category}</span>
        <span className="flex gap-1.5" aria-hidden="true">
          {frames.map((f, i) => (
            <span key={f.shot.src} className="relative h-1 w-6 overflow-hidden rounded-full bg-surface-2">
              {i === index && (
                <motion.span
                  key={`${index}-${playing}`}
                  className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-accent"
                  initial={{ scaleX: playing ? 0 : 1 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: playing ? SECONDS : 0, ease: 'linear' }}
                />
              )}
              {i < index && <span className="absolute inset-0 rounded-full bg-accent/40" />}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
