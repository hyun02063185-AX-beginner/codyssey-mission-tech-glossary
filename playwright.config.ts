import { defineConfig } from '@playwright/test';

const v07 = process.env.B32_V07 === '1';
const v06 = process.env.B32_V06 === '1';
const v05 = process.env.B32_V05 === '1';
const publicRelease = process.env.B32_PUBLIC_RELEASE === '1';
const b41Pilot = process.env.B41_PILOT === '1';
const publicPath = '/codyssey-mission-tech-glossary/';
const port = Number(process.env.PLAYWRIGHT_PORT ?? (publicRelease ? 4179 : b41Pilot ? 4180 : v07 ? 4178 : v06 ? 4177 : v05 ? 4176 : 4173));
const integrated = process.env.B32_V04 === '1';
const review = process.env.B32_REVIEW === '1';
const legacy = process.env.B32_V02 === '1';
const mode = b41Pilot ? 'b41-p1' : v07 ? 'b32-v07' : v06 ? 'b32-v06' : v05 ? 'b32-v05' : integrated ? 'b32-v04' : review ? 'b32-review' : legacy ? 'b32-v02' : '';
const baseURL = `http://127.0.0.1:${port}`;
const bind = `--host 127.0.0.1 --port ${port} --strictPort`;

export default defineConfig({
  testDir: './playwright',
  use: { baseURL, headless: true, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: {
    command: publicRelease ? `npx vite preview ${bind} --base ${publicPath}` : `npx vite ${bind}${mode ? ' --mode ' + mode : ''}`,
    url: baseURL + (publicRelease ? publicPath : ''),
    reuseExistingServer: !process.env.CI && !publicRelease && !mode,
  },
});
