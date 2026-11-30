import { defineConfig } from '@playwright/test';

const v07 = process.env.B32_V07 === '1';
const v06 = process.env.B32_V06 === '1';
const v05 = process.env.B32_V05 === '1';
const port = Number(process.env.PLAYWRIGHT_PORT ?? (v07 ? 4178 : v06 ? 4177 : v05 ? 4176 : 4173));
const integrated = process.env.B32_V04 === '1';
const mode = v07 ? ' --mode b32-v07' : v06 ? ' --mode b32-v06' : v05 ? ' --mode b32-v05' : integrated ? ' --mode b32-v04' : process.env.B32_REVIEW === '1' ? ' --mode b32-review' : '';
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './playwright',
  use: { baseURL, headless: true, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: { command: `npx vite --host 127.0.0.1 --port ${port} --strictPort${mode}`, url: baseURL, reuseExistingServer: !process.env.CI && !integrated && !v05 && !v06 && !v07 },
});
