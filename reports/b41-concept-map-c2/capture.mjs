// Capture C2 review images from the local preview (read-only, no site code involved).
// Usage: node reports/b41-concept-map-c2/capture.mjs <repo-root> [only-name]
// Needs the preview server: npx vite --config reports/b41-concept-map-c2/preview/vite.config.mts
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const only = process.argv[3];
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const out = path.join(root, 'reports/b41-concept-map-c2/captures');
mkdirSync(out, { recursive: true });
const base = 'http://localhost:5187/#/missions/main-M07/story/concepts';

// [name, viewport, query, theme, extra]
const shots = [
  ['01-default-1920', [1920, 1080], '', 'forest'],
  ['01-default-1440', [1440, 900], '', 'forest'],
  ['01-default-1280', [1280, 720], '', 'forest'],
  ['01-default-390', [390, 844], '', 'forest'],
  ['01-default-1440-signal', [1440, 900], '', 'signal'],
  ['02-agent-1440', [1440, 900], 'node=N14', 'forest'],
  ['03-monitor-1440', [1440, 900], 'node=N15', 'forest'],
  ['04-port-1440', [1440, 900], 'node=N02', 'forest'],
  ['05-permission-1440', [1440, 900], 'node=N08', 'forest'],
  ['06-log-1440', [1440, 900], 'node=N20', 'forest'],
  ['06-cron-1440', [1440, 900], 'node=N21', 'forest'],
  ['07-supplementary-1440', [1440, 900], 'more=1', 'forest'],
  ['08-mobile-agent-390', [390, 844], 'node=N14', 'forest'],
  ['08-mobile-relation-390', [390, 844], 'rel=R15', 'forest'],
  ['09-relation-1920', [1920, 1080], 'rel=R12', 'forest'],
  ['10-short-relation-1440', [1440, 900], 'rel=R08', 'forest'],
];
const browser = await chromium.launch({ channel: 'chrome' });
const log = [];
for (const [name, [width, height], query, theme] of shots) {
  if (only && !name.startsWith(only)) continue;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(value => localStorage.setItem('codyssey-accent-theme', value), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto(base + (query ? '?' + query : ''));
  await page.waitForSelector('[data-map-node="N14"]');
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const nodes = await page.locator('[data-map-node]').count();
  log.push(`${name} ${width}x${height} ${query || '(기본)'} theme=${theme} nodes=${nodes} overflowX=${overflow} consoleErrors=${errors.length}${errors.length ? ' ' + errors.join(' | ').slice(0, 300) : ''}`);
  await context.close();
}
await browser.close();
writeFileSync(path.join(out, only ? `capture-log-${only}.txt` : 'capture-log.txt'), log.join('\n') + '\n');
console.log(log.join('\n'));
