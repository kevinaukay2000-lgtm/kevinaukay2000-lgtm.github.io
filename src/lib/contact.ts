import { profile } from '../data/profile';

/**
 * The contact form. With a Web3Forms key (see .env.example), messages arrive in your inbox
 * straight from the page. Without one, the form opens the visitor's email app, filled in.
 */

const KEY = import.meta.env.VITE_WEB3FORMS_KEY;

export const formDirect = Boolean(KEY);

export const LIMITS = { name: 100, email: 200, subject: 150, message: 5000 } as const;

export type Message = { name: string; email: string; subject: string; message: string; botcheck: boolean };

export async function sendMessage(m: Message): Promise<'sent' | 'mailto'> {
  // The hidden "botcheck" box is only ever ticked by bots. Pretend it worked.
  if (m.botcheck) return 'sent';

  const subject = m.subject.trim() || `Project inquiry from ${m.name.trim()}`;

  if (!KEY) {
    const body = `${m.message.trim()}\n\n${m.name.trim()}\n${m.email.trim()}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return 'mailto';
  }

  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: KEY,
      subject,
      from_name: 'Portfolio contact form',
      name: m.name.trim(),
      email: m.email.trim(),
      message: m.message.trim(),
    }),
  });
  const data: { success?: boolean; message?: string } = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || 'The message could not be sent. Try email instead.');
  return 'sent';
}
