import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

/*
 * `npm run build`        → dist/            (relative asset paths, ready for GitHub Pages)
 * `npm run build:single` → pixel-christmas.html (one self-contained file for file:// / sharing)
 */

function stripTagAttr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}="([^"]+)"`));
  return match ? match[1] : null;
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

      // Anything left over (should be nothing but fonts, if a limit changes).
      for (const [fileName, item] of Object.entries(bundle)) {
        if (fileName === 'index.html') continue;
        if (fileName.endsWith('.js') || fileName.endsWith('.css')) delete bundle[fileName];
        if (item.type === 'asset' && !fileName.endsWith('.html')) delete bundle[fileName];
      }
    },
    closeBundle() {
      const source = path.join(config.build.outDir, 'index.html');
      const target = path.join(config.root, 'pixel-christmas.html');
      if (fs.existsSync(source)) {
        fs.copyFileSync(source, target);
        const kb = (fs.statSync(target).size / 1024).toFixed(0);
        this.info(`standalone single-file build → ${path.relative(config.root, target)} (${kb} kB)`);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    // Relative asset URLs so the site works at any GitHub Pages project path.
    base: './',
    plugins: single ? [singleFilePlugin()] : [],
    build: single
      ? {
          outDir: 'dist-single',
          emptyOutDir: true,
          assetsInlineLimit: 1024 * 1024,
          cssCodeSplit: false,
          modulePreload: false,
        }
      : {
          outDir: 'dist',
        },
  };
});
