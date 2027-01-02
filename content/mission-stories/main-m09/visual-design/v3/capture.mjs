// 시안 v3 측정과 캡처. 사용: node capture.mjs <node_modules가 있는 저장소>
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../../..');
const { chromium } = createRequire(path.join(process.argv[2], 'package.json'))('@playwright/test');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/${path.relative(root, here)}`;
const browser = await chromium.launch({ channel: 'chrome' });
let checked = 0, bad = 0;
const check = () => {
  const need = { result: 26, key: 21, code: 20, sub: 17, ev: 16 }, issues = [];
  for (const svg of document.querySelectorAll('svg.fig')) {
    const k = svg.getBoundingClientRect().width / 1280, H = svg.viewBox.baseVal.height, all = [...svg.querySelectorAll('path,rect,circle,ellipse,text')].filter(e => !e.closest('marker'));
    const inside = (b, x, y) => x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height;
    const texts = all.filter(e => e.tagName === 'text' && e.textContent.trim()).map(t => {
      const b = t.getBBox(), size = parseFloat(getComputedStyle(t).fontSize) * k, role = Object.keys(need).find(c => t.classList.contains(c));
      if (size < need[role]) issues.push(`작은 글자 ${t.textContent} ${size.toFixed(1)}`);
      if (b.x < 0 || b.x + b.width > 1280 || b.y < -3 || b.y + b.height > H + 3) issues.push(`그림 밖 ${t.textContent}`);
      // 글자를 담은 가장 작은 상자의 가로를 넘는지 본다
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2, home = all.filter(e => e.tagName === 'rect' && inside(e.getBBox(), cx, cy)).map(e => e.getBBox()).sort((p, q) => p.width * p.height - q.width * q.height)[0];
      if (home && (b.x < home.x + 2 || b.x + b.width > home.x + home.width - 2)) issues.push(`상자 넘침 ${t.textContent}`);
      return [t, b];
    });
    texts.forEach(([a, p], i) => texts.slice(i + 1).forEach(([b, q]) => {
      const x = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), y = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
      if (x > 1 && y > 6) issues.push(`글자 겹침 ${a.textContent} / ${b.textContent}`);
    }));
    all.forEach((line, li) => {
      if (line.tagName !== 'path' || !/\bl-/.test(line.getAttribute('class'))) return;
      const n = line.getTotalLength();
      for (const [t, b] of texts) {
        const core = { x: b.x + 1, y: b.y + b.height * .25, width: b.width - 2, height: b.height * .55 }, ti = all.indexOf(t);
        for (let at = 0; at <= n; at += 3) {
          const q = line.getPointAtLength(at);
          if (t.textContent === '✕' || !inside(core, q.x, q.y)) continue;
          if (!all.slice(li + 1, ti).some(e => /rect|circle/.test(e.tagName) && !e.classList.contains('void') && !e.classList.contains('highlight') && inside(e.getBBox(), q.x, q.y))) { issues.push(`선이 글자를 지남 ${t.textContent}`); break; }
        }
      }
    });
  }
  for (const e of document.querySelectorAll('.story-slide *, dialog[open] *')) if (!e.closest('svg') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) issues.push(`작은 글자 ${e.textContent.slice(0, 20)}`);
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) issues.push('가로 넘침');
  const top = Math.round(document.querySelector('svg.fig').getBoundingClientRect().top + scrollY);
  return { issues, top };
};
const jobs = [[1920, 1080], [1440, 900], [1280, 720]].flatMap(size => ['i0', 'i1', 'sq3'].flatMap(v => ['dark', 'light'].flatMap(theme => [0, 1].map(p => [...size, v, theme, p]))));
async function screen(w, h, v, theme, p) {
  const page = await browser.newPage({ viewport: { width: w, height: h } }), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('requestfailed', r => errors.push(r.url()));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(`${base}/${v}.html?theme=${theme}&p=${p}`); await page.waitForSelector('body[data-ready]'); await page.evaluate(() => document.fonts.ready);
  const { issues, top } = await page.evaluate(check);
  checked++; bad += issues.length + errors.length;
  if (issues.length || errors.length) console.log(v, w, theme, p, issues, errors);
  if (!p && theme === 'dark') console.log(v, w, '첫 그림의 시작', top, '/ 화면 높이', h);
  if ((w === 1440 && !p) || (w === 1920 && p && theme === 'dark')) await page.screenshot({ path: path.join(here, 'images', `${v}-${w}-${theme}${p ? '-p' : ''}.png`), fullPage: !p });
  await page.close();
}
// 서로 독립된 화면이므로 네 개씩 동시에 연다.
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await screen(...jobs.shift()); }));
console.log(`확인한 화면 ${checked}개, 문제 ${bad}개`);
await browser.close(); server.close(); process.exitCode = bad ? 1 : 0;
