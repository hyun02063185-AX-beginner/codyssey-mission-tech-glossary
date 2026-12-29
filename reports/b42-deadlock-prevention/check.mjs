// DP 시안 자동 검사와 캡처. 저장소 루트에서: node reports/b42-deadlock-prevention/check.mjs <부분> [캡처 폴더]
// 부분은 rules · DP-1 · DP-2 · DP-3 · behaviour. 서로 독립이라 동시에 실행할 수 있다. 빼면 모두 차례로 실행한다.
// 서버 없이 file://로 열고 설치된 Chrome을 쓴다. 시각 판정은 캡처를 보고 따로 한다.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const part = process.argv[2] ?? 'all', on = p => part === 'all' || part === p;
const out = path.resolve(process.argv[3] ?? 'test-results/b42-deadlock-prevention');
fs.mkdirSync(out, { recursive: true });
const url = pathToFileURL(path.resolve('prototypes/b42-deadlock-prevention-pilot/index.html')).href;
const script = fs.readFileSync('content/mission-stories/main-m08/story-dp-content-v0.1.md', 'utf8');
const fails = []; let checks = 0;
const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const norm = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

const browser = await chromium.launch({ channel: 'chrome' });
async function open(hash, { w = 1440, h = 900, theme = 'dark', reduced = 'reduce', query = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced });
  await ctx.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
  const page = await ctx.newPage();
  page.on('pageerror', e => fails.push(`오류 ${hash}: ${e.message}`));
  await page.goto(url + query + '#' + hash);
  return page;
}
const probe = () => {
  const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const small = [], overlaps = [], outside = [], targets = [];
  const svg = document.querySelector('#figure'), frame = svg.getBoundingClientRect(), scale = frame.width / svg.viewBox.baseVal.width;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement; if (!n.data.trim() || !vis(e) || e.closest('script,style,select')) continue;
    const px = parseFloat(getComputedStyle(e).fontSize) * (svg.contains(e) ? scale : 1);
    if (px < 14.99) small.push(`${n.data.trim()} ${px.toFixed(1)}`);
  }
  const texts = [...svg.querySelectorAll('text')].map(t => [t.textContent, t.getBoundingClientRect()]);
  texts.forEach(([t, a], i) => {
    if (a.left < frame.left - 1 || a.right > frame.right + 1 || a.top < frame.top - 1 || a.bottom > frame.bottom + 1) outside.push(t);
    for (const [u, b] of texts.slice(i + 1)) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5) overlaps.push(`${t} × ${u}`);
  });
  for (const e of document.querySelectorAll('button,select,summary,footer a')) if (vis(e)) { const r = e.getBoundingClientRect(); if (r.width < 43.9 || r.height < 43.9) targets.push(e.textContent.trim() || e.ariaLabel); }
  return { small, overlaps, outside, targets, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};

// 1. 시뮬레이션 규칙과 원고 표
if (on('rules')) {
  const page = await open('DP-3-none-4');
  const r = await page.evaluate(() => Object.fromEntries(Object.entries(__sim.methods).map(([id, m]) => [id, {
    name: m.name, one: m.one, two: m.two, last: m.last, finish: __sim.finish(m), cycle: m.one.map((_, i) => __sim.isCycle(m, i + 1)) }])));
  for (const [id, m] of Object.entries(r)) {
    ok(m.one.length === 10 && m.two.length === 10, `${id} 칸 수`);
    m.one.forEach((a, i) => ok(!a.h.some(x => m.two[i].h.includes(x)), `${id} ${i + 1}칸 같은 자원을 둘이 가짐`));
    for (const row of [m.one, m.two]) row.forEach((s, i) => { if (s.k === 'done' && i) ok(['work', 'done'].includes(row[i - 1].k), `${id} 일하지 않고 완료`); });
    const cyc = m.cycle.flatMap((c, i) => c ? [i + 1] : []);
    const want = id === 'none' ? [4, 5, 6, 7, 8, 9, 10] : id === 'recover' ? [4] : [];
    ok(JSON.stringify(cyc) === JSON.stringify(want), `${id} 고리 ${cyc}`);
    ok(id === 'none' ? m.finish === null : m.finish === m.last, `${id} 완료 ${m.finish}`);
    // 원고 표
    [m.one, m.two].forEach((row, j) => {
      const cells = script.match(new RegExp(`^\\| ${m.name} · 작업 ${j + 1} \\|(.+)\\|$`, 'm'))[1].split('|').map(s => s.trim());
      let prev = '';
      row.forEach((s, i) => {
        const c = cells[i] === '〃' ? prev : cells[i]; prev = c;
        const say = s.k === 'idle' ? '–' : s.k === 'done' ? (row[i - 1].k === 'done' ? '' : '완료') : s.k === 'back' ? '되돌림'
          : s.h.join('') + (s.k === 'wait' ? (s.h.length ? `, ${s.w[0]} 대기` : '대기') : '');
        ok(c === say, `${id} 작업 ${j + 1} ${i + 1}칸 원고 "${c}" 시안 "${say}"`);
      });
    });
  }
  // 교착 직전에 '풀린다'고 말하지 않는다 (독립 검토 1번)
  for (const [h, freed] of [['none-3', false], ['recover-3', false], ['recover-6', true], ['batch-2', true], ['order-3', true], ['rollback-4', true]]) {
    await page.evaluate(x => { location.hash = '#DP-3-' + x; }, h);
    await page.waitForFunction(x => document.querySelector('#position').textContent.startsWith(x + ' /'), h.split('-')[1]);
    ok((await page.locator('#figure').textContent()).includes('기다리면 풀린다') === freed, `${h} 가운데 문구`);
  }
  // 화면 문장 = 원고
  const strings = await page.evaluate(() => { const o = []; const f = v => typeof v === 'string' ? o.push(v) : v && typeof v === 'object' && Object.values(v).forEach(f);
    f(Object.values(__sim.scenes).map(({ source, ...s }) => s)); Object.values(__sim.methods).forEach(m => f([m.name, m.text.map(t => t[1]), m.cond ?? '', m.fit ?? ''])); return o; });
  const flat = norm(script);
  for (const s of strings) ok(flat.includes(norm(s)), `원고에 없는 문장: ${s.slice(0, 50)}`);
  await page.context().close();
}

// 2. 장면 × 해상도 × 테마
const states = ['DP-1-1', 'DP-1-2', 'DP-1-3', 'DP-2-1', 'DP-2-2', 'DP-2-3', 'DP-2-4', 'DP-2-5', 'DP-3-none-3', 'DP-3-none-4', 'DP-3-rollback-4', 'DP-3-split-3', 'DP-3-batch-2', 'DP-3-rollback-3', 'DP-3-order-3', 'DP-3-recover-5', 'DP-3-order-7'];
const jobs = [];
for (const s of states.filter(s => on(s.slice(0, 4)))) for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720]]) for (const theme of ['dark', 'light']) jobs.push({ s, w, h, theme });
for (const s of ['DP-1-3', 'DP-2-5', 'DP-3-rollback-3'].filter(s => on(s.slice(0, 4)))) for (const [w, h] of [[1000, 720], [390, 844], [360, 800]]) jobs.push({ s, w, h, theme: 'dark', min: true });
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let j; (j = jobs.shift());) {
    const id = `${j.s}-${j.w}-${j.theme}`, page = await open(j.s, j), m = await page.evaluate(probe);
    ok(m.overflow <= 0, `${id} 가로 넘침 ${m.overflow}`);
    if (!j.min) for (const k of ['small', 'overlaps', 'outside', 'targets']) ok(!m[k].length, `${id} ${k}: ${m[k].slice(0, 4).join(' | ')}`);
    await page.screenshot({ path: path.join(out, id + '.png'), fullPage: true });
    await page.context().close();
  }
}));

// 3. 조작 · 복귀 · 재생
if (on('behaviour')) {
  const page = await open('DP-2', { query: '?from=11' });
  ok((await page.locator('#back').getAttribute('href')).endsWith('screen=11'), '출발한 본편으로 돌아가기');
  for (let i = 0; i < 4; i++) { await page.locator('#next').focus(); await page.keyboard.press('Enter'); }
  ok(await page.locator('#position').innerText() === '5 / 5', '키보드로 마지막 단계');
  ok(await page.locator('#play').isDisabled(), '동작 줄이기에서 재생 꺼짐');
  await page.getByRole('button', { name: '다음 장면' }).click();
  await page.getByRole('button', { name: '순서 통일' }).click();
  ok((await page.locator('#figure').textContent()).includes('고리 없음'), '방법을 고르면 결과가 바로 보임');
  await page.context().close();
  for (const [s, n] of [[1, 9], [2, 10], [3, 11]]) { const p = await open('DP-' + s); ok((await p.locator('#back').getAttribute('href')).endsWith('screen=' + n), `DP-${s} 기본 복귀`); await p.context().close(); }
  const q = await open('DP-2', { reduced: 'no-preference' });
  await q.locator('#play').click(); await q.waitForTimeout(8200);
  ok(await q.locator('#position').innerText() === '5 / 5' && await q.locator('#play').innerText() === '재생', '재생이 끝에서 멈춤');
  await q.context().close();
}
await browser.close();
if (!checks) fails.push(`모르는 부분: ${part}`);
console.log(`${part} 검사 ${checks}개, 실패 ${fails.length}개`); fails.slice(0, 40).forEach(f => console.log('-', f));
process.exit(fails.length ? 1 : 0);
