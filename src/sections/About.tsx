import { FileText, MapPin } from 'lucide-react';
import { about, profile } from '../data/profile';
import { Reveal, Section, T } from '../components/ui';

export function About({ onResume }: { onResume: () => void }) {
  return (
    <Section id="about" eyebrow="Who I am" title="About me.">
      <div className="grid gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
        <Reveal>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <img
              src={profile.portrait.src}
              srcSet={profile.portrait.srcSet}
              sizes="(min-width: 768px) 380px, calc(100vw - 40px)"
              alt={profile.portrait.alt}
              width={profile.portrait.width}
              height={profile.portrait.height}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg font-semibold text-fg">{profile.name}</p>
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <MapPin size={14} aria-hidden="true" /> {profile.location}
              </p>
            </div>
            <button
              type="button"
              onClick={onResume}
              className="pressable inline-flex items-center gap-2 rounded-lg border border-line px-3.5 py-2 text-sm font-semibold text-fg hover:border-accent/50 hover:text-accent"
            >
              <FileText size={15} aria-hidden="true" /> Résumé
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="space-y-4 text-[17px] leading-relaxed text-fg-2">
            {about.paragraphs.map((p) => (
              <p key={p}>
                <T>{p}</T>
              </p>
            ))}
          </div>

          <dl className="mt-8 overflow-hidden rounded-2xl border border-line bg-canvas-2">
            {about.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line px-5 py-3 last:border-b-0">
                <dt className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase">{f.label}</dt>
                <dd className="text-sm text-fg-2">
                  <T>{f.value}</T>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}
