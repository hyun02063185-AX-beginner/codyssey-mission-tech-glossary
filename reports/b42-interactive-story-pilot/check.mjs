// 교착상태 파일럿 자동 검사 + 캡처. 저장소 루트에서:
//   node --experimental-strip-types reports/b42-interactive-story-pilot/check.mjs [캡처 폴더]
// 서버 없이 file:// 로 연다. 설치된 Chrome 사용. 시각 판정은 캡처를 사람이 보고 따로 한다.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { b42Evidence as E } from '../../src/b42Story/evidenceData.ts';

const out = path.resolve(process.argv[2] ?? 'test-results/b42-deadlock-pilot');
fs.mkdirSync(out, { recursive: true });
const file = path.resolve('prototypes/b42-deadlock-pilot/index.html');
const url = pathToFileURL(file).href;
const design = fs.readFileSync('reports/b42-interactive-story-pilot/design.md', 'utf8');
const steps = { 9: 7, 10: 7, 11: 5 };
const fails = [], notes = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };
const norm = s => s.replace(/\s+/g, ' ').trim();

// 원고: 화면별 [제목, 설명]
const copy = {};
for (const n of [9, 10, 11]) {
  const part = design.split(new RegExp(`^### ${n}\\. `, 'm'))[1].split(/^### /m)[0];
  copy[n] = { title: part.split('\n')[0].trim(), lead: n === 11 ? '' : part.match(/핵심 문장: (.+)/)[1].trim(),
    extra: n === 11 ? ['(?:의미|발견)', '판단'].map(k => [...part.matchAll(new RegExp(`^   ${k}: (.+)$`, 'gm'))].map(m => m[1].trim())) : null,
    steps: [...part.matchAll(/^\d+\. \*\*(.+?)\*\* — (.+)$/gm)].map(m => [m[1], m[2].split(' [표식]')[0].trim()]) };
  ok(copy[n].steps.length === steps[n], `원고 ${n} 단계 수 ${copy[n].steps.length}`);
}

const concept = [...design.split('[근본 해결 개념도]')[1].matchAll(/^- (?:설명|순서|진행|결과|차이|한계): (.+)$/gm)].map(m => m[1]);
ok(concept.length === 6, '개념도 문장 수');

// 데이터
const html = fs.readFileSync(file, 'utf8');
const data = JSON.parse(html.match(/<script[^>]*id="evidence"[^>]*>([\s\S]*?)<\/script>/)[1]);
for (const [key, fields] of [['deadlock', ['steps', 'logTimes', 'workerCpu', 'rss', 'lastSeen', 'endS', 'threads']], ['healthy30', ['load', 'rss', 'threads']]])
  for (const f of fields) ok(JSON.stringify(data[key]?.[f]) === JSON.stringify(E[key][f]), `데이터 불일치 ${key}.${f}`);
ok(!/<script[^>]+src=|<link[^>]+href="http|@import|fetch\(/.test(html), '외부 자원 사용');

function measure() {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const small = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (!vis(e) || !['SCRIPT', 'STYLE'].every(t => e.tagName !== t) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    let px = parseFloat(getComputedStyle(e).fontSize);
    if (e.closest('svg')) { const m = e.getScreenCTM?.(); px *= m ? Math.hypot(m.c, m.d) : 1; }
    if (e.closest('.diagnostic-copy') && px < 16.95) small.push('본문 ' + px + ':' + e.textContent.trim().slice(0, 20));
    if (px < 14.95) small.push(px.toFixed(1) + ':' + e.textContent.trim().slice(0, 20));
  }
  const overlaps = [], outside = [];
  for (const svg of document.querySelectorAll('svg')) {
    const b = svg.getBoundingClientRect();
    const t = [...svg.querySelectorAll('text')].filter(vis).map(e => ({ t: e.textContent.trim(), r: e.getBoundingClientRect() })).filter(x => x.t);
    for (const { t: s, r } of t) if (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 4 || r.bottom > b.bottom + 4) outside.push(s);
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const p = t[i].r, q = t[j].r, x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (x > 3 && y > Math.min(p.height, q.height) * .3) overlaps.push(t[i].t + ' × ' + t[j].t);
    }
  }
  const clipped = [...document.querySelectorAll('body *')].filter(e => vis(e) && !e.closest('svg') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && getComputedStyle(e).display !== 'inline').map(e => e.tagName + '.' + e.className);
  const targets = [...document.querySelectorAll('button')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map(e => e.textContent.trim() || e.ariaLabel);
  const panel = document.querySelector('.stage')?.lastElementChild;
  const big = [...document.querySelectorAll('svg')].sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]?.getBoundingClientRect();
  return { small, overlaps, outside, clipped, targets, overflow: document.documentElement.scrollWidth - innerWidth,
    text: document.body.innerText.replace(/\s+/g, ' '), stage: big && [Math.round(big.left), Math.round(big.top + scrollY), Math.round(big.width), Math.round(big.height)],
    docH: document.documentElement.scrollHeight, panelBottom: panel ? Math.round(panel.getBoundingClientRect().bottom + scrollY) : 0,
    scrolls: [...document.querySelectorAll('.stage *')].filter(e => e.clientHeight && e.scrollHeight > e.clientHeight + 2 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY)).map(e => e.className), vh: innerHeight };
}

const browser = await chromium.launch({ channel: 'chrome' });
async function open(hash, { w = 1440, h = 900, theme = 'dark', reduced = 'no-preference' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced });
  await ctx.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
  const page = await ctx.newPage();
  page.on('pageerror', e => fails.push(`오류 ${hash}: ${e.message}`));
  page.on('console', m => m.type() === 'error' && fails.push(`콘솔 ${hash}: ${m.text()}`));
  await page.goto(url + '#' + hash);
  return page;
}
const btn = (p, name) => p.getByRole('button', { name, exact: false }).first();

// 1. 화면 × 단계 × 해상도 × 테마
const jobs = [];
for (const n of [9, 10, 11]) for (let s = 1; s <= steps[n]; s++) {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720]]) for (const theme of ['dark', 'light']) jobs.push({ n, s, w, h, theme });
}
for (const n of [9, 10, 11]) for (const [w, h] of [[1000, 720], [390, 844], [360, 800]]) jobs.push({ n, s: steps[n], w, h, theme: 'dark', min: true });
const stages = {};
const queue = [...jobs]; let compared = 0;
async function worker() {
  for (let j; (j = queue.shift());) {
    const id = `${j.n}-${j.s}-${j.w}-${j.theme}`, page = await open(`${j.n}-${j.s}`, { ...j, reduced: 'reduce' });
    await page.waitForTimeout(60);
    const m = await page.evaluate(measure);
    ok(m.overflow <= 0, `${id} 가로 넘침 ${m.overflow}`);
    if (!j.min) {
      for (const k of [...(j.n === 11 ? ['scrolls'] : []), 'small', 'overlaps', 'outside', 'clipped', 'targets']) ok(!m[k].length, `${id} ${k}: ${[...new Set(m[k])].slice(0, 4).join(' | ')}`);
      const [title, body] = copy[j.n].steps[j.s - 1];
      if (j.n === 11) {
        for (const e of copy[11].extra) { ok(e.length === 5, '원고 11 의미·판단 수'); ok(m.text.includes(norm(e[j.s - 1])), `${id} 원고 누락: ${e[j.s - 1].slice(0, 40)}`); }
        const [x, y, w, h] = m.stage;
        ok(w === 760 && h === 440, `${id} 그림 크기 ${m.stage}`);
        if (j.h > 800) ok(y === 359, `${id} 그림 y ${y} (10은 359)`); else ok(Math.max(y + h, m.panelBottom) <= j.h, `${id} 첫 화면에 안 들어옴: 그림 끝 ${y + h}, 칸 끝 ${m.panelBottom}`);
        ok(!/PID|TID|KiB|스택 기록 없음/.test(m.text), `${id} 상세 증적이 접힘 밖에 보임`);
      }
      for (const t of [copy[j.n].title, copy[j.n].lead, title, body]) ok(m.text.includes(norm(t)), `${id} 원고 누락: ${t.slice(0, 40)}`);
      (stages[`${j.w}-${j.theme}`] ??= {})[`${j.n}-${j.s}`] = [...m.stage, m.docH].join(',');
    }
    await page.screenshot({ path: path.join(out, id + '.png'), fullPage: true });
    if (j.n === 11 && !j.min) await page.screenshot({ path: path.join(out, id + '-viewport.png') });
    // 9·10 무변경: BASELINE 폴더의 기준 캡처와 바이트 비교
    const base = process.env.BASELINE && path.join(process.env.BASELINE, id + '.png');
    if (j.n !== 11 && base) { compared++; ok(fs.existsSync(base) && fs.readFileSync(base).equals(fs.readFileSync(path.join(out, id + '.png'))), `${id} 기준 화면과 다름`); }
    // 11-5 근본 해결 개념도: 같은 배치 기준으로 한 번 더 잰다
    if (j.n === 11 && j.s === 5) {
      ok(/작업 스레드 2개[\s\S]*작업 스레드 2개/.test(m.text), `${id} 두 실행의 작업 스레드 수`);
      await btn(page, '근본 해결 제안 보기').click(); await page.waitForTimeout(60);
      const c = await page.evaluate(measure);
      ok(c.overflow <= 0, `${id} 개념도 가로 넘침`);
      ok(/검증하지 않았다/.test(c.text) && /순환 없음/.test(c.text), `${id} 개념도 문구`);
      for (const t of concept) ok(c.text.includes(norm(t)), `${id} 개념도 원고 누락: ${t.slice(0, 30)}`);
      if (!j.min) {
        for (const k of ['scrolls', 'small', 'overlaps', 'outside', 'clipped', 'targets']) ok(!c[k].length, `${id} 개념도 ${k}: ${[...new Set(c[k])].slice(0, 4).join(' | ')}`);
        ok(c.stage.join() === m.stage.join() && c.panelBottom === m.panelBottom, `${id} 개념도 무대 크기 ${c.stage} ${c.panelBottom}`);
      }
      await page.screenshot({ path: path.join(out, id + '-concept.png') });
    }
    await page.context().close();
  }
}
// 2. 동작
async function behaviour() {
  const at = p => p.evaluate(() => location.hash);
  const p = await open('10-1');
  await p.waitForTimeout(4200); ok(await at(p) === '#10-1', '자동 시작됨');
  await btn(p, '다음 단계').click(); ok(await at(p) === '#10-2', '다음 단계');
  await btn(p, '이전 단계').click(); ok(await at(p) === '#10-1', '이전 단계');
  await p.locator('body').click({ position: { x: 3, y: 300 } });
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); ok(await at(p) === '#10-3', '→ 키 ' + await at(p));
  await p.keyboard.press('ArrowLeft'); ok(await at(p) === '#10-2', '← 키');
  await btn(p, '처음부터').click(); ok(await at(p) === '#10-1', '처음부터');
  await btn(p, '다음 화면').click(); ok(await at(p) === '#11-1', '다음 화면 ' + await at(p));
  ok(await p.evaluate(() => document.activeElement?.tagName === 'H1'), '화면 이동 뒤 h1 포커스');
  await btn(p, '이전 화면').click(); ok(await at(p) === '#10-7', '이전 화면 ' + await at(p));
  await p.goBack(); ok((await at(p)).startsWith('#11'), '뒤로 가기 ' + await at(p));
  await p.context().close();
}
async function play() {
  const at = p => p.evaluate(() => location.hash);
  const p = await open('10-5');
  await btn(p, '재생').click(); await p.waitForTimeout(3900); ok(await at(p) === '#10-6', '재생 1단계 ' + await at(p));
  await btn(p, '일시정지').click(); await p.waitForTimeout(3900); ok(await at(p) === '#10-6', '일시정지 ' + await at(p));
  await btn(p, '재생').click(); await p.waitForTimeout(8200); ok(await at(p) === '#10-7', '마지막에서 정지 ' + await at(p));
  await btn(p, '재생').click(); await p.waitForTimeout(400); ok(await at(p) === '#10-1', '끝에서 재생 ' + await at(p));
  await p.context().close();
  const r = await open('9-1', { reduced: 'reduce' });
  ok(await btn(r, '재생').isDisabled(), '동작 줄이기에서 재생 비활성'); await btn(r, '다음 단계').click(); ok(await at(r) === '#9-2', '동작 줄이기 단계 이동');
  await r.context().close();
}
async function eleven() {
  const p = await open('11-8'); ok(await p.evaluate(() => /5 \/ 5/.test(document.body.innerText)), '#11-8 → 마지막 단계');
  const d = p.locator('details').first(); ok(!(await d.evaluate(e => e.open)), '상세 증적 기본 닫힘');
  await d.locator('summary').click(); ok(/149\.992/.test(await d.innerText()), '상세 증적 열기');
  await btn(p, '근본 해결 제안 보기').click(); ok(await p.evaluate(() => /실측 비교로 돌아가기/.test(document.activeElement?.textContent)), '개념도 단추 초점');
  await btn(p, '실측 비교로 돌아가기').click(); ok(await p.getByText('로그가 계속 기록됨').isVisible(), '실측 비교로 복귀');
  await btn(p, '근본 해결 제안 보기').click(); await btn(p, '이전 단계').click(); await btn(p, '다음 단계').click(); ok(await btn(p, '근본 해결 제안 보기').isVisible(), '단계 이동 뒤 실측 비교');
  await btn(p, '이전 단계').click(); ok(!(await p.locator('details').first().evaluate(e => e.open)), '단계 이동 뒤 닫힘');
  await p.locator('details').first().locator('summary').click(); ok(/90\.026/.test(await p.locator('details').first().innerText()), '4단계 상세 증적');
  await p.context().close();
}
async function links() {
  for (const n of [9, 10, 11]) {
    const p = await open(`${n}-1`), hrefs = await p.$$eval('a[href]', a => a.map(x => x.href));
    ok(hrefs.some(h => h.endsWith(`story?screen=${n}`)), `${n} 현재 스토리 링크`);
    ok(hrefs.some(h => h.endsWith('peer-review.md#step-5-deadlock')), `${n} STEP 5 링크`);
    await p.context().close();
  }
}
await Promise.all([...Array.from({ length: 6 }, worker), behaviour(), play(), eleven(), links()]);
for (const [k, v] of Object.entries(stages)) {
  for (const n of [9, 10, 11]) { const set = new Set(Object.entries(v).filter(([i]) => i.startsWith(n + '-')).map(([, x]) => x)); ok(set.size === 1, `${k} 화면 ${n} 그림 위치·문서 높이 변동: ${[...set].join(' / ')}`); }
  const pos = new Set(Object.values(v).map(x => x.split(',').slice(0, 4).join())); notes.push(`${k} 세 화면의 그림 위치 [x,y,w,h]: ${[...pos].join(' / ')}`);
}
await browser.close();
console.log(`캡처 ${jobs.length}장 → ${out}, 9·10 기준 비교 ${compared}장`); notes.forEach(n => console.log(n));
console.log(fails.length ? `FAIL ${fails.length}\n` + [...new Set(fails)].slice(0, 60).join('\n') : 'PASS');
process.exitCode = fails.length ? 1 : 0;
