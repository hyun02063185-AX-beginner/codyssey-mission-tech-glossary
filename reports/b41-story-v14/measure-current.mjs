// B4-1 v1.4 design — measure the CURRENT deployed story (v1.3) read-only.
// Usage: node measure-current.mjs <repoRootWithNodeModules> <outDir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('playwright');
const out = process.argv[3];
fs.mkdirSync(out, { recursive: true });

const BASE = 'https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/#/missions/main-M07/story?scene=';
const viewports = [[1920, 1080], [1440, 900], [1280, 720]];
const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
for (const [w, h] of viewports) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  for (let id = 1; id <= 13; id++) {
    await page.goto(BASE + id, { waitUntil: 'networkidle' });
    await page.waitForSelector(`[data-b41-scene="${id}"]`, { timeout: 20000 });
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => {
      const px = el => parseFloat(getComputedStyle(el).fontSize);
      const h1 = document.querySelector('.b41-qa h1');
      const msg = document.querySelector('.b41-message');
      const stage = document.querySelector('.b41-stage');
      const svgTexts = [...document.querySelectorAll('.b41-stage svg text')].filter(t => t.getBoundingClientRect().width > 0);
      const rendered = svgTexts.map(t => {
        const svg = t.ownerSVGElement;
        const ctm = t.getScreenCTM();
        return px(t) * (ctm ? Math.hypot(ctm.a, ctm.b) : 1);
      });
      const htmlTexts = [...stage.querySelectorAll('*')].filter(e => !e.closest('svg') && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getBoundingClientRect().width > 0).map(px);
      const all = [...rendered, ...htmlTexts];
      const cnt = (arr, lim) => arr.filter(v => v < lim - 0.05).length;
      const svg = stage.querySelector('svg.b41-wide, svg');
      const firstFold = stage.getBoundingClientRect().top;
      return {
        h1: h1 ? px(h1) : null,
        lead: msg ? px(msg) : null,
        leadChars: msg ? msg.textContent.length : 0,
        svgWidth: svg ? Math.round(svg.getBoundingClientRect().width) : null,
        svgScale: svg && svg.viewBox.baseVal ? +(svg.getBoundingClientRect().width / svg.viewBox.baseVal.width).toFixed(3) : null,
        texts: all.length,
        minPx: all.length ? +Math.min(...all).toFixed(1) : null,
        medianSvgPx: rendered.length ? +rendered.sort((a, b) => a - b)[Math.floor(rendered.length / 2)].toFixed(1) : null,
        below21: cnt(all, 21), below17: cnt(all, 17), below15: cnt(all, 15),
        stageTop: Math.round(firstFold),
        docHeight: document.documentElement.scrollHeight,
        overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      };
    });
    rows.push({ vp: `${w}x${h}`, scene: id, ...m });
    if (w !== 1440) await page.screenshot({ path: path.join(out, `cur-s${String(id).padStart(2, '0')}-${w}.png`) });
  }
  await ctx.close();
}
await browser.close();
const cols = Object.keys(rows[0]);
fs.writeFileSync(path.join(out, 'current-metrics.tsv'), [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n');
console.log([cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n'));
