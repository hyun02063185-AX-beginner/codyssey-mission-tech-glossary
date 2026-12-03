// Capture B3-2 concept map Phase A review images from the local preview (no site code involved).
// Usage: node reports/b32-concept-map-plan/capture.mjs <repo-root> [only-name-prefix]
// Needs the preview server: npx vite --config reports/b32-concept-map-plan/preview/vite.config.mts
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const only = process.argv[3];
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const out = path.join(root, 'reports/b32-concept-map-plan/captures');
mkdirSync(out, { recursive: true });
const base = 'http://localhost:5188/#/missions/main-M06/story/concepts';
const fromGitResult = 'story=' + encodeURIComponent('unit=git-result&lens=git');

// [name, viewport, query, theme] — the five required previews first, then viewport/theme coverage.
const shots = [
  ['01-default-1920', [1920, 1080], '', 'forest'],
  ['01-default-1440', [1440, 900], '', 'forest'],
  ['01-default-1280', [1280, 720], '', 'forest'],
  ['01-default-1000', [1000, 720], '', 'forest'],
  ['01-default-390', [390, 844], '', 'forest'],
  ['02-git-python-rel-1440', [1440, 900], 'rel=R07', 'forest'],
  ['02-git-python-node-1920', [1920, 1080], `node=N13&${fromGitResult}`, 'forest'],
  ['03-python-ai-rel-1440', [1440, 900], 'rel=R29', 'forest'],
  ['03-python-ai-node-1920', [1920, 1080], 'node=N21', 'forest'],
  ['04-contrast-status-exit-1440', [1440, 900], 'node=N25&detail=C04', 'forest'],
  ['04-contrast-diff-1280', [1280, 720], 'node=N03&detail=C01', 'forest'],
  ['04-contrast-git-ai-1440', [1440, 900], 'node=N01&detail=C10', 'forest'],
  ['05-mobile-node-390', [390, 844], `node=N13&${fromGitResult}`, 'forest'],
  ['05-mobile-contrast-390', [390, 844], 'node=N25&detail=C04', 'forest'],
  ['05-mobile-relation-360', [360, 800], 'rel=R29', 'forest'],
  ['05-mobile-readsize-390', [390, 844], '', 'forest', 'read'],
  ['06-extension-1440', [1440, 900], 'node=N26&detail=E03', 'forest'],
  ['07-theme-indigo-1280', [1280, 720], 'node=N13', 'indigo'],
  ['07-theme-paper-1280', [1280, 720], 'node=N13', 'paper'],
  ['07-theme-signal-1280', [1280, 720], 'node=N13', 'signal'],
];
const browser = await chromium.launch({ channel: 'chrome' });
const log = [];
for (const [name, [width, height], query, theme, action] of shots) {
  if (only && !name.startsWith(only)) continue;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(value => localStorage.setItem('codyssey-accent-theme', value), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto(base + (query ? '?' + query : ''));
  await page.waitForSelector('[data-map-node="N13"]');
  await page.waitForTimeout(700);
  if (action === 'read') { await page.getByRole('button', { name: '읽기 크기' }).click(); await page.waitForTimeout(500); }
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const nodes = await page.locator('[data-map-node]').count();
  const panel = await page.locator('[data-detail-panel="open"]').count();
  const url = await page.evaluate(() => location.hash);
  const applied = await page.evaluate(() => document.documentElement.dataset.accentTheme);
  log.push(`${name} ${width}x${height} ${query || '(기본)'}${action ? ' +' + action : ''} theme=${theme} applied=${applied} nodes=${nodes} panel=${panel} overflowX=${overflow} consoleErrors=${errors.length}${errors.length ? ' ' + errors.join(' | ').slice(0, 300) : ''} url=${url}`);
  await context.close();
}

// Link probe: which story / glossary / map addresses the panel actually produces.
if (!only || only === 'links') {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const probes = [
    ['N03 · Git 관점에서 옴', `node=N03&${fromGitResult}`],
    ['N12 · Python 관점에서 옴', 'node=N12&story=' + encodeURIComponent('unit=params&lens=python')],
    ['N10 · 전체 관점(origin 없음)', 'node=N10'],
    ['N06 · Side A에서 옴', 'node=N06&story=' + encodeURIComponent('side=stage-3&lens=git')],
    ['N26 · AI 관점에서 옴', 'node=N26&story=' + encodeURIComponent('unit=api-request&lens=ai')],
    ['Side A에서 ret과 함께', 'node=N04&story=' + encodeURIComponent('side=stage-3&lens=git&ret=git-ask')],
    ['Lab에서 온 스토리', 'node=N11&story=' + encodeURIComponent('unit=git-result&lens=git&from-lab=05')],
    ['잘못된 origin', 'node=N13&story=' + encodeURIComponent('unit=diff-hunk&lens=ai')],
  ];
  for (const [label, query] of probes) {
    await page.goto(base + '?' + query);
    await page.waitForSelector('.cm-scenes');
    const scenes = await page.$$eval('.cm-scenes a', links => links.map(a => `${a.textContent.trim()} ⇒ ${a.getAttribute('href')}`));
    const terms = await page.$$eval('.cm-term-links a', links => links.slice(0, 2).map(a => a.getAttribute('href')));
    const menu = await page.$$eval('a', links => links.filter(a => a.textContent.includes('스토리')).map(a => a.getAttribute('href')).slice(0, 1));
    const current = await page.evaluate(() => location.hash);
    log.push(`\n[link] ${label} · url=${current}`, `  menu(스토리) ⇒ ${menu.join(' ')}`, ...scenes.map(s => '  scene ' + s), ...terms.map(t => '  term ' + t));
  }
  await context.close();
}
await browser.close();
writeFileSync(path.join(out, only ? `capture-log-${only}.txt` : 'capture-log.txt'), log.join('\n') + '\n');
console.log(log.join('\n'));
