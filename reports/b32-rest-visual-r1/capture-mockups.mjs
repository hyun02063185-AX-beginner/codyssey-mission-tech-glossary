// 시안 캡처 · 실측 (file://, 외부 요청 0). Usage: node capture-mockups.mjs <repoRoot> [scene-file ...]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const dir = path.join(root, 'reports/b32-rest-visual-r1/mockup');
const out = path.join(dir, 'captures');
fs.mkdirSync(out, { recursive: true });
const files = process.argv.slice(3).length ? process.argv.slice(3) : ['s1-http.html', 's4-repeat.html', 's5-resource.html', 's7-sim.html'];
const viewports = [[1920, 1080], [1440, 900], [1280, 720]];
const extra = { 's7-sim.html': ['case=post', 'case=put400', 'case=del-twice', 'case=patch-same'], 's4-repeat.html': ['run=post:3,put:2,delete:2,get:2'] };
const browser = await chromium.launch();
const rows = [];
async function shoot(file, [w, h], theme, state, tag) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const external = [];
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) external.push(r.url()); });
  await page.goto(pathToFileURL(path.join(dir, file)).href + `#theme=${theme}${state ? '&' + state : ''}`);
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const px = el => parseFloat(getComputedStyle(el).fontSize);
    const own = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.closest('.panel:not(.open), details:not([open]) > :not(summary)'); };
    const pageEl = document.querySelector('.page');
    const fig = document.querySelector('.fig');
    const all = [...pageEl.querySelectorAll('*')].filter(e => own(e) && shown(e));
    const figTexts = [...fig.querySelectorAll('*')].filter(e => own(e) && shown(e)).map(px);
    const sizes = all.map(px);
    const bordered = [...fig.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); return shown(e) && (parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderLeftWidth) > 0 || s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && !e.matches(':focus')); }).length;
    const filled = [...fig.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e).backgroundColor; return shown(e) && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent'; }).length;
    const label = sel => { const e = fig.querySelector(sel); return e ? px(e) : null; };
    return {
      frame: document.body.dataset.frame, contentW: Math.round(pageEl.getBoundingClientRect().width - 48),
      figW: Math.round(fig.getBoundingClientRect().width), h1: px(document.querySelector('h1')),
      figChars: fig.textContent.replace(/\s+/g, ' ').trim().length, texts: sizes.length,
      minPx: +Math.min(...sizes).toFixed(1), figMedian: +figTexts.sort((a, b) => a - b)[Math.floor(figTexts.length / 2)].toFixed(1),
      maxFig: Math.max(...figTexts), below15: sizes.filter(v => v < 14.95).length, below17fig: figTexts.filter(v => v < 16.95).length,
      bordered, filled, figTop: Math.round(fig.getBoundingClientRect().top + scrollY), docH: document.documentElement.scrollHeight,
      overflowX: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    };
  });
  rows.push({ file, vp: `${w}x${h}`, theme, state: state || '-', ...m, external: external.length });
  const name = `${file.replace('.html', '')}-${w}-${theme}${tag ? '-' + tag : ''}`;
  await page.screenshot({ path: path.join(out, name + '.png'), fullPage: !tag || !tag.startsWith('p') });
  if (!tag) await page.screenshot({ path: path.join(out, name + '-fold.png') });
  await ctx.close();
}
for (const file of files) {
  for (const vp of viewports) for (const theme of ['dark', 'light']) await shoot(file, vp, theme, '', '');
  await shoot(file, [1920, 1080], 'dark', 'p=open', 'p');
  await shoot(file, [1920, 1080], 'dark', 'p=open&index=open', 'p-index');
  await shoot(file, [1440, 900], 'light', 'p=open', 'p');
  await shoot(file, [1280, 720], 'dark', 'index=open', 'index');
  for (const s of extra[file] ?? []) for (const vp of [[1920, 1080], [1280, 720]]) await shoot(file, vp, 'dark', s, s.startsWith('run=') ? 'sent' : s.replace('case=', ''));
  await shoot(file, [1000, 720], 'dark', '', 'w1000');
}
await browser.close();
const cols = Object.keys(rows[0]);
const tsv = [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n';
const metricsFile = path.join(dir, 'mockup-metrics.tsv');
const prev = fs.existsSync(metricsFile) ? fs.readFileSync(metricsFile, 'utf8').split('\n').slice(1).filter(l => l && !files.some(f => l.startsWith(f + '\t'))) : [];
fs.writeFileSync(metricsFile, [cols.join('\t'), ...prev, ...tsv.split('\n').slice(1).filter(Boolean)].join('\n') + '\n');
console.log(tsv);
