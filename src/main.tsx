import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Every animation follows the visitor's "reduce motion" setting. */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
);

// In dev, list every [TODO] marker still on the page.
if (import.meta.env.DEV) {
  setTimeout(() => {
    const marks = [...document.querySelectorAll('mark.todo')].map((m) => `  • ${m.textContent}`);
    if (marks.length) console.warn(`${marks.length} [TODO] markers on the page:\n${marks.join('\n')}`);
  }, 2000);
}
