// Review-only preview server for the B3-2 concept map Phase A draft. Not part of the site build.
// Run from the repository root: npx vite --config reports/b32-concept-map-plan/preview/vite.config.mts
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../../', import.meta.url));
export default defineConfig({
  root: here,
  base: './',
  plugins: [react()],
  server: { port: 5188, strictPort: true, fs: { allow: [repo] } },
});
