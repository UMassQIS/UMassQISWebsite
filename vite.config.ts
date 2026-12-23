import { existsSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

// Mirror UMass directory redirects and show the generated error page locally.
// At this point Vite has removed the base and resolved directory indexes.
const staticPreview: Plugin = {
  name: 'qis-static-preview',
  configurePreviewServer({ config, middlewares }) {
    const root = config.build.outDir;
    const missing = readFileSync(root + '/404.html');
    return () => middlewares.use((req, res, next) => {
      const url = req.url ?? '/';
      const path = url.split('?')[0];
      if (/^\/(?:[a-z0-9_-]+\/)*(?:index|404)\.html$/.test(path) && existsSync(root + path)) {
        return next();
      }
      if (/^\/[a-z0-9_/-]+$/.test(path) && !path.endsWith('/') && existsSync(root + path + '/index.html')) {
        const location = config.base + path.slice(1) + '/' + url.slice(path.length);
        res.writeHead(308, { Location: location }).end();
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(missing);
    });
  },
};

export default defineConfig(({ command, isSsrBuild, isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  // The same artifact is served at /quantum/ and under the preview domain.
  base: command === 'serve' ? '/' : './',
  plugins: [react(), tailwindcss(), staticPreview],
  build: {
    copyPublicDir: !isSsrBuild,
    target: 'es2022',
  },
}));
