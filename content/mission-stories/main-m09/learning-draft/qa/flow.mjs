// 이동·복귀·키보드·잘못된 주소 검사. node flow.mjs <저장소> <node_modules가 있는 저장소>
import { createRequire } from 'node:module'; import path from 'node:path'; import http from 'node:http'; import fs from 'node:fs';
const [root, mods] = process.argv.slice(2).map(p => path.resolve(p)); const { chromium } = createRequire(path.join(mods, 'package.json'))('@playwright/test');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.md': 'text/markdown' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'text/plain' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r)); const port = srv.address().port;
const u = `http://127.0.0.1:${port}/content/mission-stories/main-m09/learning-draft/`, b = await chromium.launch({ channel: 'chrome' });
let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n); };
// 서로 독립인 묶음을 각자의 창에서 동시에 실행한다
const part = async (name, body) => { const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => ok(`${name} 오류 ${e.message}`, false));
  const hash = () => new URL(p.url()).hash, at = async h => { await p.goto('about:blank'); await p.goto(u + h); await p.waitForSelector('.story-slide h1'); await p.waitForTimeout(80); }, tick = () => p.waitForTimeout(80);
  const step = async () => +await p.locator('[data-seek]').inputValue(), settle = () => p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {})))), fig = () => p.evaluate(() => document.querySelector('svg.fig').innerHTML.replace(/ style="[^"]*"/g, ''));
  try { await body({ p, hash, at, tick, step, settle, fig }); } catch (e) { ok(`${name} 실행 ${e.message.split('\n')[0]}`, false); } };
await Promise.all([
part('이동', async ({ p, hash, at, tick }) => {
  await at(''); ok('빈 주소 → I1', (await p.innerText('h1')) === 'Redis와 캐시');
  await at('#ZZ9'); ok('잘못된 주소 → I1', hash().startsWith('#I1')); await at('#S05/9'); ok('없는 단계 → 같은 장면의 처음', /^#S05(\/0)?$/.test(hash()) && await p.locator('svg.fig text').count() > 0); await at('#S11/3'); ok('예전 S11 단계 주소 → S11', hash() === '#S11');
  await at('#I1'); let seen = ['I1']; for (let i = 0; i < 18; i++) { await p.click('.story-top-nav .story-next-button'); await tick(); seen.push(hash().slice(1).split('/')[0]); }
  ok('다음 18번 = R2 순서', seen.join(' ') === 'I1 I3 S01 S02 S03 S04 S05 N1 N2 N3 S06 S07 S08 S09 S10 S11 S12 S13 S14'); ok('S14에서 다음 비활성', await p.locator('.story-top-nav .story-next-button').isDisabled());
  for (const [s, q, n] of [['I3', 'SQ1', 0], ['S05', 'SQ2', 2], ['N3', 'SQ3', 1], ['S06', 'SQ3', 2], ['S10', 'SQ4', 3], ['S11', 'SQ4', 0]]) { await at('#' + s); if (n) await p.locator('.controls [data-step]').nth(n).click(); await p.locator('.side-link').first().click(); await tick(); const mid = hash(); await p.locator('.story-top-nav button', { hasText: '본편으로' }).click(); await tick(); ok(`${s}/${n} → ${q} → 복귀`, mid.startsWith('#' + q) && hash() === '#' + s + (n ? '/' + n : '')); }
  await at('#S05/2'); ok('직접 단계 열기', await p.locator('[data-step="2"]').getAttribute('aria-pressed') === 'true'); await p.locator('h1').click(); await p.keyboard.press('ArrowRight'); await tick(); ok('→ 키', hash() === '#N1'); await p.keyboard.press('ArrowLeft'); await tick(); ok('← 키와 단계 기억', hash() === '#S05/2'); await p.goBack(); await tick(); ok('뒤로 가기', hash() === '#N1');
  await p.keyboard.press('p'); await tick(); ok('P 열기', await p.locator('#explanation').isVisible()); await p.keyboard.press('Escape'); await tick(); ok('Esc 닫기', !await p.locator('#explanation').isVisible());
  await p.click('[data-index]'); await tick(); ok('인덱스 23개와 옛 I2', await p.locator('#index [data-jump]').count() === 23 && await p.locator('#index [data-alias="I2"]').count() === 1); await p.click('#index [data-jump="SQ4"]'); await tick(); ok('인덱스 → SQ4', hash() === '#SQ4'); await p.locator('.story-top-nav button', { hasText: '본편으로' }).click(); await tick(); ok('직접 연 SQ4 → S10', hash().startsWith('#S10'));
}), part('화면', async ({ p, hash, at, tick }) => {
  // R3: 정적 그림에는 조작이 없고, S06은 키 네 개의 값이 미션 실행 결과와 같다
  for (const id of ['I1', 'S01', 'S02', 'S11']) { await at('#' + id); ok(`${id} 단계 없이 한 장`, await p.locator('.controls').count() === 0 && await p.locator('svg.fig text').count() > 5); }
  // R4: S06은 키 네 개 × N3과 같은 세 단계. 참조와 바뀐 개수를 미션 실행 결과와 대조한다
  const figText = () => p.evaluate(() => [...document.querySelectorAll('svg.fig text')].map(e => e.textContent).join(' '));
  await at('#S06'); ok('S06 처음은 GET D, N3과 같은 단계', await p.locator('[data-key="D"]').getAttribute('aria-pressed') === 'true' && (await p.locator('.controls [data-step]').allTextContents()).join() === '처음,연결 해제,재연결');
  for (const k of 'DCBA') { await p.click(`[data-key="${k}"]`); await tick(); ok(`S06 GET ${k} 처음 단계로`, await p.locator('[data-step="0"]').getAttribute('aria-pressed') === 'true'); const miss = [];
    for (let i = 0; i < 3; i++) { await p.locator(`.controls [data-step="${i}"]`).click(); await tick(); const t = await figText(), { l, m } = await p.evaluate(k => ({ l: DRAFT_R3.lookups[k], m: DRAFT_R4.moves[k] }), k);
      const n = Object.keys(m[0]).flatMap(x => [0, 1].filter(j => m[0][x][j] !== m[i][x][j])).length;
      for (const x of [l.hash.slice(-8), l.reply, `= ${l.index}`, `${n}개`]) if (!t.includes(x)) miss.push(`${i}:${x}`);
      for (const x of 'ABCD') { const seen = await p.evaluate(x => { const T = [...document.querySelectorAll('svg.fig text')], d = T.filter(e => e.textContent === x && e.classList.contains('result')).find(e => { const b = e.getBBox(); return T.some(q => q.textContent === 'data' && Math.abs(q.getBBox().y - b.y) < 70 && Math.abs(q.getBBox().x + q.getBBox().width / 2 - b.x - b.width / 2) < 4); }); if (!d) return null; const b = d.getBBox(), cx = b.x + b.width / 2; return [-78, 78].map(o => T.find(e => { const q = e.getBBox(); return Math.abs(q.x + q.width / 2 - cx - o) < 6 && Math.abs(q.y + q.height / 2 - b.y - b.height / 2) < 14; })?.textContent); }, x); if (String(seen) !== String(m[i][x].map(v => v ?? '없음'))) miss.push(`${i}:${x} ${seen}`); } }
    ok(`S06 GET ${k} 세 단계의 참조와 개수 ${miss.join(' ')}`, !miss.length); }
  await p.click('[data-key="C"]'); await p.locator('.controls [data-step="1"]').click(); await tick(); await p.click('.story-top-nav .story-next-button'); await tick(); await p.click('.story-top-nav [data-nav="-1"]'); await tick(); ok('S06 다시 열어도 키와 단계 유지', hash() === '#S06/1' && await p.locator('[data-key="C"]').getAttribute('aria-pressed') === 'true');
  await p.locator('[data-reset]').click(); await tick(); await p.locator('[data-go]').click(); await p.locator('[data-go]').click(); await tick(); ok('S06 초기화 뒤 한 단계 ▶ 두 번 → 재연결, 키 유지', hash() === '#S06/2' && await p.locator('[data-key="C"]').getAttribute('aria-pressed') === 'true');
  await at('#N2'); ok('N2 시안 단계 4개와 참조 설명', await p.locator('.controls [data-step]').count() === 4 && /포인터/.test(await figText()) && !/0x/.test(await figText()));
  await at('#S02'); { const t = await figText(); ok('S02 하나의 프로세스와 모듈', ['Python 프로세스 하나', 'cli.py', 'parser.py', 'commands.py', 'store.py', 'resp.py'].every(x => t.includes(x))); }
  await at('#S07'); ok('S07 주제 3개, 진행 버튼 없음', await p.locator('.controls [data-step]').count() === 3 && await p.locator('[data-go]').count() === 0); await p.locator('[data-step="2"]').click(); await tick(); { const t = await figText(); ok('S07 네 영역, 세 측정, RSS는 재지 않음', ['Code', 'Data', 'Heap', 'Stack', '3.1MB', '53.1MB', '79.7MB', 'PrivateUsage', 'tracemalloc', 'MinHeap'].every(x => t.includes(x)) && /RSS[^]*재지 않음/.test(t)); }
  await at('#S10/4'); { const t = await figText(), v = await p.evaluate(() => DRAFT_R4.deadlines); ok('S10 다른 시각에 설정', await p.locator('.controls [data-step]').count() === 6 && v.slice(0, 3).every(d => t.includes(d.cmd)) && v[2].heap[0].join() === '4,C' && ['별도 실험', '만료 5', '만료 4'].every(x => t.includes(x))); }
  for (const id of ['SQ1', 'SQ2', 'SQ3', 'SQ4', 'I1', 'I3', 'N2', 'S06', 'S07', 'S10', 'S14']) { await at('#' + id); await p.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true)); const t = await p.evaluate(() => document.querySelector('.story-slide').innerText + document.querySelector('#explanation').textContent); ok(`${id} 원문 기호 누출 없음`, !/&gt;|&lt;|&amp;|<br>|\*\*|undefined|NaN|\]\(/.test(t)); }
  // R2: 옛 I2 주소, 사이드 퀘스트의 절과 스크롤 복원
  for (const h of ['#I2', '#I2/0']) { await at(h); ok(`${h} → I1의 설명`, hash().startsWith('#I1') && await p.locator('#explanation').isVisible() && await p.evaluate(() => { const e = [...document.querySelectorAll('#explanation h2,#explanation h3,#explanation h4,#explanation h5')].find(x => x.textContent.includes('Redis의 역할과 활용 분야')), r = e?.getBoundingClientRect(); return r && r.top >= 0 && r.top < innerHeight; })); }
  await at('#I1'); await p.click('[data-index]'); await p.click('#index [data-alias="I2"]'); await tick(); ok('인덱스의 옛 I2', hash().startsWith('#I1') && await p.locator('#explanation').isVisible() && !await p.locator('#index').isVisible());
  await at('#S08'); ok('연결 없는 장면에는 버튼 없음', await p.locator('[data-quests]').count() === 0);
  await at('#S05/2'); await p.click('[data-quests]'); await tick(); ok('위 버튼 → 사이드 퀘스트 묶음', await p.evaluate(() => { const r = document.querySelector('.side-quests').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && document.activeElement.classList.contains('side-link'); }));
  const y0 = await p.evaluate(() => scrollY); await p.locator('.side-link').nth(1).click(); await tick(); ok('S05 → SQ1 1-4 펼침', hash().startsWith('#SQ1') && await p.evaluate(() => { const d = document.activeElement?.closest('details'); return !!d?.open && d.querySelector('summary').textContent.includes('1-4'); }));
  await p.locator('.story-top-nav button', { hasText: '본편으로' }).click(); await tick(); ok('복귀 단계와 스크롤', hash() === '#S05/2' && Math.abs(await p.evaluate(() => scrollY) - y0) < 40);
}), part('S14 단계', async ({ p, at, step, settle, fig }) => {
  // R2: S14 재생. 값은 states.js와 대조한다
  await at('#S14'); ok('S14 자동 시작 안 함', await step() === 0 && await p.locator('[data-play]').getAttribute('aria-pressed') !== 'true'); await p.waitForTimeout(3600); ok('S14 기다려도 그대로', await step() === 0);
  const frames = await p.evaluate(() => DRAFT_S14), F = []; let miss = [];
  for (let i = 0; i < frames.length; i++) {
    if (i) { await p.click('[data-go]'); await settle(); } const f = frames[i], t = await p.evaluate(() => [...document.querySelectorAll('svg.fig text')].map(e => e.textContent).join(' ')); F.push(await fig());
    const must = [f.cmd, f.reply, `${f.t}초`, `${f.used}`, ...f.entries.flatMap(e => [e.key, e.value.replaceAll('"', '')]), ...f.heap.map(h => `${h[0]}`)].filter(Boolean); for (const m of must) if (!t.includes(m)) miss.push(`${i}:${m}`); if (await step() !== i) miss.push(`${i}:단계`);
  }
  ok('S14 다음으로 13단계, 값 일치 ' + miss.join(' '), !miss.length); ok('S14 끝에서 다음 비활성', await p.locator('[data-go]').isDisabled());
  let same = true; for (let i = frames.length - 2; i >= 0; i--) { await p.click('[data-back]'); await settle(); same &&= await fig() === F[i]; } ok('S14 이전으로 같은 화면', same && await step() === 0);
  for (let i = 0; i < 9; i++) await p.click('[data-go]'); await settle(); ok('S14 빠르게 눌러도 정적 상태와 같음', await step() === 9 && await fig() === F[9]);
  await p.click('[data-reset]'); await settle(); ok('S14 초기화', await step() === 0 && await fig() === F[0]);
}), part('게시 표시', async ({ p, hash, at, tick }) => {
  // 편집용 표시, 원고 버전, 시안 화면, 비공개 저장소가 화면·P·그림에 남지 않는다
  await at('#I1'); const ids = await p.evaluate(() => [...mainIds, 'SQ1', 'SQ2', 'SQ3', 'SQ4']), left = [];
  for (const id of ids) { await at('#' + id); left.push(...await p.evaluate(id => { const n = [document.querySelector('.story-slide'), document.querySelector('#explanation')], t = n.map(e => e.textContent).join(' ');
    return [...[...document.querySelectorAll('#explanation code, .story-slide code')].filter(e => /^(수정|추가)/.test(e.textContent)).map(e => e.textContent), ...(t.match(/시안|초안|파일럿|지시서|원고 S\d|\(R\d+[)~]|STORY_GATE|Owner/g) || []), ...n.flatMap(e => [...e.querySelectorAll('a[href]')]).map(a => a.getAttribute('href')).filter(h => /visual-design|pilot|\.md#sq|side-quests-s0/.test(h))].map(x => id + ':' + x); }, id)); }
  ok(`${ids.length}화면 편집 표시·시안·비공개 링크 없음 ${left.join(' ')}`, ids.length === 23 && !left.length);
  for (const [s, q, n] of [['S05', 'SQ1', '1-4'], ['N1', 'SQ2', '2-5'], ['N2', 'SQ3', '3-5'], ['S10', 'SQ4', '']]) { await at('#' + s); await p.click('.story-top-nav [data-p]'); await p.locator('#explanation a[data-side]').first().click(); await tick();
    const there = hash().startsWith('#' + q) && !await p.locator('#explanation').isVisible() && (!n || await p.locator(`.theory[data-part="${n}"]`).evaluate(d => d.open)); await p.locator('.story-top-nav button', { hasText: '본편으로' }).click(); await tick(); ok(`${s} P의 링크 → ${q} ${n} → 복귀`, there && hash().startsWith('#' + s)); }
}), part('S14 재생', async ({ p, hash, at, tick, step }) => {
  await at('#S14');
  await p.click('[data-play]'); await p.waitForTimeout(3700); ok('S14 재생', await step() === 1 && await p.locator('[data-play]').getAttribute('aria-pressed') === 'true'); await p.click('[data-play]'); const held = await step(); await p.waitForTimeout(3600); ok('S14 일시정지', await step() === held);
  await p.click('[data-play]'); await p.click('[data-back]'); await p.waitForTimeout(3600); ok('S14 수동 조작이 재생을 멈춤', await step() === held - 1);
  await p.locator('[data-seek]').fill('11'); await p.click('[data-play]'); await p.waitForTimeout(3700); ok('S14 끝에서 재생이 멈춤', await step() === 12 && await p.locator('[data-play]').getAttribute('aria-pressed') !== 'true');
  await p.click('[data-play]'); await tick(); ok('S14 끝에서 재생하면 처음부터', await step() === 0); await p.click('.story-top-nav [data-nav="-1"]'); await p.waitForTimeout(3600); ok('장면을 옮기면 재생 멈춤', hash().startsWith('#S13'));
}), part('S14 그 밖', async ({ p, hash, at, tick, step }) => {
  await at('#S14/7'); ok('S14 직접 단계 열기', await step() === 7); await p.locator('.side-link').first().click(); await tick(); await p.locator('.story-top-nav button', { hasText: '본편으로' }).click(); await tick(); ok('S14/7 → SQ1 → 복귀', hash() === '#S14/7' && await step() === 7);
  await p.emulateMedia({ reducedMotion: 'reduce' }); await at('#S14'); ok('움직임 줄이기: 재생 숨김', !await p.locator('[data-play]').isVisible()); await p.click('[data-go]'); ok('움직임 줄이기: 전환 없이 이동', await step() === 1 && await p.evaluate(() => document.getAnimations().length) === 0); await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.setViewportSize({ width: 390, height: 844 }); await at('#S14'); ok('390 S14 조작 줄 넘침 없음', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && [...document.querySelectorAll('.controls button')].filter(b => b.offsetParent).every(b => b.offsetHeight >= 44)));
  await at('#S10'); await p.click('.story-top-nav [data-p]'); await tick(); ok('390 P 열림·닫힘', await p.locator('#explanation').isVisible()); await p.click('#explanation [data-close]'); ok('390 닫힘', !await p.locator('#explanation').isVisible());
  await p.setViewportSize({ width: 720, height: 450 }); await at('#S05'); ok('200% 확대에 해당하는 폭에서 가로 넘침 없음', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
})]);
console.log('실패', bad); await b.close(); srv.close(); process.exitCode = bad ? 1 : 0;
