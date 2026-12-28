// 실측 재생형 시안(메모리 · CPU) 자동 검사 + 캡처. 저장소 루트에서:
//   node --experimental-strip-types reports/b42-interactive-story-pilot/check-replay.mjs memory|cpu [캡처 폴더]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { measure, lowContrast } from './measure.mjs';
import { b42Evidence as E } from '../../src/b42Story/evidenceData.ts';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pick = (d, src, fields) => fields.filter(f => !same(d?.[f], src[f]));
const pilots = {
  memory: {
    ids: ['5-1', '5-2', '6-3', '6-4'],
    series: { heap256: E.heap256, rss128: E.sim1[0].samples, rss200: E.sim1[1].samples, rss256: E.sim1[2].samples },
    shown: [[], ['heap256', 'rss256'], ['heap256'], ['rss128', 'rss200', 'rss256']],
    data: d => [...E.sim1.flatMap((r, i) => pick(d.sim1?.[i], r, ['limit', 'samples', 'durationMs', 'endS', 'lastSeen', 'firstMissing', 'guard', 'wrapperSent'])), ...pick(d, E, ['heap256', 'oomEnd256'])],
    model: [/빈 공간 14칸[\s\S]*빈 공간 0칸/, /빈 공간 14칸[\s\S]*빈 공간 0칸/], details: /Self-terminating process 42496/,
    links: ['peer-review.md#step-3', 'issue-1-oom-memoryguard.md'],
  },
  cpu: {
    ids: ['7-1', '7-2', '8-3', '8-4'],
    series: { load100: E.cpu.load, cpu100: E.cpu.workerCpu.filter(x => x[1] !== null), load30: E.healthy30.load },
    shown: [[], ['load100', 'cpu100'], ['load100'], ['load100', 'load30']],
    data: d => [...pick(d.cpu, E.cpu, Object.keys(E.cpu)), ...pick(d.healthy30, E.healthy30, ['run', 'durationMs', 'stopReason', 'wrapperSent', 'load'])],
    model: [/50%[\s\S]*합계 1개[\s\S]*100%[\s\S]*합계 25개/, /75%[\s\S]*합계 1개[\s\S]*100%[\s\S]*합계 25개/], details: /24\.043초 CPU Threshold Violated!/,
    links: ['peer-review.md#step-4', 'issue-2-cpu-threshold.md'],
  },
};
const name = process.argv[2], P = pilots[name];
if (!P) { console.error('memory 또는 cpu를 지정한다'); process.exit(2); }
const { ids, series } = P, [firstScreen, lastScreen] = [ids[0], ids[3]].map(i => i.split('-')[0]);
const out = path.resolve(process.argv[3] ?? `test-results/b42-${name}-pilot`);
fs.mkdirSync(out, { recursive: true });
const file = path.resolve(`prototypes/b42-${name}-pilot/index.html`), url = pathToFileURL(file).href;
const design = fs.readFileSync(`reports/b42-interactive-story-pilot/design-${name}.md`, 'utf8');
const fails = [], ok = (c, m) => { if (!c) fails.push(m); }, norm = s => s.replace(/\s+/g, ' ').trim();

// 원고: 단계별 제목 · 설명 · 이름 붙은 문장
const steps = design.split(/^(?=\d\. \*\*)/m).slice(1).map(b => b.split(/^\[근본|^### /m)[0]).map(b => {
  const [, title, body] = b.match(/^\d\. \*\*(.+?)\*\* — (.+?) \[표식\]/);
  return [title, body, ...[...b.matchAll(/^   (?:의미|발견|판단|다음 확인|한계|제외|미션 요구|예상|실측|추론): (.+)$/gm)].map(m => m[1])];
});
const concept = [...design.split('[근본 해결 개념도]')[1].matchAll(/^- (?:설명|방법|결과|차이|한계): (.+)$/gm)].map(m => m[1]);
ok(steps.length === 4 && concept.length === 5, `원고 구조 ${steps.length} ${concept.length}`);

// 데이터
const html = fs.readFileSync(file, 'utf8');
const data = JSON.parse(html.match(/<script[^>]*id="evidence"[^>]*>([\s\S]*?)<\/script>/)[1]);
ok(!P.data(data).length, `데이터 불일치 ${P.data(data)}`);
ok(!/<script[^>]+src=|<link[^>]+href="http|@import|fetch\(/.test(html), '외부 자원 사용');
const expected = Object.fromEntries(ids.map((id, i) => [id, P.shown[i]]));
const dots = p => p.$$eval('#figure circle[data-series]', a => a.map(c => [c.dataset.series, +c.dataset.t, +c.dataset.v]));
const real = d => d.every(([s, t, v]) => series[s]?.some(x => x[0] === t && x[1] === v));

const browser = await chromium.launch({ channel: 'chrome' });
async function open(hash, { w = 1440, h = 900, theme = 'dark', reduced = 'no-preference' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced });
  await ctx.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
  const p = await ctx.newPage();
  p.on('pageerror', e => fails.push(`오류 ${hash}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && fails.push(`콘솔 ${hash}: ${m.text()}`));
  await p.goto(url + '#' + hash); return p;
}
const btn = (p, name) => p.getByRole('button', { name, exact: true }).first();
const at = p => p.evaluate(() => location.hash);

const queue = [];
for (const id of ids) for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720]]) for (const theme of ['dark', 'light']) queue.push({ id, w, h, theme });
for (const id of ids) for (const [w, h] of [[1000, 720], [390, 844]]) queue.push({ id, w, h, theme: 'dark', min: true });
const total = queue.length, stage = {};
async function inspect(p, j, tag, texts) {
  const m = await p.evaluate(measure);
  ok(m.overflow <= 0, `${tag} 가로 넘침 ${m.overflow}`);
  for (const t of texts) ok(m.text.includes(norm(t)), `${tag} 원고 누락: ${t.slice(0, 40)}`);
  if (!j.min) {
    for (const k of ['scrolls', 'small', 'overlaps', 'outside', 'clipped', 'targets']) ok(!m[k].length, `${tag} ${k}: ${[...new Set(m[k])].slice(0, 4).join(' | ')}`);
    const [, y, w, h] = m.stage; ok(w === 760 && h === 440, `${tag} 그림 크기 ${m.stage}`);
    if (j.h > 800) ok(y === 359, `${tag} 그림 y ${y}`); else ok(Math.max(y + h, m.panelBottom) <= j.h, `${tag} 첫 화면 넘침 ${y + h} ${m.panelBottom}`);
    (stage[`${j.w}-${j.theme}`] ??= new Set()).add([...m.stage, m.panelBottom].join());
    ok(!/PID|KiB/.test(m.text), `${tag} 상세 증적이 접힘 밖에 보임`);
    const low = await p.evaluate(lowContrast); ok(!low.length, `${tag} 대비: ${low.slice(0, 4).join(' | ')}`);
  }
  await p.screenshot({ path: path.join(out, tag + '.png'), fullPage: !!j.min });
}
async function worker() {
  for (let j; (j = queue.shift());) {
    const p = await open(j.id, { ...j, reduced: 'reduce' }); await p.waitForTimeout(80);
    const tag = `${j.id}-${j.w}-${j.theme}`, n = ids.indexOf(j.id), d = await dots(p);
    ok(real(d) && d.length === expected[j.id].reduce((a, s) => a + series[s].length, 0), `${tag} 표본 점 ${d.length}`);
    await inspect(p, j, tag, steps[n]);
    const model = async re => ok(re.test((await p.locator('#figure text').allTextContents()).join('\n')), `${tag} 개념 그림의 숫자`);
    if (n === 0) await model(P.model[0]);
    if (n === 3) { await btn(p, '근본 해결 제안 보기').click(); await p.waitForTimeout(60); await inspect(p, j, tag + '-concept', concept); await model(P.model[1]); }
    await p.context().close();
  }
}
// 재생: 자동 시작 없음, 표본만 시간 순서로 나타남, 일시정지 유지, 끝에서 정지, 단계 불변
async function playback(id) {
  const p = await open(id), full = (await dots(p)).length, text = () => p.locator('#figure').innerHTML();
  const first = await text(); await p.waitForTimeout(900); ok(await text() === first, `${id} 자동 시작됨`);
  await btn(p, '처음부터').click(); await p.waitForTimeout(100); const start = await text(); ok(start !== first, `${id} 처음 상태가 마지막과 같음`);
  await p.waitForTimeout(600); ok(await text() === start, `${id} 처음부터 뒤에 멈춰 있지 않음`);
  await btn(p, '재생').click(); await p.waitForTimeout(3000); await btn(p, '일시정지').click();
  const mid = await dots(p), frame = await text(); ok(real(mid) && (full === 0 || (mid.length > 0 && mid.length < full)), `${id} 재생 중 표본 ${mid.length}/${full}`);
  await p.screenshot({ path: path.join(out, `${id}-playing.png`) });
  ok(/^\d+초( · \d+배속)?$/m.test((await p.locator('#figure text').allTextContents()).join('\n')) === (full > 0), `${id} 지난 시간은 실측 단계에만`);
  await p.waitForTimeout(700); ok(await text() === frame, `${id} 일시정지 뒤 움직임`);
  await btn(p, '재생').click(); await p.waitForTimeout(150); ok((await dots(p)).length >= mid.length, `${id} 이어서 재생하지 않음`);
  await btn(p, '재생').waitFor({ timeout: 15000 }).catch(() => fails.push(`${id} 재생이 끝나지 않음`));
  ok((await dots(p)).length === full && await at(p) === '#' + id, `${id} 끝 상태 ${await at(p)}`);
  await p.context().close();
}
async function behaviour() {
  const p = await open(ids[0]);
  await btn(p, '다음 단계').click(); ok(await at(p) === '#' + ids[1], '다음 단계'); await btn(p, '다음 단계').click(); ok(await at(p) === '#' + ids[2], '화면을 넘는 다음 단계 ' + await at(p));
  ok(/3 \/ 4/.test(await p.innerText('body')), '위치 3 / 4');
  await btn(p, '이전 단계').click(); ok(await at(p) === '#' + ids[1], '화면을 넘는 이전 단계');
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('ArrowRight'); ok(await at(p) === '#' + ids[2], '→ 키'); await p.keyboard.press('ArrowLeft'); ok(await at(p) === '#' + ids[1], '← 키');
  await btn(p, '재생').click(); await btn(p, '다음 단계').click(); ok(await btn(p, '재생').isVisible(), '단계 이동 뒤 재생 멈춤');
  await btn(p, '이전 화면').click(); ok((await at(p)).startsWith('#' + firstScreen), '이전 화면'); await p.goBack(); ok((await at(p)).startsWith('#' + lastScreen), '뒤로 가기 ' + await at(p));
  const d = p.locator('details').first(); ok(!(await d.evaluate(e => e.open)), '상세 증적 닫힘');
  await d.locator('summary').click(); ok(P.details.test(await d.innerText()), '상세 증적 내용'); await p.context().close();
  const q = await open(lastScreen + '-9'); ok(await at(q) === '#' + ids[3], '잘못된 주소 ' + await at(q));
  await btn(q, '근본 해결 제안 보기').click(); await btn(q, '실측 비교로 돌아가기').click(); ok((await dots(q)).length === P.shown[3].reduce((a, s) => a + series[s].length, 0), '실측 비교 복귀');
  const h = await q.$$eval('a[href]', a => a.map(x => x.href)); for (const e of [`story?screen=${lastScreen}`, ...P.links]) ok(h.some(x => x.endsWith(e)), '링크 ' + e); await q.context().close();
  const r = await open(ids[1], { reduced: 'reduce' }); ok(await btn(r, '재생').isDisabled() && await btn(r, '처음부터').isDisabled(), '동작 줄이기'); await r.context().close();
}
await Promise.all([...Array.from({ length: 4 }, worker), ...ids.map(playback), behaviour()]);
for (const [k, v] of Object.entries(stage)) ok(v.size === 1, `${k} 무대 위치 · 크기 변동: ${[...v].join(' / ')}`);
await browser.close();
console.log(`화면 ${total}종 + 개념도 + 재생 → ${out}`); console.log(fails.length ? `FAIL ${fails.length}\n` + [...new Set(fails)].slice(0, 50).join('\n') : 'PASS');
process.exitCode = fails.length ? 1 : 0;
