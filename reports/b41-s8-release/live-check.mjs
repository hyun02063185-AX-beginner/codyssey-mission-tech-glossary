// B4-1 S8 — live GitHub Pages check (read-only). Usage: node live-check.mjs <repoRoot>
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('playwright');

const BASE = 'https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/';
const addr = (r) => BASE + '#' + r;
const STORY = '/missions/main-M07/story';
const MISSION = '/missions/main-M07';
const INTRO = 'B4-1 — Linux 서버 운영 환경 구축과 자동 점검';
const retired = /pilot|파일럿|__preview|b41-p1/i;
const out = [];
let fails = 0;
const log = (ok, msg) => { if (!ok) fails++; out.push(`${ok ? 'PASS' : 'FAIL'} ${msg}`.trimEnd()); };
const T = 20000;

const browser = await chromium.launch({ channel: 'chrome' });
async function ctx(vp, scheme = 'dark') {
  const c = await browser.newContext({ viewport: vp, colorScheme: scheme });
  const p = await c.newPage();
  p.errors = [];
  p.on('console', (m) => { if (m.type() === 'error') p.errors.push(m.text()); });
  p.on('pageerror', (e) => p.errors.push(String(e)));
  p.scripts = new Set();
  p.on('response', (r) => { const u = r.url(); if (/\/assets\/.+\.(js|css)$/.test(u)) p.scripts.add(u.split('/assets/')[1] + ' ' + r.status()); });
  return { c, p };
}
const overflow = (p) => p.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
const scene = (p) => p.locator('[data-b41-scene]').getAttribute('data-b41-scene', { timeout: T });
const nav = (p) => p.getByRole('navigation', { name: '장면 위치와 이동' });
const step = async (name, fn) => { try { await fn(); } catch (e) { log(false, `${name}: ${String(e.message).split('\n')[0]}`); } };

// A. Entry → story → return (1440 dark, then theme light persistence)
{
  const { c, p } = await ctx({ width: 1440, height: 900 });
  await step('A entry/return', async () => {
    await p.goto(addr('/missions'));
    const card = p.locator('[data-mission="main-m07"]');
    await card.waitFor({ timeout: T });
    log((await card.locator('.mission-material-badges').innerText()).trim() === '미션 스토리', 'A1 미션 목록 B4-1 카드 배지 = 미션 스토리');
    await card.getByRole('link', { name: '미션 살펴보기 →' }).click();
    await p.waitForURL(addr(MISSION), { timeout: T });
    const detail = p.locator('.mission-learning-page');
    await detail.waitFor({ timeout: T });
    log(/관리자가 계속 지켜보지 않아도, Linux 서버는/.test(await detail.innerText()), 'A2 미션 소개 핵심 질문 표시');
    for (const k of ['concepts', 'guide']) {
      const u = detail.locator(`[data-material="${k}"]`);
      log((await u.getByText('준비 중 · 미제공').count()) === 1 && (await u.getByRole('link').count()) === 0, `A3 ${k} = 준비 중 · 미제공(링크 없음)`);
    }
    log(!retired.test(await detail.innerText()), 'A4 미션 소개에 미리보기·파일럿 문구 없음');
    await detail.locator('[data-material="story"]').getByRole('link', { name: '미션 스토리 시작 →' }).click();
    await p.waitForURL(addr(STORY), { timeout: T });
    await p.getByRole('heading', { name: INTRO, level: 1 }).waitFor({ timeout: T });
    log(true, 'A5 스토리 카드 → 인트로 제목 표시');
    log(!retired.test(await p.locator('body').innerText()), 'A6 인트로에 미리보기·파일럿 문구 없음');
    log((await overflow(p)) === 0, 'A7 인트로 가로 넘침 0 (1440)');
    await p.getByRole('link', { name: '강의 시작하기 →' }).click();
    await p.waitForURL(addr(STORY) + '?scene=1', { timeout: T });
    log(await p.locator('[data-b41-scene="1"]').waitFor({ timeout: T }).then(() => true, () => false), 'A8 강의 시작 → 장면 1');
    log((await p.locator('[data-presentation-theme]').getAttribute('data-presentation-theme')) === 'dark', 'A9 기본 테마 dark');
    await nav(p).getByRole('link', { name: /다음 장면/ }).click();
    await p.waitForURL(/scene=2$/, { timeout: T });
    log(await p.locator('[data-b41-scene="2"]').waitFor({ timeout: T }).then(() => true, () => false), 'A10 다음 장면 → 2');
    await nav(p).getByRole('link', { name: /이전 장면/ }).click();
    await p.waitForURL(/scene=1$/, { timeout: T });
    log(await p.locator('[data-b41-scene="1"]').waitFor({ timeout: T }).then(() => true, () => false), 'A11 이전 장면 → 1');
    await p.goto(addr(STORY) + '?scene=7');
    await p.locator('[data-b41-scene="7"]').waitFor({ timeout: T });
    await p.getByRole('navigation', { name: '미션 학습 메뉴' }).locator('summary').click();
    await p.getByRole('combobox', { name: '강의 화면 테마' }).selectOption('light');
    await p.reload();
    await p.locator('[data-b41-scene="7"]').waitFor({ timeout: T });
    log((await p.locator('[data-presentation-theme]').getAttribute('data-presentation-theme')) === 'light', 'A12 장면 7에서 Light 선택 → 새로고침 후 장면 7·Light 유지');
    await p.goto(addr(STORY) + '?scene=13');
    await p.locator('[data-b41-scene="13"]').waitFor({ timeout: T });
    await nav(p).getByRole('link', { name: '강의 소개로 →' }).click();
    await p.waitForURL(addr(STORY), { timeout: T });
    await p.getByRole('heading', { name: INTRO, level: 1 }).waitFor({ timeout: T });
    log(true, 'A13 장면 13 → 강의 소개로 → 인트로');
    await p.getByRole('link', { name: /B4-1 미션 소개로 돌아가기/ }).click();
    await p.waitForURL(addr(MISSION), { timeout: T });
    log(true, 'A14 ← 미션 → 미션 소개 복귀');
    await p.getByRole('link', { name: '← 미션 학습', exact: true }).click();
    await p.waitForURL(addr('/missions'), { timeout: T });
    await p.locator('[data-mission="main-m07"]').waitFor({ timeout: T });
    log(true, 'A15 ← 미션 학습 → 미션 목록 복귀');
  });
  log(p.errors.length === 0, `A16 콘솔 오류 ${p.errors.length}건 ${p.errors.slice(0, 3).join(' | ')}`);
  out.push('  loaded assets: ' + [...p.scripts].filter((s) => /^(index|B41Story)/.test(s)).join(', '));
  await c.close();
}

// B. Direct scene access in a fresh context (no history), 1920 light OS
for (const n of [1, 7, 13]) {
  const { c, p } = await ctx({ width: 1920, height: 1080 }, 'light');
  await step(`B scene ${n}`, async () => {
    await p.goto(addr(STORY) + '?scene=' + n);
    await p.locator(`[data-b41-scene="${n}"]`).waitFor({ timeout: T });
    await p.reload();
    await p.locator(`[data-b41-scene="${n}"]`).waitFor({ timeout: T });
    const vis = await p.locator('[data-b41-visual]').isVisible();
    log(vis && (await overflow(p)) === 0, `B${n} 새 창 ?scene=${n} 직접 접근·새로고침 → 장면 ${n}, 그림 표시, 가로 넘침 0 (1920)`);
  });
  log(p.errors.length === 0, `B${n} 콘솔 오류 ${p.errors.length}건 ${p.errors.slice(0, 3).join(' | ')}`);
  await c.close();
}

// C. Mobile 390×844 and 360×800
for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 800 }]) {
  const { c, p } = await ctx(vp);
  await step(`C ${vp.width}`, async () => {
    await p.goto(addr(STORY));
    await p.getByRole('heading', { name: INTRO, level: 1 }).waitFor({ timeout: T });
    await p.evaluate(() => document.fonts.ready.then(() => true));
    const o1 = await overflow(p);
    await p.getByRole('link', { name: '강의 시작하기 →' }).click();
    await p.locator('[data-b41-scene="1"]').waitFor({ timeout: T });
    await p.evaluate(() => document.fonts.ready.then(() => true));
    const o2 = await overflow(p);
    log(o1 === 0 && o2 === 0, `C${vp.width} 모바일 인트로·장면 1 가로 넘침 ${o1}/${o2}`);
  });
  log(p.errors.length === 0, `C${vp.width} 콘솔 오류 ${p.errors.length}건`);
  await c.close();
}

// D. Retired preview URL
{
  const { c, p } = await ctx({ width: 1440, height: 900 });
  await step('D retired', async () => {
    await p.goto(addr('/__preview/b41-p1?scene=3'));
    await p.getByText('존재하지 않는 페이지입니다.', { exact: true }).waitFor({ timeout: T });
    log((await p.locator('.b41-pilot').count()) === 0, 'D1 #/__preview/b41-p1 → 없는 페이지 안내, B4-1 화면 없음');
  });
  await c.close();
}

// E. Existing public missions
const existing = [
  ['B1-1 story', '/missions/main-M01/story', '.mission-story-overview'],
  ['B1-1 scene', '/missions/main-M01/story?scene=1&screen=1', '.b11-lesson'],
  ['B1-1 concepts', '/missions/main-M01/story/concepts', null],
  ['B2-1 story', '/missions/main-M03/story', '.b21-service-page .mission-story-overview'],
  ['B3-1 story-map', '/missions/main-M05/story-map', '.mission-story-overview'],
  ['B3-1 concepts', '/missions/main-M05/story-map/concepts', null],
  ['B3-2 story v0.7', '/missions/main-M06/story', '.b32-v07.v07-hub'],
  ['B6-1 story', '/missions/main-M11/story', '.b61-story-overview'],
  ['B6-1 concepts', '/missions/main-M11/story/concepts', null],
  ['B1-1 detail', '/missions/main-M01', '.mission-learning-page'],
  ['B2-1 detail', '/missions/main-M03', '.mission-learning-page'],
  ['B3-1 detail', '/missions/main-M05', '.mission-learning-page'],
  ['B3-2 detail', '/missions/main-M06', '.mission-learning-page'],
  ['B6-1 detail', '/missions/main-M11', '.mission-learning-page'],
];
for (const [name, route, sel] of existing) {
  const { c, p } = await ctx({ width: 1440, height: 900 });
  await step(`E ${name}`, async () => {
    await p.goto(addr(route));
    await p.waitForLoadState('networkidle');
    if (sel) await p.locator(sel).first().waitFor({ timeout: T });
    const h1 = p.locator('h1:visible').first();
    await h1.waitFor({ timeout: T });
    const body = await p.locator('body').innerText();
    const ok = !body.includes('존재하지 않는 페이지입니다.') && !/불러옵니다|불러오는 중/.test(body) && body.length > 200;
    const h = (await h1.innerText()).replace(/\s+/g, ' ').slice(0, 60);
    log(ok, `E ${name} ${route} → h1 "${h}"${sel ? ` · ${sel} 표시` : ''} · 본문 ${body.length}자`);
  });
  log(p.errors.length === 0, `E ${name} 콘솔 오류 ${p.errors.length}건 ${p.errors.slice(0, 2).join(' | ')}`);
  await c.close();
}

await browser.close();
out.push(`SUMMARY fails=${fails} at ${new Date().toISOString()}`);
console.log(out.join('\n'));
process.exit(fails ? 1 : 0);
