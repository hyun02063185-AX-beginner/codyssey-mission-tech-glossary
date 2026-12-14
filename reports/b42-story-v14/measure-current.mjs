// B4-2 v1.4 design — measure the CURRENT deployed story (v1.3, PR #62) read-only.
// Usage: node measure-current.mjs <repoRootWithNodeModules> <outDir> [baseUrl]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('@playwright/test');
const out = process.argv[3];
fs.mkdirSync(out, { recursive: true });
const BASE = (process.argv[4] ?? 'https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/#/missions/main-M08/story') + '?screen=';
const ids = ['1-1','1-2','2-1','2-2','3-1','3-2','3-3','4-1','4-2','4-3','4-4','5-1','5-2','5-3','6-1','6-2','6-3','6-4','7-1','7-2','7-3','SQ-1','SQ-2','SQ-3'];
const viewports = [[1920, 1080], [1440, 900], [1280, 720]];
const browser = await chromium.launch();
const rows = [];
for (const [w, h] of viewports) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  for (const id of ids) {
    await page.goto(BASE + id, { waitUntil: 'networkidle' });
    await page.waitForSelector(`[data-b42-screen="${id}"]`, { timeout: 20000 });
    await page.waitForTimeout(250);
    const m = await page.evaluate(() => {
      const px = el => parseFloat(getComputedStyle(el).fontSize);
      const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const main = document.querySelector('[data-b42-screen]');
      const stage = main.querySelector('.b42-stage');
      const svgTexts = [...stage.querySelectorAll('svg text, svg tspan')].filter(t => vis(t) && [...t.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
      const rendered = svgTexts.map(t => { const c = t.getScreenCTM(); return px(t) * (c ? Math.hypot(c.c, c.d) : 1); });
      const htmlTexts = [...stage.querySelectorAll('*')].filter(e => !e.closest('svg') && vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(px);
      const all = [...rendered, ...htmlTexts];
      const cnt = (arr, lim) => arr.filter(v => v < lim - 0.05).length;
      const svgs = [...stage.querySelectorAll('svg')].filter(s => vis(s) && s.viewBox.baseVal && s.viewBox.baseVal.width > 0 && s.getBoundingClientRect().width > 200);
      const scales = svgs.map(s => +(s.getBoundingClientRect().width / s.viewBox.baseVal.width).toFixed(3));
      const txt = sel => [...main.querySelectorAll(sel)].map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' ');
      const screenChars = (txt('.b42-intro p') + txt('.b42-supplement') + txt('.b42-next > p')).length;
      return {
        h1: px(main.querySelector('h1')),
        lead: px(main.querySelector('.b42-intro strong')),
        body: px(main.querySelector('.b42-intro p + p') ?? main.querySelector('.b42-intro p')),
        screenChars,
        supplementItems: main.querySelectorAll('.b42-supplement li').length,
        svgCount: svgs.length,
        svgViewBoxW: svgs.map(s => s.viewBox.baseVal.width).join('/'),
        svgScale: scales.join('/'),
        stageW: Math.round(stage.getBoundingClientRect().width),
        texts: all.length,
        minPx: all.length ? +Math.min(...all).toFixed(1) : null,
        below21: cnt(all, 21), below17: cnt(all, 17), below15: cnt(all, 15),
        controls: stage.querySelectorAll('button, [role=radio], input').length,
        stageTop: Math.round(stage.getBoundingClientRect().top + scrollY),
        docHeight: document.documentElement.scrollHeight,
        overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      };
    });
    rows.push({ vp: `${w}x${h}`, screen: id, ...m });
    if (w !== 1440) await page.screenshot({ path: path.join(out, `cur-${id}-${w}.png`) });
  }
  await ctx.close();
}
await browser.close();
const cols = Object.keys(rows[0]);
const tsv = [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n';
fs.writeFileSync(path.join(out, 'current-metrics.tsv'), tsv);
console.log(tsv);
