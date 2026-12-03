/**
 * The Poke counter. With Supabase set up (see supabase/pokes.sql and .env.example),
 * every visitor shares one count per month. Without it, each visitor sees only their own pokes.
 */

const URL_ = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const pokeShared = Boolean(URL_ && KEY);

/** Pokes per request are capped server-side too. */
export const MAX_BATCH = 50;

const month = () => new Date().toISOString().slice(0, 7); // UTC, same as the SQL function

const headers = (): Record<string, string> => ({
  apikey: KEY ?? '',
  Authorization: `Bearer ${KEY ?? ''}`,
  'Content-Type': 'application/json',
});

export async function readPokes(): Promise<number | null> {
  if (!pokeShared) return null;
  try {
    const res = await fetch(`${URL_}/rest/v1/pokes?month=eq.${month()}&select=count`, {
      headers: headers(),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const rows: { count: number }[] = await res.json();
    return rows[0]?.count ?? 0;
  } catch {
    return null;
  }
}

export async function sendPokes(by: number, keepalive = false): Promise<number | null> {
  if (!pokeShared || by < 1) return null;
  try {
    const res = await fetch(`${URL_}/rest/v1/rpc/poke`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ by_count: Math.min(by, MAX_BATCH) }),
      keepalive,
    });
    if (!res.ok) return null;
    return Number(await res.json());
  } catch {
    return null;
  }
}

const LOCAL_KEY = 'pokes-local';

export function readLocalPokes(): number {
  try {
    return Number(localStorage.getItem(LOCAL_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveLocalPokes(n: number) {
  try {
    localStorage.setItem(LOCAL_KEY, String(n));
  } catch {
    /* private mode: keep it in memory only */
  }
}
