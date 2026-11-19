import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * After a build, count the [TODO: ...] markers left in the content
 * (index.html and src/projects.js, plus project links with an empty href),
 * so nothing unfinished ships by accident.
 */
function todoReport() {
  let root = process.cwd();
  return {
    name: 'todo-report',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    closeBundle() {
      const read = (file) => readFileSync(resolve(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      const html = read('index.html');
      const data = read('src/projects.js');
      const markers = (s) => (s.match(/\[TODO:/g) || []).length;
      const emptyLinks = (data.match(/href:\s*''/g) || []).length;
      const count = markers(html) + markers(data) + emptyLinks;
      if (count) {
        console.warn(`\n  ⚠  ${count} [TODO] markers are still on the site. Fill them in before you launch.\n`);
      }
    },
  };
}

export default defineConfig({
  plugins: [todoReport()],
  build: {
    // three.js (~135 KB gzipped) is its own chunk, loaded with a dynamic import
    // after the page is idle, so its size never blocks the first paint.
    chunkSizeWarningLimit: 600,
    // The black hole's still picture (~3 KB) goes inside the CSS, so it shows with the
    // first paint and costs no extra request. Other assets follow the default 4 KB rule.
    assetsInlineLimit: (file) => (file.endsWith('void-still.webp') ? true : undefined),
  },
});
