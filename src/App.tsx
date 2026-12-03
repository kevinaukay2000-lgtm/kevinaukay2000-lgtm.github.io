import { useState } from 'react';
import { Rail } from './components/Rail';
import { ResumeModal } from './components/ResumeModal';
import { Hero } from './sections/Hero';
import { Work } from './sections/Work';
import { Services } from './sections/Services';
import { About } from './sections/About';
import { Experience } from './sections/Experience';
import { Stack } from './sections/Stack';
import { Background } from './sections/Background';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const openResume = () => setResumeOpen(true);

  return (
    <div className="relative min-h-dvh text-fg">
      <div aria-hidden="true" className="backdrop grain pointer-events-none fixed inset-0 -z-10" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-accent-fg"
      >
        Skip to content
      </a>

      <Rail onResume={openResume} />

      <div className="pt-16 transition-[padding] duration-300 motion-reduce:transition-none lg:pt-0 lg:pl-[var(--rail)]">
        <main id="main">
          <Hero />
          <Work />
          <Services />
          <About onResume={openResume} />
          <Experience />
          <Stack />
          <Background />
          <Contact />
        </main>
        <Footer />
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
