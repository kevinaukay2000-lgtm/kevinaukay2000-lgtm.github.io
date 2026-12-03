import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { stackCount } from '../data/stack';
import { Odometer } from '../components/Odometer';
import { Showcase } from '../components/Showcase';
import { ease } from '../components/ui';

const stats = [
  { label: 'Projects shipped', value: projects.length },
  { label: 'Technologies', value: stackCount },
];

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="px-5 pt-12 pb-16 sm:px-8 md:pt-20 md:pb-24 lg:px-14 lg:pt-24">
      <motion.div
        className="mx-auto max-w-5xl"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.09 } } }}
      >
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <div>
            <motion.p variants={item} className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-accent uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {profile.role}
            </motion.p>
            <motion.h1
              variants={item}
              id="hero-title"
              className="mt-5 font-display text-[clamp(2.4rem,5.2vw,3.6rem)] leading-[1.02] font-semibold tracking-tight text-balance text-fg"
            >
              I help businesses win <span className="underline-accent">more clients</span> and do less busywork
              <span className="text-accent">.</span>
            </motion.h1>
            <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Websites, AI workflow automation and advertising, from a designer-developer in {profile.city}.
            </motion.p>
            <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
              <a
                href="#work"
                className="pressable group inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-fg hover:opacity-90"
              >
                See the work
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#contact"
                className="card-edge pressable inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-5 py-3 text-sm font-semibold text-fg hover:border-accent/50 hover:text-accent"
              >
                Let's talk
              </a>
            </motion.div>
          </div>

          <motion.div variants={item}>
            <Showcase />
          </motion.div>
        </div>

        <motion.dl variants={item} className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <div className="grid content-start gap-3 bg-canvas-2 p-5 sm:col-span-2 sm:grid-cols-2">
            <dt className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase sm:col-span-2">Currently</dt>
            {profile.current.map((c) => (
              <dd key={c.role}>
                <span className="block text-sm font-semibold text-fg">{c.role}</span>
                <span className="block text-[13px] text-muted">{c.org}</span>
              </dd>
            ))}
          </div>
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col justify-between gap-4 bg-canvas-2 p-5">
              <dt className="font-mono text-[10px] tracking-[0.2em] text-faint uppercase">{s.label}</dt>
              <dd className="font-display text-5xl font-semibold tracking-tight text-fg">
                <Odometer value={s.value} />
              </dd>
            </div>
          ))}
        </motion.dl>
      </motion.div>
    </section>
  );
}
