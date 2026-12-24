// B4-2 R2 스토리 점검: 원고 글자, 그래프 수치, 옛 주소, 이동. 먼저 `npx vite --host 127.0.0.1 --port 4173`을 켠다.
// Usage (저장소 루트): node --experimental-strip-types reports/b42-learning-r2/check-story.mjs
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { b42Evidence as e } from '../../src/b42Story/evidenceData.ts';
import { mainCopy } from '../../src/b42Story/mainCopy.ts';

const base = (process.env.BASE_URL ?? 'http://127.0.0.1:4173') + '/#/missions/main-M08/story';
let failures = 0;
const check = (ok, label, detail = '') => { if (!ok) failures++; console.log(ok ? 'PASS' : 'FAIL', label, ok ? '' : detail); };

// 1. 화면 문장이 승인 원고에 있는 글자인지
const plain = t => t.replace(/[`*]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ');
const manuscript = plain(fs.readFileSync('content/mission-stories/main-m08/story-r2-content-v0.1.md', 'utf8'));
const missing = [];
for (const [id, c] of Object.entries(mainCopy))
  for (const [key, text] of [['title', c.title], ['lead', c.lead], ['continuation', c.continuation], ['actual', c.actual], ['caution', c.caution], ['next', c.next], ['explain', c.explain], ['notes', c.notes], ...Object.entries(c.detail), ...c.commands.map(x => ['command', x])])
    if (!manuscript.includes(plain(text).trim())) missing.push(`\n     ${id} ${key}: ${text}`);
check(!missing.length, '화면 문장이 원고와 같음', missing.join(''));

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = []; page.on('pageerror', x => errors.push(x.message)); page.on('console', m => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text()));
const open = async id => { await page.goto('about:blank'); await page.goto(`${base}?screen=${id}`); await page.locator('[data-b42-screen] h1').waitFor(); };
const shown = () => page.locator('[data-b42-screen]').getAttribute('data-b42-screen');

// 2. 그래프의 모든 점과 종료선을 화면 좌표에서 되돌려 실측값과 비교 (0.5px 이내)
const mib = e.worker256.samples.map(([t, k]) => [t, k / 1024]), cpu = e.cpu.workerCpu.filter(([, v]) => v !== null);
const mem = [mib, 35, 300], end = { m: e.oomEnd256.endS, c: e.cpu.endS };
const charts = { 5: { heap: [35, 300, [e.heap256], end.m], rss: [35, 300, [mib], end.m] }, 6: { survival: [300, 40000, [e.sim1.map(r => [r.limit, r.durationMs])]] },
  8: { 'same-run': [25, 100, [e.cpu.load, cpu], end.c], 'before-after': [150, 100, [e.cpu.load, e.healthy30.load], end.c] },
  11: { deadlock: [90, null, [e.deadlock.logTimes.map(t => [t]), e.deadlock.rss.map(([t]) => [t])]], 'deadlock-false': [150, 100, [e.healthy30.load]] },
  12: { 'summary-memory': [90, 300, [mib], end.m], 'summary-cpu': [90, 100, [e.cpu.load, cpu], end.c], 'summary-lock': [90, null, [e.deadlock.logTimes.map(t => [t]), e.deadlock.rss.map(([t]) => [t])]] } };
for (const [id, set] of Object.entries(charts)) { await open(id); for (const [name, [xMax, yMax, series, stop]] of Object.entries(set)) {
  const got = await page.locator(`[data-chart="${name}"]`).evaluate(el => { const axis = el.querySelector('.b42-axis-base').getAttribute('d').match(/-?[\d.]+/g).map(Number);
    return { axis, series: [...el.querySelectorAll('[data-series]')].map(g => [...g.querySelectorAll('[data-sample]')].map(p => p.tagName === 'rect' ? [+p.getAttribute('x') + p.width.baseVal.value / 2, +p.getAttribute('y') + p.height.baseVal.value / 2] : [+p.getAttribute('cx'), +p.getAttribute('cy')])),
      stop: el.querySelector('.r2-event')?.getAttribute('x1') }; });
  const [left, top, bottom, right] = yMax ? got.axis : [got.axis[0], 0, got.axis[1], got.axis[2]];
  const px = t => left + (right - left) * t / xMax, py = v => bottom - (bottom - top) * v / yMax;
  const ok = got.series.length === series.length && series.every((s, i) => s.length === got.series[i].length && s.every(([t, v], j) => Math.abs(px(t) - got.series[i][j][0]) < .5 && (!yMax || Math.abs(py(v) - got.series[i][j][1]) < .5)))
    && (stop === undefined ? got.stop === undefined : Math.abs(px(stop) - +got.stop) < .5);
  check(ok, `${id}페이지 ${name} 점 ${series.map(s => s.length).join('+')}개${stop ? ' · 종료선' : ''}`, JSON.stringify(got).slice(0, 300)); } }

// 3. 옛 주소 21개, 모르는 주소
const alias = { '1-1': 1, '1-2': 1, '3-2': 2, '3-1': 3, '2-1': 4, '3-3': 4, '4-1': 5, '4-2': 5, '4-3': 6, '4-4': 6, '5-1': 7, '5-2': 8, '5-3': 8, '2-2': 9, '6-1': 9, '6-2': 10, '6-3': 11, '6-4': 11, '7-1': 12, '7-2': 12, '7-3': 12 };
const wrong = []; for (const [from, to] of Object.entries(alias)) { await open(from); if (await shown() !== String(to)) wrong.push(from); }
check(!wrong.length && Object.keys(alias).length === 21, '옛 화면 주소 21개가 대응 화면을 엶', wrong.join());
await page.goto('about:blank'); await page.goto(`${base}?screen=99`); await page.getByRole('link', { name: '강의 시작하기 →' }).waitFor();
check(await page.locator('[data-b42-screen]').count() === 0, '모르는 주소는 강의 소개를 엶');

// 4. 이동: 화면 아래 다음 버튼으로 1 → 12 → SQ-3, 새로고침, 뒤로 · 앞으로, STEP 링크
const order = [...Array.from({ length: 12 }, (_, i) => String(i + 1)), 'SQ-1', 'SQ-2', 'SQ-3'];
const steps = { 1: '0', 2: '0,1,2', 3: '0,1,2', 4: '1,2', 5: '3', 6: '3', 7: '4', 8: '4', 9: '5', 10: '5', 11: '5', 12: '6', 'SQ-1': '7', 'SQ-2': '7', 'SQ-3': '7' };
await open('1'); const walk = [], stepBad = [];
for (const id of order) { await page.locator(`[data-b42-screen="${id}"]`).waitFor(); walk.push(await shown());
  const got = (await page.locator('a[href*="peer-review.md#step-"]').evaluateAll(a => a.map(x => x.href.split('#step-')[1]))).join(); if (got !== steps[id]) stepBad.push(`${id}: ${got}`);
  if (id === '12') await page.getByRole('link', { name: 'Side Quest 시작 →' }).click(); else if (id !== 'SQ-3') await page.getByRole('button', { name: /^다음: / }).click(); }
check(walk.join() === order.join(), '다음 버튼으로 15개 화면 이동', walk.join()); check(!stepBad.length, '화면별 동료평가 STEP 링크', stepBad.join(' / '));
await page.reload(); await page.locator('[data-b42-screen="SQ-3"]').waitFor(); await page.goBack(); await page.locator('[data-b42-screen="SQ-2"]').waitFor(); await page.goForward(); await page.locator('[data-b42-screen="SQ-3"]').waitFor();
await page.getByRole('button', { name: /^← 이전: / }).click(); await page.locator('[data-b42-screen="SQ-2"]').waitFor(); check(true, '새로고침 · 뒤로 · 앞으로 · 이전');
check(!errors.length, '콘솔 오류 없음', [...new Set(errors)].join('\n     '));
await browser.close(); process.exitCode = failures ? 1 : 0;
