import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

export default defineConfig({
  plugins: [react()],
  // Percorsi relativi: l'app funziona sia in locale sia su GitHub Pages (albisiot.github.io/nexum/).
  base: './',
  server: { port: 5173 },
  // La versione mostrata nel menu, senza dover scaricare all'apertura tutte le Patch notes.
  define: { __APP_VERSION__: JSON.stringify(version) },
});
