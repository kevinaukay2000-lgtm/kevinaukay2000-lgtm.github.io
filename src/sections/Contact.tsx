import { useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Mail, MapPin, Send } from 'lucide-react';
import { profile, socials } from '../data/profile';
import { LIMITS, formDirect, sendMessage } from '../lib/contact';
import { SocialGlyph } from '../components/icons';
import { Reveal, Section } from '../components/ui';

const field =
  'w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-[15px] text-fg placeholder:text-faint transition-colors focus:border-accent/60 focus:outline-none';

function Field({ id, label, required, children }: { id: string; label: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-mono text-[11px] tracking-[0.15em] text-faint uppercase">
        {label}
        {required && <span className="ml-1 text-accent">*</span>}
      </label>
      {children}
    </div>
  );
}

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';

export function Contact() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [length, setLength] = useState(0);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    setError('');
    try {
      const result = await sendMessage({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        subject: String(data.get('subject') ?? ''),
        message: String(data.get('message') ?? ''),
        botcheck: data.get('botcheck') === 'on',
      });
      if (result === 'sent') {
        form.reset();
        setLength(0);
      }
      setStatus(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The message could not be sent.');
      setStatus('error');
    }
  };

  const nearLimit = length > LIMITS.message * 0.9;

  return (
    <Section
      id="contact"
      eyebrow="Get in touch"
      title={
        <>
          Have a project in mind? <span className="text-accent">Let's build it.</span>
        </>
      }
      intro="Tell me about your business and what you need. I'll reply with a few questions and the next steps."
    >
      <div className="grid gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
        <Reveal>
          <ul className="space-y-3">
            <li>
              <a href={`mailto:${profile.email}`} className="group flex items-center gap-3 text-fg-2 hover:text-accent">
                <span className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted group-hover:border-accent/50 group-hover:text-accent">
                  <Mail size={16} aria-hidden="true" />
                </span>
                <span className="text-sm break-all">{profile.email}</span>
              </a>
            </li>
            <li className="flex items-center gap-3 text-fg-2">
              <span className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted">
                <MapPin size={16} aria-hidden="true" />
              </span>
              <span className="text-sm">{profile.location}</span>
            </li>
          </ul>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Profiles">
            {socials
              .filter((s) => s.icon !== 'mail')
              .map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex items-center gap-2 rounded-lg border border-line px-3.5 py-2 text-sm text-fg-2 hover:border-accent/50 hover:text-accent"
                  >
                    <SocialGlyph icon={s.icon} size={14} /> {s.label}
                  </a>
                </li>
              ))}
          </ul>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="card-edge rounded-2xl border border-line bg-canvas-2 p-5 md:p-6">
            <AnimatePresence mode="wait">
              {status === 'sent' || status === 'mailto' ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-start gap-4 py-6"
                  role="status"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-fg">
                    <Check size={20} aria-hidden="true" />
                  </span>
                  <p className="font-display text-xl font-semibold text-fg">
                    {status === 'sent' ? 'Message sent. Thank you!' : 'Your email app should be open now.'}
                  </p>
                  <p className="text-sm text-muted">
                    {status === 'sent'
                      ? "I'll reply to the address you gave with a few questions and the next steps."
                      : `If nothing opened, email me at ${profile.email}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="pressable rounded-lg border border-line px-3.5 py-2 text-sm font-semibold text-fg hover:border-accent/50 hover:text-accent"
                  >
                    Write another
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={submit}
                  className="flex flex-col gap-5"
                >
                  {/* Bots tick this; people never see it. */}
                  <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label="Name" required>
                      <input id="name" name="name" required maxLength={LIMITS.name} autoComplete="name" className={field} />
                    </Field>
                    <Field id="email" label="Email" required>
                      <input id="email" name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" className={field} />
                    </Field>
                  </div>
                  <Field id="subject" label="Subject">
                    <input id="subject" name="subject" maxLength={LIMITS.subject} placeholder="A website for my business" className={field} />
                  </Field>
                  <Field id="message" label="Message" required>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      maxLength={LIMITS.message}
                      onChange={(e) => setLength(e.target.value.length)}
                      placeholder="What does your business do, and what should the site do for it?"
                      aria-describedby="message-count"
                      className={`${field} resize-y`}
                    />
                    <p id="message-count" className={`mt-1.5 text-right font-mono text-[11px] ${nearLimit ? 'text-accent' : 'text-faint'}`}>
                      {length.toLocaleString()}/{LIMITS.message.toLocaleString()}
                    </p>
                  </Field>
                  {status === 'error' && (
                    <p role="alert" className="rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm text-accent">
                      {error}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[13px] text-faint">
                      {formDirect ? 'Replies go to the address you enter.' : 'Sends through your email app.'}
                    </p>
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="pressable inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-fg hover:opacity-90 disabled:opacity-60"
                    >
                      {status === 'sending' ? 'Sending…' : 'Send message'} <Send size={15} aria-hidden="true" />
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
