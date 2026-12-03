import { motion } from 'motion/react';
import { LayoutTemplate, Megaphone, Workflow, type LucideIcon } from 'lucide-react';
import { process, services, servicesTitle, type ServiceIcon } from '../data/services';
import { Reveal, Section, ease } from '../components/ui';

const icons: Record<ServiceIcon, LucideIcon> = {
  layout: LayoutTemplate,
  workflow: Workflow,
  megaphone: Megaphone,
};

export function Services() {
  return (
    <Section id="services" eyebrow="What I offer" title={servicesTitle}>
      <ul className="grid gap-4 md:grid-cols-3">
        {services.map((s, i) => {
          const Icon = icons[s.icon];
          return (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.06, ease }}
              className="card-edge flex h-full flex-col gap-4 rounded-2xl border border-line bg-canvas-2 p-5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-accent/25 bg-accent-soft text-accent">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-fg">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </motion.li>
          );
        })}
      </ul>

      <Reveal className="mt-14">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-fg">How I work.</h3>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {process.map((step, i) => (
            <li key={step.title} className="border-t border-line pt-4">
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
              <h4 className="mt-2 font-display text-lg font-semibold text-fg">{step.title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
