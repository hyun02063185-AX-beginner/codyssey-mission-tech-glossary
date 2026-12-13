// B4-1 v1.4 시안 캡처·측정. Usage: node capture-mockups.mjs <repoRootWithNodeModules> <baseUrl> <outDir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('playwright');
const base = process.argv[3];
const out = process.argv[4];
fs.mkdirSync(out, { recursive: true });

const scenes = ['05', '07', '09'];
const viewports = [[1920, 1080], [1440, 900], [1280, 720], [1000, 720]];
const roleMin = { 'u-result': 26, 'u-key': 21, 'u-code-key': 20, 'u-sub': 17, 'u-evidence': 16, 'u-meta': 15,
  'story-role-result': 26, 'story-role-key': 21, 'story-role-code-key': 20, 'story-role-sub': 17, 'story-role-evidence': 16 };
const states = [
  { name: 'default', q: '' },
  { name: 'p', q: '&p=1' },
  { name: 'p-index', q: '&p=1&index=1' },
  { name: 'index', q: '&index=1' },
];
const extra = { '05': [{ name: 'test', q: '&account=2' }], '07': [{ name: 'file', q: '&path=file&step=2' }, { name: 'mid', q: '&step=3' }], '09': [{ name: 'cpu', q: '&cond=cpu-rounded' }, { name: 'down-ufw', q: '&cond=ufw-off&agent=stopped' }] };

const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
for (const [w, h] of viewports) {
  for (const theme of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    for (const s of scenes) {
      const list = w === 1000 ? [states[0]] : theme === 'dark' ? [...states, ...extra[s]] : [states[0], states[1], ...extra[s]];
      for (const st of list) {
        await page.goto(`${base}/scene-${s}.html?theme=${theme}${st.q}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(150);
        const m = await page.evaluate(roleMin => {
          const fs = el => parseFloat(getComputedStyle(el).fontSize);
          const scale = el => { const c = el.getScreenCTM(); return c ? Math.hypot(c.c, c.d) : 1; };
          const slide = document.querySelector('.story-slide');
          const sr = slide.getBoundingClientRect();
          const cs = getComputedStyle(slide);
          const contentW = sr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
          const texts = [];
          // SVG: every text node, sized by its own element (text or tspan), vertical scale
          const roots = [slide, ...document.querySelectorAll('dialog[open]')];
          for (const root of roots) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) {
              const n = walker.currentNode, el = n.parentElement;
              if (!n.textContent.trim() || !visible(el)) continue;
              texts.push({ px: el.closest('svg') ? fs(el) * scale(el) : fs(el), el });
            }
          }
          const roleFails = [];
          for (const { px, el } of texts) {
            const cls = [...(el.closest('[class*="u-"],[class*="story-role-"]')?.classList || [])].find(c => c in roleMin);
            if (cls && px < roleMin[cls] - 0.05) roleFails.push(`${cls}:${px.toFixed(1)}:${el.textContent.trim().slice(0, 20)}`);
          }
          const all = texts.map(t => t.px);
          const vis = document.querySelector('.b41v-visual').getBoundingClientRect();
          const p = document.getElementById('story-explanation');
          const idx = document.querySelector('.story-index-slot');
          return {
            frameW: document.documentElement.dataset.frameWidth,
            slideX: Math.round(sr.left), contentW: Math.round(contentW),
            h1: fs(slide.querySelector('h1')), lead: fs(slide.querySelector('.story-lead')),
            minPx: +Math.min(...all).toFixed(1), below15: all.filter(v => v < 14.95).length,
            roleFails: roleFails.length, roleFailSample: roleFails.slice(0, 3).join(' | '),
            visualTop: Math.round(vis.top), firstFoldVisual: vis.top < innerHeight - 120,
            docH: document.documentElement.scrollHeight,
            overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth),
            pMode: p.dataset.storyP || '-', indexMode: idx.dataset.storyIndex || '-',
          };
        }, roleMin);
        rows.push({ vp: `${w}x${h}`, theme, scene: s, state: st.name, ...m });
        const file = `v14-s${s}-${w}-${theme}${st.name === 'default' ? '' : '-' + st.name}.png`;
        await page.screenshot({ path: path.join(out, file), fullPage: !['p', 'p-index', 'index'].includes(st.name) });
      }
    }
    await ctx.close();
  }
}
await browser.close();
const cols = Object.keys(rows[0]);
const tsv = [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n';
fs.writeFileSync(path.join(out, 'mockup-metrics.tsv'), tsv);
console.log(tsv);
