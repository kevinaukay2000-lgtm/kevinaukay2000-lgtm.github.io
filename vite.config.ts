import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * After a build, count the [TODO: ...] markers left in the content
 * (index.html and every file in src/data, plus links with an empty href),
 * so nothing unfinished ships by accident.
 */
function todoReport(): Plugin {
  let root = process.cwd();
  return {
    name: 'todo-report',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    closeBundle() {
      const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const read = (file: string) => strip(readFileSync(resolve(root, file), 'utf8'));
      const dataDir = resolve(root, 'src/data');
      const files = ['index.html', ...readdirSync(dataDir).map((f) => `src/data/${f}`)];
      let count = 0;
      for (const file of files) {
        const text = read(file);
        count += (text.match(/\[TODO:/g) || []).length;
        count += (text.match(/href:\s*''/g) || []).length;
      }
      if (count) {
        console.warn(`\n  ⚠  ${count} [TODO] markers are still on the site. Fill them in before you launch.\n`);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), todoReport()],
});
