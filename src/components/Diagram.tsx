import { ArrowDown, ArrowRight } from 'lucide-react';
import type { Project } from '../data/projects';

/** How a project works, as lanes of boxes read left to right (top to bottom on phones). */
export function Diagram({ diagram }: { diagram: Project['diagram'] }) {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-5 bg-canvas-2 px-4 py-6 sm:px-6">
      {diagram.lanes.map((lane, l) => (
        <ol key={l} className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {lane.map((box, b) => (
            <li key={b} className="flex flex-col items-center gap-2 sm:flex-1 sm:flex-row">
              <span
                className={`w-full rounded-lg border px-3 py-2.5 text-center font-mono text-[11px] leading-snug ${
                  b === lane.length - 1
                    ? 'border-accent/40 bg-accent-soft text-accent'
                    : 'border-line bg-surface text-fg-2'
                }`}
              >
                {box}
              </span>
              {b < lane.length - 1 && (
                <>
                  <ArrowRight size={14} aria-hidden="true" className="hidden shrink-0 text-faint sm:block" />
                  <ArrowDown size={14} aria-hidden="true" className="shrink-0 text-faint sm:hidden" />
                </>
              )}
            </li>
          ))}
        </ol>
      ))}
      <p className="text-center font-mono text-[10px] tracking-wide text-faint">{diagram.caption}</p>
    </div>
  );
}
