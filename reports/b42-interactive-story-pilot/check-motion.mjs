// 전환 중간 프레임(test-results/motion-*.png)과 글자 대비 측정. 저장소 루트에서: node reports/b42-interactive-story-pilot/check-motion.mjs
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { chromium } from '@playwright/test';
const url = pathToFileURL(path.resolve('prototypes/b42-deadlock-pilot/index.html')).href;
const b = await chromium.launch({ channel: 'chrome' });
async function motion([from, tag]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1200 } }); await p.goto(url + '#' + from); await p.waitForTimeout(900);
  await p.getByRole('button', { name: '다음 단계' }).click();
  for (let i = 0; i < 4; i++) { await p.screenshot({ path: `test-results/motion-${tag}-${i}.png` }); await p.waitForTimeout(120); }
}
async function contrast(theme) {
  const low = new Set(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
  for (const [n, k] of [[9, 7], [10, 7], [11, 8]]) for (let s = 1; s <= k; s++) {
    await p.goto('about:blank'); await p.goto(`${url}#${n}-${s}`); await p.waitForTimeout(750);
    const r = await p.evaluate(() => {
      const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), L = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
      const res = [];
      for (const e of document.querySelectorAll('body *')) {
        if (![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()) || /SCRIPT|STYLE|OPTION/.test(e.tagName) || e.disabled) continue;
        const q = e.getBoundingClientRect(); if (!q.width || getComputedStyle(e).visibility === 'hidden') continue;
        const fg = rgb(e.closest('svg') ? getComputedStyle(e).fill : getComputedStyle(e).color); let bg;
        if (e.closest('svg')) for (const x of e.closest('svg').querySelectorAll('rect')) { const t = x.getBoundingClientRect(), f = rgb(getComputedStyle(x).fill); if (f.length >= 3 && f[3] !== 0 && t.left <= q.left + 1 && t.right >= q.right - 1 && t.top <= q.top + 4 && t.bottom >= q.bottom - 4) bg = f; }
        for (let a = e.closest('svg') ?? e; !bg && a; a = a.parentElement) { const f = rgb(getComputedStyle(a).backgroundColor); if (f.length === 3 || f[3] === 1) bg = f; }
        const [x, y] = [L(fg), L(bg)].sort((m, n) => n - m), c = (x + .05) / (y + .05); if (c < 4.5) res.push(c.toFixed(2) + ' ' + e.textContent.trim().slice(0, 24));
      } return res; });
    r.forEach(x => low.add(x));
  }
  console.log('대비 4.5 미만', theme, [...low].join(' | ') || '없음');
}
await Promise.all([motion(['11-1', 'axis']), motion(['10-1', 'edge']), contrast('dark'), contrast('light')]); await b.close();
