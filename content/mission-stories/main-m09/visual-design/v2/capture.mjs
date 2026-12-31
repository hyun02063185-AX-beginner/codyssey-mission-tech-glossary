// 시안 측정과 캡처. 사용: node capture.mjs <node_modules가 있는 저장소> [출력 폴더]
// 시스템 Chrome을 새 프로필로 띄운다. 이미지와 함께 글자 크기, 가로 넘침, 그림 밖 글자를 확인한다.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../../../../..');
const { chromium } = createRequire(path.join(process.argv[2], 'package.json'))('@playwright/test');
const out = process.argv[3] ?? path.join(here, 'images');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/${path.relative(root, here)}`;
const browser = await chromium.launch({ channel: 'chrome' });
const steps = { i1: 5, sq1: 4, s03: 4, s04: 4, s05: 4, n1: 4, 'sq2-fnv': 3, 'sq2-shrink': 4, n2: 4, n3: 3, s06: 5 }, main = { i1: 4, sq1: 3, s03: 3, s04: 3, s05: 3, n1: 2, 'sq2-fnv': 2, 'sq2-shrink': 3, n2: 3, n3: 2, s06: 4 };
const shotP = ['s05', 's06'];
const need = { result: 26, key: 21, code: 20, sub: 17, ev: 16 };
let bad = 0, checked = 0;
fs.mkdirSync(out, { recursive: true });
// 화면은 크기별로 한 번만 열고, 단계·테마·P는 화면의 버튼으로 바꾼다.
async function screen(w, h, v) {
  const page = await browser.newPage({ viewport: { width: w, height: h } }), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('requestfailed', r => errors.push(r.url()));
  await page.goto(`${base}/${v}.html`); await page.evaluate(() => document.fonts.ready);
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.click('#theme');
    for (let s = 0; s < steps[v]; s++) { await page.click(`[data-step="${s}"]`); await check(page, errors, w, theme, v, 0, s); }
    if (v === 's06') for (const k of 'DBAC') { // 다른 키를 GET한 상태도 모두 검사
      await page.click(`[data-key="${k}"]`);
      if (k !== 'C') for (let s = 0; s < 5; s++) { await page.click(`[data-step="${s}"]`); await check(page, errors, w, theme, v, 0, s, k); }
    }
    await page.click(`[data-step="${main[v]}"]`);
    await page.click('.story-top-actions [data-p]'); await check(page, errors, w, theme, v, 1, main[v]);
    await page.click('#p-close');
  }
  await page.close();
}
async function check(page, errors, w, theme, v, p, s, key = '') {
  const r = await page.evaluate(({ need, lines }) => {
    const issues = [], svg = document.querySelector('svg.fig'), k = svg.getBoundingClientRect().width / 1280, H = svg.viewBox.baseVal.height;
    const boxes = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => {
      const b = t.getBBox(), size = parseFloat(getComputedStyle(t).fontSize) * k, role = Object.keys(need).find(c => t.classList.contains(c));
      if (size < need[role]) issues.push(`작은 글자 ${t.textContent} ${size.toFixed(1)}`);
      if (b.x < -1 || b.x + b.width > 1281 || b.y < -3 || b.y + b.height > H + 3) issues.push(`그림 밖 ${t.textContent}`);
      return [t.textContent, b];
    });
    boxes.forEach(([a, p], i) => boxes.slice(i + 1).forEach(([b, q]) => {
      const x = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), y = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
      if (x > 1 && y > 6) issues.push(`글자 겹침 ${a} / ${b}`);
    }));
    // 선이 글자를 지나는지(그림 좌표라 화면 크기·테마와 무관하므로 한 조합에서만 본다): 글자 뒤에 불투명한 상자가 더 늦게 그려졌으면 가려지므로 뺀다.
    const all = [...svg.querySelectorAll('path,rect,circle,text')], inside = (b, x, y) => x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height;
    if (lines) all.forEach((line, li) => {
      if (line.tagName !== 'path' || line.closest('marker') || line.classList.contains('box')) return;
      const n = line.getTotalLength();
      for (const t of svg.querySelectorAll('text')) {
        const b = t.getBBox(), ti = all.indexOf(t), core = { x: b.x + 2, y: b.y + b.height * .3, width: b.width - 4, height: b.height * .45 };
        for (let at = 0; at <= n; at += 3) {
          const q = line.getPointAtLength(at);
          if (t.textContent === '✕' || !inside(core, q.x, q.y)) continue;
          const cover = all.slice(li + 1, ti).some(e => /rect|circle/.test(e.tagName) && !e.classList.contains('void') && inside(e.getBBox(), q.x, q.y));
          if (!cover) { issues.push(`선이 글자를 지남 ${t.textContent}`); break; }
        }
      }
    });
    document.querySelectorAll('.story-slide *, dialog[open] *').forEach(e => {
      if (!e.closest('svg') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) issues.push(`작은 글자 ${e.textContent.slice(0, 20)}`);
    });
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) issues.push('가로 넘침');
    const slide = document.querySelector('.story-slide').getBoundingClientRect().width;
    if (slide > 1328 || k * 1280 > 1280.5) issues.push(`폭 초과 ${slide}`);
    return { issues, width: Math.round(document.querySelector('.story-slide').getBoundingClientRect().width), content: Math.round(k * 1280) };
  }, { need, lines: w === 1920 && theme === 'dark' && !p });
  checked++; bad += r.issues.length + errors.length;
  if (r.issues.length || errors.length) console.log(v + key, s, w, theme, p, r.issues, errors);
  if (w === 1920 && theme === 'dark' && s === main[v] && !p) console.log(v, '외곽', r.width, '내용', r.content);
  const save = !key && (!p && theme === 'dark' && w === 1920 || !p && theme === 'light' && w === 1920 && s === main[v] || !p && theme === 'dark' && w === 1280 && s === main[v] || p && theme === 'dark' && w === 1920 && shotP.includes(v)) || key === 'A' && s === 4 && w === 1920 && theme === 'dark';
  if (save) await page.screenshot({ path: path.join(out, `${v}${key && '-get' + key}-step${s}-${w}-${theme}${p ? '-p' : ''}.png`), fullPage: true });
}
const jobs = Object.keys(steps).flatMap(v => [[1920, 1080, v], [1440, 900, v], [1280, 720, v]]);
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await screen(...jobs.shift()); }));
console.log(`확인한 화면 ${checked}개, 문제 ${bad}개`);
await browser.close(); server.close();
process.exitCode = bad ? 1 : 0;
