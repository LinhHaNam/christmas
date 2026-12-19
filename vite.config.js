import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

/*
 * Source template : src/index.html          (served by `npm run dev`)
 * Shared wishes   : wishes.json             (shown to every visitor, editable by hand)
 * `npm run build` → dist/                   (relative asset paths, ready for GitHub Pages)
 *                 + index.html at project root (self-contained single file)
 *                 + pixel-christmas.html    (identical copy, easy to send to someone)
 *
 * `npm run build:single` only rebuilds the standalone file(s).
 */

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const WISHES_FILE = path.join(projectDir, 'wishes.json');

function stripTagAttr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}="([^"]+)"`));
  return match ? match[1] : null;
}

function readSharedWishes() {
  if (!fs.existsSync(WISHES_FILE)) return [];
  const raw = fs.readFileSync(WISHES_FILE, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error(`wishes.json is not valid JSON — ${error.message}`);
  }
  if (!Array.isArray(data)) {
    throw new Error('wishes.json must contain a JSON array of wish objects');
  }
  return data;
}

/*
 * Shared wishes (wishes.json at the project root):
 *   • inlined into the page as <script type="application/json" id="shared-wishes">
 *     so it works offline and inside the standalone single-file build;
 *   • copied to dist/wishes.json (and served at /wishes.json in dev) so the page
 *     can fetch the latest list at runtime — editing wishes.json on GitHub then
 *     updates the shared stars without needing to rebuild the bundle.
 */
function sharedWishesPlugin({ emitAsset }) {
  return {
    name: 'pixel-shared-wishes',
    configureServer(server) {
      server.middlewares.use('/wishes.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        try {
          res.end(`${JSON.stringify(readSharedWishes(), null, 2)}\n`);
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      server.watcher.add(WISHES_FILE);
      server.watcher.on('change', (changed) => {
        if (path.resolve(changed) === path.resolve(WISHES_FILE)) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
    transformIndexHtml() {
      const json = JSON.stringify(readSharedWishes()).replace(/</g, '\\u003c');
      return [
        {
          tag: 'script',
          attrs: { type: 'application/json', id: 'shared-wishes' },
          children: json,
          injectTo: 'body',
        },
      ];
    },
    generateBundle() {
      if (!emitAsset) return;
      const data = readSharedWishes();
      this.emitFile({
        type: 'asset',
        fileName: 'wishes.json',
        source: `${JSON.stringify(data, null, 2)}\n`,
      });
    },
  };
}

function singleFilePlugin() {
  let config;
  return {
    name: 'pixel-single-file',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved;
    },
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset') return;
      let html = String(htmlAsset.source);

      // Inline the entry script (the app is a single module chunk).
      html = html.replace(
        /<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g,
        (tag, src) => {
          const file = src.replace(/^\.?\//, '');
          const chunk = bundle[file];
          if (!chunk || chunk.type !== 'chunk') return tag;
          delete bundle[file];
          const code = chunk.code.replace(/<\/script/gi, '<\\/script');
          return `<script type="module">\n${code}\n</script>`;
        },
      );

      // Inline the stylesheet (fonts are already data: URIs via assetsInlineLimit).
      html = html.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/g, (tag) => {
        const href = stripTagAttr(tag, 'href');
        const file = href?.replace(/^\.?\//, '');
        const asset = file ? bundle[file] : null;
        if (!asset || asset.type !== 'asset') return tag;
        delete bundle[file];
        const css = String(asset.source).replace(/<\/style/gi, '<\\/style');
        return `<style>\n${css}\n</style>`;
      });

      // Drop any preload hints that pointed at the assets we just inlined.
      html = html.replace(/<link\b[^>]*\brel="modulepreload"[^>]*>\s*/g, '');

      htmlAsset.source = html;

      // Anything left over (should be nothing, since fonts are inlined too).
      for (const [fileName, item] of Object.entries(bundle)) {
        if (fileName === 'index.html') continue;
        if (fileName.endsWith('.js') || fileName.endsWith('.css')) delete bundle[fileName];
        if (item.type === 'asset' && !fileName.endsWith('.html')) delete bundle[fileName];
      }
    },
    closeBundle() {
      const projectRoot = path.resolve(config.root, '..');
      // `build.outDir` can be relative to the Vite root, so resolve it first.
      const outDir = path.isAbsolute(config.build.outDir)
        ? config.build.outDir
        : path.resolve(config.root, config.build.outDir);
      const source = path.join(outDir, 'index.html');
      if (!fs.existsSync(source)) {
        this.warn(`standalone build: ${source} was not found`);
        return;
      }
      fs.copyFileSync(source, path.join(projectRoot, 'index.html'));
      fs.copyFileSync(source, path.join(projectRoot, 'pixel-christmas.html'));
      const kb = (fs.statSync(source).size / 1024).toFixed(0);
      this.info(`standalone single-file build → index.html + pixel-christmas.html (${kb} kB each)`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    // The app lives in src/ so the project-root index.html can be the
    // ready-to-open standalone file (works on GitHub Pages branch deploys too).
    root: 'src',
    // Relative asset URLs so the site works at any GitHub Pages project path.
    base: './',
    plugins: [
      sharedWishesPlugin({ emitAsset: !single }),
      ...(single ? [singleFilePlugin()] : []),
    ],
    build: single
      ? {
          outDir: '../dist-single',
          emptyOutDir: true,
          assetsInlineLimit: 1024 * 1024,
          cssCodeSplit: false,
          modulePreload: false,
        }
      : {
          outDir: '../dist',
          emptyOutDir: true,
        },
  };
});
