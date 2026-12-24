// B4-2 R2 웹 화면 측정 · 캡처. 먼저 `npx vite --host 127.0.0.1 --port 4173`을 켠다.
// Usage (저장소 루트): node reports/b42-learning-r2/capture.mjs [outDir]   (R1 시안용 판은 c259cbc)
// 설치된 Chrome을 쓴다(Playwright 브라우저 설치 불필요). 페이지 6개를 동시에 돌린다.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const out = path.resolve(process.argv[2] ?? 'reports/b42-learning-r2/shots');
fs.mkdirSync(out, { recursive: true });
const base = (process.env.BASE_URL ?? 'http://127.0.0.1:4173') + '/#/missions/main-M08/story?screen=';

const jobs = [];
for (const id of [...Array.from({ length: 12 }, (_, i) => String(i + 1)), 'SQ-1', 'SQ-2', 'SQ-3']) {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720]]) for (const theme of ['dark', 'light']) jobs.push({ id, w, h, theme, p: false });
  jobs.push({ id, w: 1440, h: 900, theme: 'dark', p: true }, { id, w: 1920, h: 1080, theme: 'light', p: true });
  jobs.push({ id, w: 1000, h: 720, theme: 'dark', p: false }, { id, w: 390, h: 844, theme: 'dark', p: false });
}

function measure() {
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const scope = [document.querySelector('.story-slide'), ...document.querySelectorAll('dialog[open]')];
  let minPx = 99; const small = [];
  for (const node of scope) for (const e of node.querySelectorAll('*')) {
    if (!visible(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    let px = parseFloat(getComputedStyle(e).fontSize);
    if (e.closest('svg')) { const m = e.getScreenCTM(); px *= m ? Math.hypot(m.c, m.d) : 1; }
    minPx = Math.min(minPx, px); if (px < 14.95) small.push(e.textContent.trim().slice(0, 24));
  }
  const overlaps = [], outside = [];
  for (const svg of document.querySelectorAll('.story-slide svg')) {
    const box = svg.getBoundingClientRect();
    const texts = [...svg.querySelectorAll('text')].filter(visible).map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() })).filter(x => x.t);
    for (const { t, r } of texts) if (r.left < box.left - 2 || r.right > box.right + 2) outside.push(t.slice(0, 30));
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 3 && y > Math.min(a.height, b.height) * .35) overlaps.push(texts[i].t.slice(0, 24) + ' × ' + texts[j].t.slice(0, 24));
    }
  }
  const h1 = document.querySelector('.story-slide h1'), svg = document.querySelector('.story-slide svg');
  const words = [...document.querySelectorAll('.story-slide :is(.story-lead,.story-caution,.story-next)')].map(e => e.textContent).join('').length;
  return { minPx: +minPx.toFixed(1), small, overlaps, outside, overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    title: h1?.textContent, h1Px: h1 && getComputedStyle(h1).fontSize, figTop: svg && Math.round(svg.getBoundingClientRect().top + scrollY), docH: document.documentElement.scrollHeight, bodyChars: words };
}

const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
async function worker() {
  for (let job; (job = jobs.shift());) {
    const { id, w, h, theme, p } = job, name = `${id}-${w}-${theme}${p ? '-P' : ''}`, errors = [];
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !m.text().includes('favicon')) errors.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(r.status() + ' ' + r.url()); });
    try {
      await page.goto(base + id, { waitUntil: 'load', timeout: 30000 });
      await page.locator(`[data-b42-screen="${id}"] h1`).waitFor({ timeout: 30000 });
      if (p) { await page.getByRole('button', { name: '설명 (P)' }).first().click(); await page.locator('#story-explanation').waitFor(); }
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      rows.push({ name, ...(await page.evaluate(measure)), errors });
      await page.screenshot({ path: path.join(out, name + '.png'), fullPage: !p });
    } catch (e) { rows.push({ name, errors: [...errors, e.message.split('\n')[0]] }); }
    await page.close();
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await browser.close();
rows.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
const bad = r => r.errors.length || r.overflowX || r.small?.length || r.overlaps?.length || r.outside?.length;
fs.writeFileSync(path.join(out, 'metrics.json'), JSON.stringify(rows, null, 1) + '\n');
for (const r of rows) console.log(bad(r) ? 'CHECK' : 'ok   ', r.name, `min=${r.minPx} figTop=${r.figTop} docH=${r.docH} chars=${r.bodyChars}`,
  bad(r) ? JSON.stringify({ errors: r.errors, overflowX: r.overflowX, small: r.small, overlaps: r.overlaps, outside: r.outside }) : '');
console.log(`${rows.length} states, ${rows.filter(bad).length} to check`);
