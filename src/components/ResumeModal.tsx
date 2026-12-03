import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Download, ExternalLink, X } from 'lucide-react';
import { profile } from '../data/profile';
import { useModal } from './useModal';
import { ease } from './ui';

/** The résumé in a dialog: a preview on wide screens, download and open buttons everywhere. */
export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useModal<HTMLDivElement>(open, onClose);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-canvas/85 p-4 backdrop-blur-sm md:p-8"
        >
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-title"
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-canvas-2 shadow-2xl outline-none"
          >
            <div className="flex items-center gap-3 border-b border-line p-4 md:p-5">
              <div className="min-w-0">
                <h2 id="resume-title" className="font-display text-lg font-semibold text-fg">
                  Résumé
                </h2>
                <p className="font-mono text-[11px] text-faint">{profile.resumeFile} · PDF</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <a
                  href={profile.resume}
                  download={profile.resumeFile}
                  className="pressable inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-accent-fg hover:opacity-90"
                >
                  <Download size={15} aria-hidden="true" /> Download
                </a>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open in a new tab"
                  className="pressable inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-fg hover:border-accent/50 hover:text-accent"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">Open</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close résumé"
                  className="pressable grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:border-accent/50 hover:text-accent"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
            <iframe
              src={`${profile.resume}#view=FitH`}
              title="Mark Aukay's résumé"
              className="hidden h-[72vh] w-full bg-white md:block"
            />
            <p className="p-5 text-sm leading-relaxed text-muted md:hidden">
              Phones can't preview PDFs here. Download it, or open it in a new tab.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
