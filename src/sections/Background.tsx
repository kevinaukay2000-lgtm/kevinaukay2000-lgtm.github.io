import { ArrowUpRight, Award, GraduationCap } from 'lucide-react';
import { certificates, education, outside } from '../data/profile';
import { Reveal, Section, T } from '../components/ui';

export function Background() {
  // Certificates are grouped by issuer, like a shelf of badges.
  const issuers = [...new Set(certificates.map((c) => c.issuer))];

  return (
    <Section id="background" eyebrow="Background" title="Education.">
      <div className="space-y-4">
        {education.map((e) => (
          <Reveal key={e.school}>
            <div className="card-edge grid gap-4 rounded-2xl border border-line bg-canvas-2 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
              <span className="grid h-11 w-11 place-items-center rounded-lg border border-accent/25 bg-accent-soft text-accent">
                <GraduationCap size={20} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-fg">{e.school}</h3>
                <p className="mt-0.5 text-sm text-fg-2">
                  <T>{e.program}</T>
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  {e.status} · {e.place}
                </p>
              </div>
              <p className="font-mono text-[11px] tracking-[0.15em] text-accent uppercase">
                <T>{e.years}</T>
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      {certificates.length > 0 && (
        <Reveal className="mt-12">
          <h3 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg">
            <Award size={18} aria-hidden="true" className="text-accent" /> Certificates
          </h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {issuers.map((issuer) => (
              <div key={issuer} className="rounded-2xl border border-line bg-canvas-2 p-5">
                <p className="font-mono text-[11px] tracking-[0.18em] text-faint uppercase">{issuer}</p>
                <ul className="mt-3 space-y-2">
                  {certificates
                    .filter((c) => c.issuer === issuer)
                    .map((c) => (
                      <li key={c.name} className="text-sm text-fg-2">
                        {c.href ? (
                          <a
                            href={c.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-accent"
                          >
                            {c.name} <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        ) : (
                          c.name
                        )}
                        {c.year && <span className="ml-2 font-mono text-[11px] text-faint">{c.year}</span>}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      <Reveal className="mt-12">
        <div className="rounded-2xl border border-dashed border-line p-6">
          <h3 className="font-mono text-[11px] tracking-[0.2em] text-faint uppercase">Outside the code</h3>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-fg-2">
            <T>{outside}</T>
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
