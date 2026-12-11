// 사전 필수 학습 「HTTP와 REST의 이해」 r2 대표 시안 캡처 · 검사.
// 실행(저장소 루트): PW_CORE=<playwright-core 경로> node reports/b32-peer-review-maint-v08/http-rest-mockup-capture.mjs
// 설치된 Chrome을 쓴다(Playwright 브라우저 내려받기 없음). 파일을 직접 열며 외부 요청을 센다(0이어야 함).
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const { chromium } = await import(process.env.PW_CORE || 'playwright-core');
const dir = path.resolve('content/mission-stories/main-m06/mockup-v0.8-http-rest');
const out = path.join(dir, 'captures');
const log = [];

/* 1. 승인된 시뮬레이션 보존: rest-sim.js(r1)와 idem-sim.js(장면 4)의 runCrud 사본 블록이 같은지 */
const block = f => { const s = fs.readFileSync(f, 'utf8'); const a = s.indexOf('/* ── restCrudV06.ts 사본 (변경 없음)'); const b = s.indexOf('/* ── 새 화면 층', a) > 0 ? s.indexOf('/* ── 새 화면 층', a) : s.indexOf('/* ── 사본 끝', a); return s.slice(a, b).trimEnd(); };
const r1 = block(path.resolve('content/mission-stories/main-m06/mockup-v0.8-rest/rest-sim.js'));
const r4 = block(path.join(dir, 'idem-sim.js'));
log.push(`${r1 === r4 && r1.length > 1000 ? 'PASS' : 'FAIL'} runCrud copy identical (rest-sim.js vs idem-sim.js, ${r1.length} chars)`);

const views = [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]];
const shotViews = new Set(['1920x1080', '1280x720', '390x844']);
const pages = [
  ['hub', ''], ['index', ''],
  ['s1-http', ''], ['s2-message', ''], ['s2-message', 'case=s', 'status'],
  ['s3-methods', ''], ['s3-methods', 'case=7', 'connect'], ['s3-methods', 'case=8', 'trace'], ['s3-methods', 'case=5', 'head'], ['s3-methods', 'case=6', 'options'],
  ['s4-safe-idempotent', ''], ['s4-safe-idempotent', 'run=post:3,put:3,delete:2,get:2', 'repeated'],
  ['s5-rest', ''], ['s6-rest-crud', ''],
  ['s7-rest-sim', ''], ['s7-rest-sim', 'run=3', 'post201'], ['s7-rest-sim', 'run=8,8', 'delete-twice'],
  ['s8-mission', ''],
];
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
for (const [w, h] of views) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const external = [], errors = [];
  page.on('request', r => { if (!r.url().startsWith('file:')) external.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  for (const [name, hash, label] of pages) {
    if (label && !['1920x1080', '390x844'].includes(`${w}x${h}`)) continue;
    const url = pathToFileURL(path.join(dir, name + '.html')).href + (hash ? '#' + hash : '');
    await page.goto('about:blank'); await page.goto(url); await page.waitForTimeout(120);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      wide: [...document.querySelectorAll('main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > document.documentElement.clientWidth + 1; }).slice(0, 3).map(e => e.tagName + '.' + e.className),
      info: (document.getElementById('summary')?.textContent || '') + [...document.querySelectorAll('.verdict2')].map(v => v.textContent).join(' | ') }));
    const file = `${name}${label ? '-' + label : ''}-${w}x${h}.png`;
    if (shotViews.has(`${w}x${h}`)) await page.screenshot({ path: path.join(out, file), fullPage: w <= 390 || Boolean(label) || name === 'hub' });
    log.push(`${m.sw > m.cw ? 'FAIL' : 'PASS'} ${w}x${h} ${name}${label ? ' ' + label : ''} overflow=${m.sw - m.cw}${m.wide.length ? ' ' + m.wide.join(',') : ''}${m.info ? ' | ' + m.info : ''}`);
  }
  if (w === 1920) {
    for (const [name, hash] of [['s2-message', 'theme=light'], ['s4-safe-idempotent', 'run=post:3,delete:2&theme=light'], ['hub', 'theme=light']]) {
      await page.goto(pathToFileURL(path.join(dir, name + '.html')).href + '#' + hash); await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(out, `${name}-light-1920x1080.png`), fullPage: name !== 's2-message' });
    }
    /* 2. 상호작용: 장면 4 버튼 클릭 결과 · 장면 3 화살표 키 · 장면 7 보내기 */
    await page.goto(pathToFileURL(path.join(dir, 's4-safe-idempotent.html')).href);
    for (let i = 0; i < 2; i++) { await page.click('button[data-k="delete"][data-a="send"]'); }
    const del = await page.textContent('#log-delete'); const v = await page.textContent('#v-delete');
    log.push(`${/204/.test(del) && /404/.test(del) && /같음/.test(v) && /서로 다름/.test(v) ? 'PASS' : 'FAIL'} s4 click DELETE×2 → ${del.replace(/\s+/g, ' ')} | ${v}`);
    await page.click('button[data-k="post"][data-a="send"]'); await page.click('button[data-k="post"][data-a="send"]');
    const pv = await page.textContent('#v-post');
    const postMemos = await page.$$eval('#st-post .mc', e => e.length);
    log.push(`${/^다름 · 1번 보냈을 때보다 메모가 1개 더 있다/.test(pv) && /응답은 서로 다름/.test(pv) && postMemos === 4 ? 'PASS' : 'FAIL'} s4 click POST×2 → 상태 판정 · 응답 판정 따로 확인 · 메모 ${postMemos}개 · ${pv}`);
    await page.click('button[data-k="post"][data-a="reset"]');
    log.push(`${(await page.$$eval('#st-post .mc', e => e.length)) === 2 ? 'PASS' : 'FAIL'} s4 reset → 메모 2개`);
    await page.click('button[data-k="put"][data-a="send"]');
    log.push(`${/1번째 응답 200 OK/.test(await page.textContent('#v-put')) ? 'PASS' : 'FAIL'} s4 first send announces latest response → ${await page.textContent('#v-put')}`);
    await page.goto(pathToFileURL(path.join(dir, 's8-mission.html')).href + '#from=http-response');
    log.push(`${/b-http-response\.html/.test(await page.getAttribute('.botnav a.go', 'href')) ? 'PASS' : 'FAIL'} s8 #from=http-response → 복귀 버튼 ${await page.getAttribute('.botnav a.go', 'href')}`);
    await page.goto(pathToFileURL(path.join(dir, 's8-mission.html')).href + '#from=api-request');
    await page.reload();
    const apiBtn = (await page.textContent('.botnav a.go')).trim(), apiWhy = await page.textContent('#bottom .why');
    log.push(`${/^S1 시안 목차로 돌아가기/.test(apiBtn) && /S1 시안 목차로 간다/.test(apiWhy) ? 'PASS' : 'FAIL'} s8 #from=api-request → 버튼 “${apiBtn}” · 다음 문장 목적지 일치`);
    await page.goto(pathToFileURL(path.join(dir, 's3-methods.html')).href);
    await page.focus('#m9 button[data-v="0"]'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
    log.push(`${(await page.textContent('#mdetail h3')) === 'PUT' ? 'PASS' : 'FAIL'} s3 arrow keys GET→POST→PUT`);
    await page.goto(pathToFileURL(path.join(dir, 's7-rest-sim.html')).href);
    await page.selectOption('#preset', '3'); await page.click('#sendBtn');
    log.push(`${/201 Created/.test(await page.textContent('#summary')) ? 'PASS' : 'FAIL'} s7 send POST /memos → ${await page.textContent('#summary')}`);
  }
  if (w <= 390) {
    /* 접힌 깊이 보기 표: R3 아홉 메서드 표의 다섯 열(멱등 포함)이 모바일에서도 보이는지 */
    await page.goto(pathToFileURL(path.join(dir, 's3-methods.html')).href);
    await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    const cols = await page.$$eval('table.mtab thead th', ths => ths.filter(t => t.getBoundingClientRect().width > 0).length);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    log.push(`${cols === 5 && sw <= 0 ? 'PASS' : 'FAIL'} ${w}x${h} s3 deep table open · visible columns ${cols}/5 · page overflow ${sw}`);
    if (w === 390) await page.screenshot({ path: path.join(out, `s3-methods-deep-open-${w}x${h}.png`), fullPage: true });
  }
  log.push(`${external.length || errors.length ? 'FAIL' : 'PASS'} external requests ${w}x${h}: ${external.length} · page errors: ${errors.length}${errors.length ? ' ' + errors.slice(0, 2).join(' / ') : ''}`);
  await ctx.close();
}
await browser.close();
console.log(log.join('\n'));
const fails = log.filter(l => l.startsWith('FAIL')).length;
console.log(`TOTAL ${log.length} · FAIL ${fails}`);
if (fails) process.exitCode = 1;
