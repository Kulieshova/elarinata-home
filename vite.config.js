import { defineConfig } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { TEXT, translateHtml } from './src/i18n.js';

// After the build, write the same page again in each other language (/pl/, /uk/), so search engines
// and visitors get it straight from the server instead of waiting for the script to swap it in.
const translatedPages = () => {
  let root = process.cwd();
  return {
    name: 'translated-pages',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    writeBundle(options, bundle) {
      const dir = resolve(root, options.dir ?? 'dist');
      const built = bundle['index.html'];
      const html = built ? String(built.source) : readFileSync(join(dir, 'index.html'), 'utf8');
      for (const code of Object.keys(TEXT)) {
        mkdirSync(join(dir, code), { recursive: true });
        writeFileSync(join(dir, code, 'index.html'), translateHtml(html, code));
      }
    },
  };
};

export default defineConfig({ plugins: [translatedPages()] });
