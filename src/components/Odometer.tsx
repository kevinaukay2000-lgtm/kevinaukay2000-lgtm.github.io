import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { ease } from './ui';

/** A number whose digits roll up like an odometer the first time it scrolls into view. */
export function Odometer({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const digits = String(value).split('');

  return (
    <span ref={ref} className="inline-flex tabular-nums">
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      {digits.map((d, i) => (
        <span key={i} aria-hidden="true" className="relative inline-block h-[1em] overflow-hidden leading-none">
          <motion.span
            className="flex flex-col"
            initial={false}
            animate={{ y: inView ? `-${Number(d)}em` : '0em' }}
            transition={{ duration: 1.4, delay: 0.15 + i * 0.1, ease }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block h-[1em] leading-none">
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </span>
  );
}
