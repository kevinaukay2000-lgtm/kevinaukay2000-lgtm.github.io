import { Fragment, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { TechLogo } from './TechLogo';

const TODO = /(\[TODO:[^\]]*\])/g;

/** Text that may hold [TODO: ...] markers. Markers render highlighted so they can't ship unnoticed. */
export function T({ children }: { children: string }) {
  const parts = children.split(TODO);
  if (parts.length === 1) return <>{children}</>;
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('[TODO:') ? (
          <mark key={i} className="todo" title="Fill this in before you launch">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export const ease = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its content in once, when it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.6, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Small mono label in the accent color, used above every heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">{children}</p>;
}

/** One page section: label, heading, optional intro, then content. */
export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line px-5 py-20 sm:px-8 md:py-28 lg:px-14">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2
            id={`${id}-title`}
            className="mt-3 max-w-3xl font-display text-3xl leading-tight font-semibold tracking-tight text-balance text-fg md:text-[2.6rem]"
          >
            {title}
          </h2>
          {intro && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">{intro}</p>}
        </Reveal>
        <div className="mt-10 md:mt-14">{children}</div>
      </div>
    </section>
  );
}

/** A small rounded tag for a tech name, with its logo. */
export function Chip({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] text-muted">
      <TechLogo name={name} size={12} className="shrink-0 text-faint" />
      {name}
    </span>
  );
}
