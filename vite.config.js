import { defineConfig } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { TEXT, translateHtml } from './src/i18n.js';

// The pages: the home page, the shop and the privacy notice. Each is also served in Polish and Ukrainian, under /pl/ and /uk/.
const PAGES = ['index.html', 'shop/index.html', 'privacy/index.html'];

// After the build, write each page again in each other language (/pl/, /uk/), so search engines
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
      for (const page of PAGES) {
        const built = bundle[page];
        const html = built ? String(built.source) : readFileSync(join(dir, page), 'utf8');
        for (const code of Object.keys(TEXT)) {
          mkdirSync(join(dir, code, page, '..'), { recursive: true });
          writeFileSync(join(dir, code, page), translateHtml(html, code));
        }
      }
    },
  };
};

// While developing, /pl/shop/ and /uk/shop/ are the shop page, and likewise for /privacy/ (the script reads the language from the address).
const languagePaths = () => ({
  name: 'language-paths',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      req.url = req.url.replace(/^\/(pl|uk)\/(shop|privacy)\/?(?=\?|$)/, '/$2/');
      next();
    });
  },
});

export default defineConfig({
  plugins: [translatedPages(), languagePaths()],
  build: { rollupOptions: { input: Object.fromEntries(PAGES.map((page) => [page.replace(/\/?index\.html$/, '') || 'main', resolve(import.meta.dirname, page)])) } },
});
