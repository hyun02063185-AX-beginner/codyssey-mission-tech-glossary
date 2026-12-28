// 본편 통합(5~11 단계 화면) 검사. 저장소 루트에서 vite를 띄운 뒤:
//   BASE=http://127.0.0.1:4190/ node --experimental-strip-types reports/b42-interactive-story-pilot/check-integrated.mjs <figures|matrix|behaviour> [캡처 폴더]
// 세 부분은 서로 독립이라 동시에 실행할 수 있다. 시각 판정은 캡처를 사람이 보고 따로 한다.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { measure, lowContrast } from './measure.mjs';

const part = process.argv[2], out = path.resolve(process.argv[3] ?? 'test-results/b42-integrated');
fs.mkdirSync(out, { recursive: true });
const base = process.env.BASE ?? 'http://127.0.0.1:4190/';
const at = (screen, step) => `${base}#/missions/main-M08/story?screen=${screen}${step ? '&step=' + step : ''}`;
const counts = { 5: 2, 6: 2, 7: 2, 8: 2, 9: 7, 10: 7, 11: 5 };
const steps = Object.entries(counts).flatMap(([s, n]) => Array.from({ length: n }, (_, i) => [+s, i + 1]));
const pilot = (s, i) => s <= 6 ? ['memory', `${s}-${s === 5 ? i : i + 2}`] : s <= 8 ? ['cpu', `${s}-${s === 7 ? i : i + 2}`] : ['deadlock', `${s}-${i}`];
const hasConcept = (s, i) => [6, 8, 11].includes(s) && i === counts[s];
const fails = [], ok = (c, m) => { if (!c) fails.push(m); }, norm = s => s.replace(/\s+/g, ' ').trim();

// 원고 r3의 단계 문장
const md = fs.readFileSync('content/mission-stories/main-m08/story-r3-content-v0.1.md', 'utf8');
const section = n => md.split(new RegExp(`^## ${n}\\. `, 'm'))[1].split(/^## \d+\. /m)[0];
const texts = block => [block.split('\n')[0].replace(/^(단계 \d+|근본 해결 제안)\. /, ''),
  ...[...block.matchAll(/^- (?:핵심|설명|문단 [^:]+|단계 주의|표식): (.+)$/gm)].map(m => m[1]),
  ...[...(block.match(/^- 목록[^\n]*\n(?:  - .+\n?)+/m)?.[0] ?? '').matchAll(/^  - (.+)$/gm)].map(m => m[1]),
  ...[...block.matchAll(/^\|(.+)\|$/gm)].filter(m => !/---|항목 \| 값/.test(m[1])).flatMap(m => m[1].split('|').map(x => x.trim()).filter(Boolean)),
  ...(block.match(/^표: (.+)$/m)?.slice(1) ?? [])];
const manuscript = (s, i) => texts(section(s).split(/^### /m).slice(1)[i - 1]);
const conceptText = s => texts(section(s).split(/^### /m).at(-1));

// 최종 정비에서 일부러 바꾼 라벨. 시안의 글자를 이 표로 바꾼 뒤 비교하므로 그 밖의 차이는 그대로 잡힌다.
const relabel = { '6-2': [['한도 도달 · 종료', '앱의 보호 종료', 3]], '11-5': [['동기화 대기', 'futex_wait', 2, e => +e.split('|')[1].split(',')[0] > 380]] };
function expected(tag, list) {
  for (const [from, to, count, where = () => true] of relabel[tag] ?? []) { let n = 0; list = list.map(e => e.includes('|' + from + ' ') && where(e) ? (n++, e.replace('|' + from + ' ', '|' + to + ' ')) : e); ok(n === count, `${tag} 바뀐 라벨 "${to}" ${n}/${count}`); }
  return list;
}

const browser = await chromium.launch({ channel: 'chrome' });
async function newPage({ w = 1440, h = 900, theme = 'dark', reduced = 'reduce' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced });
  await ctx.addInitScript(t => { try { localStorage.setItem('codyssey-presentation-theme', t); } catch { /* about:blank */ } }, theme);
  const p = await ctx.newPage();
  p.on('pageerror', e => fails.push('오류 ' + e.message));
  p.on('console', m => m.type() === 'error' && fails.push('콘솔 ' + m.text()));
  return p;
}
// 11의 오른쪽 그래프는 남는 높이에 맞추므로 글꼴 차이로 반올림 한 눈금(0.5)은 달라질 수 있다.
// 11-5의 그래프는 최종 정비에서 문장이 한 줄 늘어 그만큼 낮아졌다. 세로 위치와 높이만 빼고 비교한다.
const near = (o, e, anyHeight = false) => { const [p, q] = [o.split('|'), e.split('|')], [g, h] = [p.splice(1, 1)[0].split(','), q.splice(1, 1)[0].split(',')]; return p.join('|') === q.join('|') && g.every((v, i) => (anyHeight && i % 2) || Math.abs(v - h[i]) <= .5); };
const btn = (p, name) => p.getByRole('button', { name, exact: true }).first();
async function show(p, s, i) {
  await p.goto(at(s, i));
  await p.locator(`[data-b42-screen="${s}"]`).waitFor();
  if (i) await p.getByText(`${i} / ${counts[s]}`, { exact: true }).first().waitFor();
  await p.evaluate(() => document.fonts.ready);
}
// SVG 요소를 그림 좌표와 실제 모양으로 읽는다. 클래스 이름은 비교하지 않는다.
const shapes = root => [...document.querySelectorAll(root + ' svg')].filter(s => s.getBoundingClientRect().width > 100).map(svg => {
  const inv = svg.getScreenCTM().inverse(), r = v => Math.round(v * 2) / 2;
  return [...svg.querySelectorAll('rect,circle,line,path,text')].filter(e => !e.closest('defs')).map(e => {
    const b = e.getBBox(), m = inv.multiply(e.getScreenCTM()), c = getComputedStyle(e), t = e.tagName === 'text';
    // 글자 폭은 글꼴마다 달라 기준점으로 비교한다. 사이트의 보통 굵기는 430, 시안은 400이다.
    const num = k => parseFloat(e.getAttribute(k) ?? 0);
    const geo = (t ? [num('x') + m.e, num('y') + m.f] : [b.x + m.e, b.y + m.f, b.width, b.height]).map(r).join();
    return [e.tagName, geo, t ? [e.textContent.trim(), c.fontSize, c.fontWeight === '430' ? '400' : c.fontWeight, c.textAnchor, c.dominantBaseline].join(' ') : c.strokeWidth + ' ' + c.strokeDasharray, /url/.test(c.fill) ? 'pattern' : c.fill, c.stroke, c.opacity].join('|');
  }).sort();
});

// 오른쪽 칸 글자의 색 · 크기 · 굵기. 문장이 바뀐 곳이 있으므로 두 화면에 함께 있는 글만 비교한다.
const panelText = root => Object.fromEntries([...document.querySelectorAll(root + ' *')].filter(e => !e.closest('svg') && e.getBoundingClientRect().height && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => {
  const c = getComputedStyle(e); return [[...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' '), [c.color, c.fontSize, { 430: '400', 750: '700' }[c.fontWeight] ?? c.fontWeight].join(' ')]; }));

if (part === 'figures') {
  const queue = [...steps];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const a = await newPage(), b = await newPage();
    for (let j; (j = queue.shift());) {
      const [s, i] = j, [name, hash] = pilot(s, i), tag = `${s}-${i}`;
      await a.goto('about:blank'); await a.goto(pathToFileURL(path.resolve(`prototypes/b42-${name}-pilot/index.html`)).href + '#' + hash);
      await show(b, s, i);
      const compare = async label => {
        await b.waitForTimeout(80);
        const [x, y] = [await a.evaluate(shapes, 'main'), await b.evaluate(shapes, '[data-b42-visual]')];
        ok(x.length === y.length, `${label} 그림 수 ${x.length} → ${y.length}`);
        x.forEach((pilotList, n) => { const list = n ? pilotList : expected(label, pilotList); const other = [...(y[n] ?? [])], miss = list.filter(e => { const k = other.findIndex(o => near(o, e, label === '11-5' && n === 1)); if (k >= 0) other.splice(k, 1); return k < 0; });
          ok(!miss.length && !other.length, `${label} 그림 ${n + 1}: 시안에만 ${miss.length} / 본편에만 ${other.length}\n   - ${miss.slice(0, 2).join('\n   - ')}\n   + ${other.slice(0, 2).join('\n   + ')}`); });
      };
      await compare(tag);
      const [x, y] = [await a.evaluate(panelText, '.records'), await b.evaluate(panelText, '[data-step-panel]')];
      for (const t of Object.keys(x)) if (y[t]) ok(x[t] === y[t], `${tag} 칸 글자 "${t.slice(0, 20)}": ${x[t]} → ${y[t]}`);
      if (hasConcept(s, i)) { for (const p of [a, b]) await btn(p, '근본 해결 제안 보기').click(); await compare(tag + ' 개념도'); }
    }
  }));
}

if (part === 'matrix') {
  const sizes = [[1920, 1080], [1440, 900], [1280, 720]].flatMap(([w, h]) => ['dark', 'light'].map(theme => ({ w, h, theme })));
  await Promise.all(sizes.map(async size => {
    const p = await newPage(size), tops = {};
    const inspect = async (tag, list, shot) => {
      await p.waitForTimeout(50);
      const m = await p.evaluate(measure), id = `${tag}-${size.w}-${size.theme}`;
      // 공통 셸에 원래 있던 테마 선택(13px)과 문장 안의 설명 단추는 이 작업의 대상이 아니다.
      m.small = m.small.filter(x => !/테마/.test(x)); m.targets = m.targets.filter(x => x !== '설명 (P)');
      ok(m.overflow <= 0, `${id} 가로 넘침 ${m.overflow}`);
      for (const k of ['small', 'overlaps', 'outside', 'clipped', 'targets']) ok(!m[k].length, `${id} ${k}: ${[...new Set(m[k])].slice(0, 3).join(' | ')}`);
      for (const t of list) ok(m.text.includes(norm(t)), `${id} 원고 누락: ${t.slice(0, 40)}`);
      const low = await p.evaluate(lowContrast); ok(!low.length, `${id} 대비: ${low.slice(0, 3).join(' | ')}`);
      const box = await p.evaluate(() => { const f = document.querySelector('[data-step-figure]'), q = document.querySelector('[data-step-panel]'); if (!f || !q) return null;
        const a = f.getBoundingClientRect(), b = q.getBoundingClientRect(); return { y: Math.round(a.top + scrollY), w: Math.round(a.width), h: Math.round(a.height), ph: Math.round(b.height), over: q.scrollHeight - q.clientHeight }; });
      if (box) { ok(box.w === 760 && box.h === 440 && box.ph === 440 && box.over <= 1, `${id} 그림 · 칸 크기 ${JSON.stringify(box)}`); return box.y; }
      if (shot) await p.screenshot({ path: path.join(out, id + '.png'), fullPage: true });
    };
    for (const s of [1, 2, 3, 4, 12]) { await show(p, s); await inspect(String(s), [section(s).match(/^- 핵심 문장: (.+)$/m)[1]], true); }
    for (const [s, i] of steps) {
      await show(p, s, i);
      (tops[s] ??= new Set()).add(await inspect(`${s}-${i}`, manuscript(s, i)));
      await p.screenshot({ path: path.join(out, `${s}-${i}-${size.w}-${size.theme}.png`), fullPage: true });
      if (hasConcept(s, i)) { await btn(p, '근본 해결 제안 보기').click(); tops[s].add(await inspect(`${s}-개념`, conceptText(s))); await p.screenshot({ path: path.join(out, `${s}-concept-${size.w}-${size.theme}.png`), fullPage: true }); }
    }
    for (const s of ['SQ-1', 'SQ-2', 'SQ-3']) { await show(p, s); await inspect(s, [md.match(new RegExp(`^- ${s} 핵심: (.+)$`, 'm'))[1]], true); }
    await show(p, 5, 2);
    for (const d of await p.locator('[data-b42-visual] details summary').filter({ hasText: '먼저 알기' }).all()) await d.click();
    await inspect('5-먼저알기', [...section(5).matchAll(/^- 문장: (.+)$/gm)].map(m => m[1])); await p.screenshot({ path: path.join(out, `5-prior-${size.w}-${size.theme}.png`), fullPage: true });
    for (const [s, v] of Object.entries(tops)) ok(v.size === 1, `${s} ${size.w} ${size.theme} 단계마다 그림 위치가 다름: ${[...v]}`);
  }));
}

if (part === 'behaviour') {
  const svg = p => p.locator('[data-step-figure]').first().innerHTML();
  const url = p => p.evaluate(() => location.hash.split('?')[1]);
  await Promise.all([
    ...[[5, 2], [6, 1], [6, 2], [7, 1], [7, 2], [8, 1], [8, 2]].map(async ([s, i]) => {
      const p = await newPage({ reduced: 'no-preference' }); await show(p, s, i);
      const end = await svg(p); await p.waitForTimeout(700); ok(await svg(p) === end, `${s}-${i} 자동 시작됨`);
      await btn(p, '처음부터').click(); await p.waitForTimeout(150); const start = await svg(p); ok(start !== end, `${s}-${i} 처음 상태가 마지막과 같음`);
      await btn(p, '재생').click(); await p.waitForTimeout(1800); await btn(p, '일시정지').click(); const mid = await svg(p); ok(mid !== start && mid !== end, `${s}-${i} 재생 중 변화 없음`);
      await p.waitForTimeout(500); ok(await svg(p) === mid, `${s}-${i} 일시정지 뒤 움직임`);
      await btn(p, '재생').click(); await btn(p, '재생').waitFor({ timeout: 15000 }).catch(() => fails.push(`${s}-${i} 재생이 끝나지 않음`));
      ok(await svg(p) === end, `${s}-${i} 끝 상태가 다름`); ok(await url(p) === `screen=${s}&step=${i}`, `${s}-${i} 재생이 주소를 바꿈 ${await url(p)}`);
    }),
    (async () => { const p = await newPage({ reduced: 'no-preference' }); await show(p, 9); const len = await p.evaluate(() => history.length);
      ok(await url(p) === 'screen=9', '처음 열 때 주소를 고침 ' + await url(p));
      await btn(p, '단계 자동 넘김').click(); await p.getByText('2 / 7', { exact: true }).first().waitFor({ timeout: 6000 }); await btn(p, '일시정지').click();
      await p.waitForTimeout(3800); ok(await url(p) === 'screen=9&step=2', '일시정지 뒤 단계 ' + await url(p));
      await p.evaluate(() => scrollTo(0, 300)); await btn(p, '다음 단계').click(); await p.waitForTimeout(100); ok(await p.evaluate(() => scrollY) > 200, '단계 이동이 스크롤을 옮김');
      ok(await p.evaluate(() => history.length) === len, '단계 이동이 기록을 늘림'); })(),
    (async () => { const p = await newPage({ reduced: 'no-preference' }); await show(p, 8, 2); await btn(p, '근본 해결 제안 보기').click(); await btn(p, '이전 단계').click(); await p.getByText('1 / 2', { exact: true }).first().waitFor(); await btn(p, '다음 단계').click(); await p.getByText('2 / 2', { exact: true }).first().waitFor(); ok(await btn(p, '근본 해결 제안 보기').isVisible() && !(await btn(p, '실측 비교로 돌아가기').isVisible()), '단계를 바꿔도 개념도가 남음');
      await p.goto(at(8, 99)); await p.getByText('2 / 2', { exact: true }).first().waitFor(); await p.goto(at(7)); await p.getByText('1 / 2', { exact: true }).first().waitFor();
      await p.getByRole('heading', { level: 1 }).click(); await p.keyboard.press('ArrowRight'); await p.locator('[data-b42-screen="8"]').waitFor(); await p.goBack(); await p.locator('[data-b42-screen="7"]').waitFor(); })(),
    (async () => { const p = await newPage(); await show(p, 7, 2); ok(await btn(p, '재생').isDisabled() && await btn(p, '처음부터').isDisabled(), '동작 줄이기 7'); await btn(p, '이전 단계').click(); await p.getByText('1 / 2', { exact: true }).first().waitFor(); await show(p, 10); ok(await btn(p, '단계 자동 넘김').isDisabled(), '동작 줄이기 10'); })(),
    ...[[1000, 720], [390, 844], [360, 800]].map(async ([w, h]) => { const p = await newPage({ w, h }); for (const [s, i] of steps) { await show(p, s, i); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(over <= 0, `${s}-${i} ${w} 가로 넘침 ${over}`); } }),
    (async () => { const p = await newPage({ w: 1920, h: 1080 }); for (const s of [5, 7, 10, 11]) { await show(p, s, 2); await p.keyboard.press('p'); const b = p.getByRole('button', { name: '설명 (P)' }).first(); if (!(await p.locator('#story-explanation').isVisible())) await b.click(); await p.waitForTimeout(150); const m = await p.evaluate(measure); ok(m.overflow <= 0 && !m.overlaps.length && !m.clipped.length, `${s} 설명 패널을 연 화면 ${m.overflow} ${m.overlaps.slice(0, 2)} ${m.clipped.slice(0, 2)}`); await p.screenshot({ path: path.join(out, `${s}-panel-1920.png`) }); await btn(p, '닫기').click(); } })(),
  ]);
}
await browser.close();
console.log(`${part}: ` + (fails.length ? `FAIL ${fails.length}\n` + [...new Set(fails)].slice(0, 40).join('\n') : 'PASS'));
process.exitCode = fails.length ? 1 : 0;
