// 학습 초안 화면 검수(Lead 작성). node screens.mjs <저장소> <node_modules가 있는 저장소> <캡처 폴더> [장면,장면…]
// 화면 단위로 병렬 실행한다. 시스템 Chrome 사용.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const [root, mods, out] = process.argv.slice(2, 5).map(p => path.resolve(p)), only = process.argv[5]?.split(',');
const { chromium } = createRequire(path.join(mods, 'package.json'))('@playwright/test');
const M = 'content/mission-stories/main-m09';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.md': 'text/markdown', '.png': 'image/png' };
const server = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'text/plain' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const origin = `http://127.0.0.1:${server.address().port}`, base = `${origin}/${M}/learning-draft/`;
fs.mkdirSync(out, { recursive: true });

// 원고를 앱과 별개로 읽는다
const plain = s => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<br>/g, '').replace(/[*`]/g, '').replace(/\s+/g, '');
const md = fs.readFileSync(path.join(root, M, 'screen-s1.md'), 'utf8'), want = {};
for (const m of md.matchAll(/^## ([ISN]\d+)\. (.+)\n\n([\s\S]*?)(?=^## |^---)/gm)) {
  const b = m[3], pick = k => plain(b.match(new RegExp(`^\\*\\*${k}\\*\\* (.+)$`, 'm'))?.[1] ?? '');
  want[m[1]] = { title: plain(m[2]), lead: plain(b.split('\n\n')[0]), p: pick('P'), next: pick('다음'), caution: pick('주의') };
}
const ids = [...Object.keys(want), 'SQ1', 'SQ2', 'SQ3', 'SQ4'].filter(id => !only || only.includes(id));
const need = { result: 26, key: 21, code: 20, sub: 17, ev: 16 }, issues = [], shapes = {};
let checked = 0;
const browser = await chromium.launch({ channel: 'chrome' });
const add = (at, l) => l.forEach(x => issues.push(`${at} ${x}`));

const figCheck = ({ need, deep }) => {
  const bad = [];
  for (const svg of document.querySelectorAll('svg.fig')) {
    const w = svg.getBoundingClientRect().width; if (!w) continue;
    const k = w / 1280, H = svg.viewBox.baseVal.height;
    const t = [...svg.querySelectorAll('text')].filter(e => e.textContent.trim()).map(e => {
      const b = e.getBBox(), role = Object.keys(need).find(c => e.classList.contains(c)), z = parseFloat(getComputedStyle(e).fontSize) * k;
      if (!role) bad.push(`역할 없음 ${e.textContent}`);
      else if (innerWidth >= 1280 && z < need[role] - .01) bad.push(`작은 글자 ${e.textContent} ${z.toFixed(1)}`);
      if (b.x < -1 || b.x + b.width > 1281 || b.y < -3 || b.y + b.height > H + 3) bad.push(`그림 밖 ${e.textContent}`);
      return [e, b];
    });
    t.forEach(([a, p], i) => t.slice(i + 1).forEach(([b, q]) => {
      const x = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), y = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
      if (x > 1 && y > 6) bad.push(`겹침 ${a.textContent} / ${b.textContent}`);
    }));
    if (!deep) continue;
    for (const [e, b] of t) for (const r of svg.querySelectorAll('rect')) {
      const q = r.getBBox(), cy = b.y + b.height / 2;
      if (q.width < 8 || cy < q.y || cy > q.y + q.height || /quiet|area/.test(r.getAttribute('class'))) continue;
      for (const X of [q.x, q.x + q.width]) if (b.x + 3 < X && b.x + b.width - 3 > X) bad.push(`상자 경계에 걸침 ${e.textContent}`);
    }
    const all = [...svg.querySelectorAll('path,rect,circle,text')], within = (g, q) => q.x > g.x && q.x < g.x + g.width && q.y > g.y && q.y < g.y + g.height;
    all.forEach((l, li) => {
      if (l.tagName !== 'path' || l.closest('marker') || l.classList.contains('box')) return;
      const n = l.getTotalLength(), pts = []; for (let a = 0; a <= n; a += 4) pts.push(l.getPointAtLength(a));
      for (const [e, b] of t) {
        if (e.textContent === '✕') continue;
        const c = { x: b.x + 2, y: b.y + b.height * .3, width: b.width - 4, height: b.height * .45 }, q = pts.find(p => within(c, p));
        if (q && !all.slice(li + 1, all.indexOf(e)).some(o => /rect|circle/.test(o.tagName) && !o.classList.contains('void') && within(o.getBBox(), q))) bad.push(`선이 글자를 지남 ${e.textContent}`);
      }
    });
  }
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) bad.push('가로 넘침');
  if (innerWidth >= 1280) for (const e of document.querySelectorAll('body *'))
    if (!e.closest('svg') && e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) bad.push(`15px 미만 ${e.textContent.trim().slice(0, 20)}`);
  return [...new Set(bad)];
};

async function run([w, h, id]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } }), errs = [], at = `${id} ${w}`;
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errs.push('오류 ' + e.message));
  page.on('console', m => m.type() === 'error' && errs.push('console ' + m.text()));
  page.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) errs.push('외부 요청 ' + r.url()); });
  page.on('response', r => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
  await page.goto(`${base}#${id}`); await page.waitForSelector('.story-slide h1'); await page.evaluate(() => document.fonts.ready);
  const x = want[id];
  if (w === 1440 && x) { const txt = plain(await page.locator('.story-slide').innerText()); for (const k of ['title', 'lead', 'next', 'caution']) if (x[k] && !txt.includes(x[k])) issues.push(`${at} 화면 원고 불일치 ${k}`); }
  for (const theme of w >= 1280 ? ['dark', 'light'] : ['dark']) {
    if (theme === 'light') await page.click('#theme');
    // 키와 단계가 함께 있으면 모든 조합을 본다(S06)
    const btns = page.locator('.controls [data-step]:visible'), keys = page.locator('.controls [data-key]:visible'), seek = page.locator('[data-seek]'), slide = await seek.count(), per = await btns.count(), kn = await keys.count(), n = slide ? +await seek.getAttribute('max') + 1 : Math.max(1, per) * Math.max(1, kn) * (per || kn ? 1 : 0); shapes[id] = n;
    for (let s = 0; s < Math.max(1, n); s++) {
      if (slide) await seek.fill(String(s)); else if (n) { if (kn && s % Math.max(1, per) === 0) await keys.nth(Math.floor(s / Math.max(1, per))).click(); if (per) await btns.nth(s % per).click(); }
      await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));
      checked++; add(`${at} ${theme} #${s}`, await page.evaluate(figCheck, { need, deep: w === 1440 && theme === 'dark' }));
      if (w === 1440 && theme === 'dark') await page.screenshot({ path: `${out}/${id}-${s}.png`, fullPage: true });
    }
  }
  if (await page.locator('.story-top-nav [data-p]').count()) {
    await page.click('.story-top-nav [data-p]'); const d = page.locator('.story-explanation');
    if (!await d.isVisible()) issues.push(`${at} P 안 열림`);
    if (w === 1440 && x) { const t = plain(await d.innerText()); if (!t.includes(x.p)) issues.push(`${at} P 원고 불일치`); if (await d.locator('details[open]').count()) issues.push(`${at} 답이 열려 있음`); }
    add(`${at} P`, await page.evaluate(figCheck, { need, deep: false }));
    await page.keyboard.press('Escape'); if (await d.isVisible()) issues.push(`${at} Esc로 P 안 닫힘`);
  }
  if (w === 1440) for (const u of new Set(await page.$$eval('a[href]', a => a.map(e => e.href)))) if (u.startsWith(origin) && !(u.startsWith(base) && u.includes('#')) && (await page.request.get(u)).status() >= 400) issues.push(`${at} 깨진 링크 ${u}`);
  add(at, [...new Set(errs)]); await page.close();
}
const jobs = ids.flatMap(id => [[1920, 1080, id], [1440, 900, id], [1280, 720, id], [390, 844, id]]);
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) { const j = jobs.shift(); try { await run(j); } catch (e) { issues.push(`${j} 실행 실패 ${e.message.split('\n')[0]}`); } } }));
console.log('화면', ids.length, '검사', checked, '단계', JSON.stringify(shapes)); console.log('문제', issues.length); const g = {}; for (const i of issues) { const m = i.match(/^(\S+ \S+(?: (?:dark|light) #\d+| P)?) (.*)$/) ?? [0, '?', i]; (g[m[2]] ??= []).push(m[1]); } for (const [k, v] of Object.entries(g)) console.log(k, '×' + v.length, [...new Set(v.map(x => x.split(' ')[0] + (x.match(/#\d+/)?.[0] ?? '')))].slice(0, 8).join(' '));
await browser.close(); server.close(); process.exitCode = issues.length ? 1 : 0;
