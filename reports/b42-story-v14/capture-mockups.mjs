// B4-2 v1.4 시안 측정 · 캡처. Usage: node capture-mockups.mjs <repoWithNodeModules> <baseUrl> <outDir>
// 측정: 본문 + 열린 P/인덱스 대화상자의 모든 글자 노드, SVG는 <tspan>까지 글자 크기 × 세로 배율 hypot(c, d).
// 역할 미달: SVG 역할 클래스(u-result 26 · u-key 21 · u-code 20 · u-sub 17 · u-ev 16 · u-meta 15)별 하한, HTML은 15px 하한.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('@playwright/test');
const [, , , base, out] = process.argv; fs.mkdirSync(out, { recursive: true });
// 첫 상태 = 패널 조합을 재는 완료 상태, 이어서 기본(처음) 상태 · 중간 상태
const screens = { '4-4': ['limit=256&done=128,200', 'start', 'limit=200&step=0'], '5-2': [''], '6-2': ['step=4', 'start', 'step=2'], 'SQ-2': ['method=Round-Robin&step=15', 'start', 'method=Priority&step=15'] };
const vps = [[1920, 1080], [1440, 900], [1280, 720]];
const rows = [];
const browser = await chromium.launch();
async function measure(page) {
  return page.evaluate(() => {
    const role = { 'u-result': 26, 'u-key': 21, 'u-code': 20, 'u-sub': 17, 'u-ev': 16, 'u-meta': 15 };
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const scope = [document.querySelector('.story-slide'), ...document.querySelectorAll('dialog[open]')];
    let min = 99, below15 = 0, roleMiss = 0, n = 0;
    for (const root of scope) for (const e of root.querySelectorAll('*')) {
      if (!vis(e) || !own(e)) continue;
      let px = parseFloat(getComputedStyle(e).fontSize), need = 15;
      if (e.closest('svg')) {
        const c = e.getScreenCTM(); px *= c ? Math.hypot(c.c, c.d) : 1;
        const t = e.closest('text'); const cls = [...(e.classList), ...(t ? t.classList : [])].find(k => role[k]); need = cls ? role[cls] : 15;
      }
      n++; min = Math.min(min, px); if (px < 15 - .05) below15++; if (px < need - .05) roleMiss++;
    }
    const slide = document.querySelector('.story-slide'), cs = getComputedStyle(slide);
    const content = slide.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const fig = document.querySelector('.v-figure').getBoundingClientRect();
    return { frameW: document.documentElement.dataset.frameWidth, contentW: Math.round(content), texts: n, minPx: +min.toFixed(1), below15, roleMiss,
      overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth), figTop: Math.round(fig.top + scrollY), docH: document.documentElement.scrollHeight,
      p: document.getElementById('story-explanation').dataset.storyP || '-', index: document.querySelector('.story-index-slot').dataset.storyIndex || '-' };
  });
}
for (const [w, h] of vps) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', e => console.error('PAGEERROR', e.message));
  for (const [id, states] of Object.entries(screens)) for (const theme of ['dark', 'light']) for (const panel of ['', 'p=1', 'index=1', 'p=1&index=1']) for (const st of states) {
    if (theme === 'light' && panel.includes('index')) continue;
    if (st !== states[0] && panel) continue;
    const qs = [`theme=${theme}`, panel, st === 'start' ? '' : st].filter(Boolean).join('&');
    await page.goto(`${base}/screen-${id}.html?${qs}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(150);
    const m = await measure(page);
    const tag = `${id}-${w}-${theme}${panel ? '-' + panel.replace(/=1/g, '').replace('&', '+') : ''}${st ? '-' + st.split('&')[0].replace('=', '') : ''}`;
    rows.push({ state: tag, ...m });
    if (!panel || w === 1440 || (w === 1920 && panel === 'p=1&index=1')) await page.screenshot({ path: path.join(out, `v14-${tag}.png`), fullPage: !panel });
  }
  await page.close();
}
{ const page = await browser.newPage({ viewport: { width: 1000, height: 720 } });
  for (const id of Object.keys(screens)) { await page.goto(`${base}/screen-${id}.html`, { waitUntil: 'networkidle' }); const m = await measure(page); rows.push({ state: `${id}-1000-dark`, ...m }); await page.screenshot({ path: path.join(out, `v14-${id}-1000-dark.png`), fullPage: true }); }
  await page.close(); }
await browser.close();
const cols = Object.keys(rows[0]);
const tsv = [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n';
fs.writeFileSync(path.join(out, 'mockup-metrics.tsv'), tsv); console.log(tsv);
