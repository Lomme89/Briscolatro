import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Writes the list of what was just built into the service worker, so the game
 * is whole offline after the first visit and not only the parts you had opened.
 * The version is a hash of that content: a new deploy is a new cache.
 */
function precacheManifest(): Plugin {
  let outDir = 'dist';
  return {
    name: 'briscolatro-precache',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const files = (fs.readdirSync(outDir, { recursive: true }) as string[])
        .map((file) => file.replace(/\\/g, '/'))
        .filter((file) => fs.statSync(path.join(outDir, file)).isFile())
        .filter((file) => file !== 'sw.js' && file !== 'og.png' && !file.endsWith('.map'))
        .sort();
      const hash = createHash('sha256');
      files.forEach((file) => hash.update(file).update(fs.readFileSync(path.join(outDir, file))));
      const source = fs
        .readFileSync(swPath, 'utf8')
        .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace('[/* __PRECACHE__ */]', JSON.stringify(['./', ...files.filter((file) => file !== 'index.html')]));
      fs.writeFileSync(swPath, source);
    },
  };
}

export default defineConfig(() => {
  const isGithubPages = process.env.GITHUB_PAGES === 'true' || process.env.GITHUB_ACTIONS === 'true';
  const base = process.env.VITE_BASE || (isGithubPages ? '/' : './');

  return {
    base,
    plugins: [react(), tailwindcss(), precacheManifest()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify - file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
