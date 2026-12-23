// B6-1 v0.3 시안 캡처·측정. 사용: node capture.mjs <저장소 루트> <출력 폴더> [화면 id]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(path.resolve(process.argv[2], 'package.json'))('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(process.argv[3]); fs.mkdirSync(out, { recursive: true });
const ids = fs.readdirSync(here).filter(f => /^[a-z0-9-]+\.html$/.test(f)).map(f => f.slice(0, -5)).filter(f => !process.argv[4] || f === process.argv[4]);
const min = { r: 26, k: 21, c: 20, s: 17, e: 16, m: 18, n: 20 };
const browser = await chromium.launch({ channel: 'chrome' }); const rows = [];
await Promise.all([[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844]].map(async ([w, h]) => {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  for (const id of ids) for (const theme of w >= 1280 ? ['dark', 'light'] : ['dark']) {
    await page.goto(`${pathToFileURL(path.join(here, id + '.html'))}?theme=${theme}`); await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(min => {
      const svg = document.querySelector('figure svg'), box = svg.getBoundingClientRect(), k = box.width / 1280, small = [], out = [], hit = [];
      const ts = [...svg.querySelectorAll('text')].map(t => ({ t, b: t.getBBox(), n: t.textContent, px: parseFloat(getComputedStyle(t).fontSize) * k }));
      for (const { t, b, n, px } of ts) { const c = [...t.classList].find(c => c in min); if (!c || px < min[c] - .05) small.push(`${n}:${px.toFixed(1)}`); if (b.x < -1 || b.x + b.width > 1281 || b.y + b.height > svg.viewBox.baseVal.height + 1) out.push(n); }
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i].b, b = ts[j].b; if (a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y + 5 < b.y + b.height - 5 && b.y + 5 < a.y + a.height - 5) hit.push(`${ts[i].n}×${ts[j].n}`); }
      // 글자가 자기 상자를 넘는지: 글자 시작점을 담는 가장 작은 상자 기준
      const rs = [...svg.querySelectorAll('rect')].map(r => r.getBBox()), spill = [];
      for (const { b, n } of ts) { const cy = b.y + b.height / 2, cx = b.x + 2, inb = rs.filter(r => r.width > 30 && cx > r.x && cx < r.x + r.width && cy > r.y && cy < r.y + r.height).sort((p, q) => p.width * p.height - q.width * q.height)[0]; if (inb && b.x + b.width > inb.x + inb.width - 3) spill.push(n); }
      const nb = document.querySelector('.caution').getBoundingClientRect(); return { figBottom: Math.round(box.bottom), cautionBottom: Math.round(nb.bottom), figTop: Math.round(box.top), figH: Math.round(box.height), docH: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, h1: getComputedStyle(document.querySelector('h1')).fontSize, small, out, hit, spill };
    }, min);
    rows.push({ id, vp: `${w}x${h}`, theme, figTop: m.figTop, figH: m.figH, figBottom: m.figBottom, cautionBottom: m.cautionBottom, docH: m.docH, figFits: m.figBottom <= h ? 1 : 0, pageFits: m.docH <= h ? 1 : 0, over: m.over, h1: m.h1, small: w >= 1280 ? m.small.length : '-', out: m.out.join('|') || 0, hit: m.hit.join('|') || 0, spill: m.spill.join('|') || 0 });
    if (w === 1920 || (w === 1280 && theme === 'dark')) await page.screenshot({ path: path.join(out, `${id}-${w}-${theme}.png`), fullPage: true });
  }
}));
await browser.close(); rows.sort((a, b) => (a.id + a.vp + a.theme).localeCompare(b.id + b.vp + b.theme));
const cols = Object.keys(rows[0]); fs.writeFileSync(path.join(out, 'metrics.tsv'), [cols.join('\t'), ...rows.map(r => cols.map(c => r[c]).join('\t'))].join('\n') + '\n');
const bad = rows.filter(r => r.over > 0 || r.small > 0 || r.out || r.hit || r.spill || (w1280(r) && !r.figFits)); function w1280(r) { return !r.vp.startsWith('1000') && !r.vp.startsWith('390'); }
for (const r of rows.filter(r => r.vp === '1280x720' && r.theme === 'dark')) console.log(r.id, 'fig', r.figTop, '→', r.figBottom, 'caution', r.cautionBottom, 'page', r.docH);
console.log(`${rows.length} states, ${bad.length} with issues`); for (const r of bad.filter(r => r.vp === '1280x720' && r.theme === 'dark' || r.over > 0)) console.log(JSON.stringify(r));
