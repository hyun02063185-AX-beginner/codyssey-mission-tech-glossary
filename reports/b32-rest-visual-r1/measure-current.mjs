// B3-2 REST 8장면 — 현재 화면 측정 (읽기 전용). 로컬 dev:b32-v08(4175) 대상.
// Usage: node measure-current.mjs <repoRootWithNodeModules> <outDir> [base]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('playwright');
const out = process.argv[3];
const BASE = (process.argv[4] ?? 'http://127.0.0.1:4175') + '/#/missions/main-M06/story?side=';
fs.mkdirSync(out, { recursive: true });
const scenes = ['rest-http', 'rest-message', 'rest-methods', 'rest-safe-idem', 'rest-resource', 'rest-crud', 'rest-sim', 'rest-mission'];
const viewports = [[1920, 1080], [1440, 900], [1280, 720]];
const browser = await chromium.launch();
const rows = [];
for (const theme of ['dark', 'light']) for (const [w, h] of viewports) {
  if (theme === 'light' && w !== 1440) continue;
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(v => localStorage.setItem('codyssey-presentation-theme', v), theme);
  const page = await ctx.newPage();
  for (const [i, id] of scenes.entries()) {
    await page.goto(BASE + id, { waitUntil: 'networkidle' });
    await page.waitForSelector('.b32-prereq h1', { timeout: 20000 });
    await page.waitForTimeout(250);
    const m = await page.evaluate(() => {
      const px = el => parseFloat(getComputedStyle(el).fontSize);
      const root = document.querySelector('.b32-prereq');
      const vis = root.querySelector('.v07-visual') ?? root;
      const own = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const texts = [...vis.querySelectorAll('*')].filter(e => own(e) && shown(e) && !e.closest('details:not([open])'));
      const sizes = texts.map(px);
      const cnt = lim => sizes.filter(v => v < lim - 0.05).length;
      const r = root.getBoundingClientRect();
      const lead = root.querySelector('.lead');
      return {
        contentW: Math.round(r.width), visualW: Math.round(vis.getBoundingClientRect().width),
        h1: px(root.querySelector('h1')), lead: lead ? px(lead.querySelector('li') ?? lead) : null,
        leadChars: lead ? lead.textContent.length : 0,
        visualChars: vis.textContent.replace(/\s+/g, ' ').length,
        texts: sizes.length, minPx: +Math.min(...sizes).toFixed(1),
        medianPx: +sizes.sort((a, b) => a - b)[Math.floor(sizes.length / 2)].toFixed(1),
        below21: cnt(21), below17: cnt(17), below15: cnt(15),
        visualTop: Math.round(vis.getBoundingClientRect().top + scrollY),
        docH: document.documentElement.scrollHeight,
        overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        bordered: [...vis.querySelectorAll('*')].filter(e => shown(e) && parseFloat(getComputedStyle(e).borderTopWidth) > 0).length,
      };
    });
    rows.push({ vp: `${w}x${h}`, theme, scene: `${i + 1} ${id}`, ...m });
    await page.screenshot({ path: path.join(out, `cur-${i + 1}-${id}-${w}-${theme}.png`), fullPage: true });
  }
  await ctx.close();
}
await browser.close();
const cols = Object.keys(rows[0]);
const tsv = [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n';
fs.writeFileSync(path.join(out, 'current-metrics.tsv'), tsv);
console.log(tsv);
