import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Hand } from 'lucide-react';
import { MAX_BATCH, pokeShared, readLocalPokes, readPokes, saveLocalPokes, sendPokes } from '../lib/poke';

const SEND_AFTER_MS = 700;

/** The one playful thing on the page: poke Mark. Clicks are batched before they are sent. */
export function Poke({ compact = false }: { compact?: boolean }) {
  const [count, setCount] = useState<number>(() => (pokeShared ? 0 : readLocalPokes()));
  const [bursts, setBursts] = useState<number[]>([]);
  const pending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const label = pokeShared ? 'Pokes this month' : 'Your pokes';

  useEffect(() => {
    if (!pokeShared) return;
    let alive = true;
    readPokes().then((n) => alive && n !== null && setCount(n));

    // Send whatever is still waiting when the visitor leaves.
    const flush = () => {
      if (pending.current > 0) {
        sendPokes(pending.current, true);
        pending.current = 0;
      }
    };
    window.addEventListener('pagehide', flush);
    return () => {
      alive = false;
      window.removeEventListener('pagehide', flush);
      clearTimeout(timer.current);
      flush();
    };
  }, []);

  const send = async () => {
    const by = pending.current;
    pending.current = 0;
    const total = await sendPokes(by);
    if (total !== null) setCount(total + pending.current);
  };

  const poke = () => {
    setCount((n) => {
      if (!pokeShared) saveLocalPokes(n + 1);
      return n + 1;
    });
    const id = Date.now() + Math.random();
    setBursts((b) => [...b.slice(-4), id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 700);

    if (!pokeShared) return;
    pending.current += 1;
    clearTimeout(timer.current);
    if (pending.current >= MAX_BATCH) send();
    else timer.current = setTimeout(send, SEND_AFTER_MS);
  };

  const button = (
    <button
      type="button"
      onClick={poke}
      aria-label={`Poke. ${count} ${label.toLowerCase()}.`}
      title="Poke"
      className="pressable relative flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-accent/30 bg-accent-soft px-2.5 text-xs font-semibold text-accent hover:border-accent/60"
    >
      <motion.span
        key={count}
        initial={{ rotate: 0 }}
        animate={{ rotate: [0, -18, 14, -8, 0] }}
        transition={{ duration: 0.45 }}
        className="grid place-items-center"
      >
        <Hand size={15} aria-hidden="true" />
      </motion.span>
      {!compact && <span>Poke</span>}
      <AnimatePresence>
        {bursts.map((id) => (
          <motion.span
            key={id}
            aria-hidden="true"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -26 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute -top-1 right-1 font-mono text-[11px] text-accent"
          >
            +1
          </motion.span>
        ))}
      </AnimatePresence>
    </button>
  );

  if (compact) return button;

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-mono text-[10px] tracking-[0.15em] text-faint uppercase">{label}</p>
        <p className="font-mono text-sm font-semibold text-fg tabular-nums" aria-hidden="true">
          {count.toLocaleString()}
        </p>
      </div>
      {button}
    </div>
  );
}
