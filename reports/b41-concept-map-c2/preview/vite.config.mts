// Review-only preview server for the B4-1 concept map C2 draft. Not part of the site build.
// Run from the repository root: npx vite --config reports/b41-concept-map-c2/preview/vite.config.mts
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../../', import.meta.url));
export default defineConfig({
  root: here,
  base: './',
  plugins: [react()],
  server: { port: 5187, strictPort: true, fs: { allow: [repo] } },
});
