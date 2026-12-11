// B4-2 S2 visual QA capture + layout checks (Lead QA, run outside the implementer sandbox).
// Usage: node reports/b42-s2/capture.mjs [baseURL] [screens,comma,separated]   (dev server must already be running)
// A partial run (screens given) merges its rows into capture-report.json instead of replacing the file.
// Every run then checks coverage (25 screens x 10 viewport/theme rows = 250) and rewrites qa-summary.md.
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4174';
const only = process.argv[3]?.split(',');
const out = new URL('./screenshots/', import.meta.url);
mkdirSync(out, { recursive: true });
const file = name => new URL(name, out).pathname.slice(1);

const viewports = [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [768, 1024], [390, 844], [360, 800]];
const all = ['intro', '1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '3-3', '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '5-3',
  '6-1', '6-2', '6-3', '6-4', '7-1', '7-2', '7-3', 'SQ-1', 'SQ-2', 'SQ-3'];
const screens = only ?? all;
const lightAt = new Set(['1920x1080', '1280x720', '390x844']);
const fullAt = new Set(['1280x720', '390x844']);
const url = s => `${base}/#/missions/main-M08/story${s === 'intro' ? '' : '?screen=' + s}`;

async function toEnd(page) {
  const seg = page.locator('[data-b42-visual] [role="radiogroup"] button, [data-b42-visual] .b41-seg button');
  const segs = await seg.count();
  if (segs) {
    for (let i = 0; i < segs; i++) {
      if (await seg.nth(i).isEnabled()) {
        await seg.nth(i).click();
        const end = page.getByRole('button', { name: /끝으로/ });
        if (await end.count() && await end.first().isEnabled()) await end.first().click();
      }
    }
    return;
  }
  const end = page.getByRole('button', { name: /끝으로/ });
  for (let i = 0; i < await end.count(); i++) if (await end.nth(i).isEnabled()) await end.nth(i).click();
}

async function checks(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const issues = [];
    if (document.documentElement.scrollWidth > vw + 1) issues.push(`horizontal overflow ${document.documentElement.scrollWidth}>${vw}`);
    const root = document.querySelector('.b42-story') ?? document.body;
    for (const el of root.querySelectorAll('h1,h2,h3,p,li,button,summary,label,span,b,code,a,td,th')) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || el.closest('[hidden],[inert],dialog:not([open]),details:not([open]) > :not(summary)')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.right > vw + 1 || r.left < -1) issues.push(`offscreen <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 40)}"`);
      if ((s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1) issues.push(`clipped <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 40)}"`);
      if ((el.tagName === 'BUTTON' || el.tagName === 'SUMMARY') && vw <= 768 && r.height < 40) issues.push(`small touch target ${Math.round(r.height)}px "${el.textContent.trim().slice(0, 20)}"`);
      const fs = parseFloat(s.fontSize);
      if (fs < 12) issues.push(`font ${fs}px "${el.textContent.trim().slice(0, 30)}"`);
    }
    for (const t of root.querySelectorAll('svg text')) {
      const r = t.getBoundingClientRect();
      if (r.width && r.height < 11) issues.push(`svg text ${r.height.toFixed(1)}px "${t.textContent.trim().slice(0, 30)}"`);
      if (r.width && (r.right > vw + 1 || r.left < -1)) issues.push(`svg text offscreen "${t.textContent.trim().slice(0, 30)}"`);
    }
    const h1 = document.querySelector('h1');
    const h1s = h1 ? getComputedStyle(h1) : null;
    if (h1s && /mono|consol|courier/i.test(h1s.fontFamily)) issues.push(`h1 monospace ${h1s.fontFamily}`);
    const visual = document.querySelector('[data-b42-visual]');
    const vr = visual?.getBoundingClientRect();
    const top = document.querySelector('.b42-locbar, [data-b42-locbar]')?.getBoundingClientRect();
    return {
      issues: [...new Set(issues)],
      pageHeight: document.documentElement.scrollHeight,
      h1Lines: h1 ? Math.round(h1.getBoundingClientRect().height / parseFloat(h1s.lineHeight || '1')) : null,
      locbarHeight: top ? Math.round(top.height) : null,
      visualTop: vr ? Math.round(vr.top) : null,
    };
  });
}

const browser = await chromium.launch();
const report = [];
for (const [w, h] of viewports) {
  const vp = `${w}x${h}`;
  for (const theme of lightAt.has(vp) ? ['dark', 'light'] : ['dark']) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await context.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    for (const screen of screens) {
      await page.goto(url(screen));
      await page.waitForSelector(screen === 'intro' ? 'h1' : '[data-b42-visual]');
      await page.waitForTimeout(120);
      const tag = `${screen}_${vp}_${theme}`;
      const first = await checks(page);
      await page.screenshot({ path: file(`${tag}.png`) });
      let end = null;
      if (screen !== 'intro' && theme === 'dark') {
        await toEnd(page);
        await page.waitForTimeout(150);
        end = await checks(page);
        if (fullAt.has(vp)) await page.screenshot({ path: file(`${tag}_end_full.png`), fullPage: true });
      }
      report.push({ screen, viewport: vp, theme, initial: first, end, errors: [...errors] });
      errors.length = 0;
    }
    await context.close();
  }
}
await browser.close();

// Merge: a partial run replaces only its own (screen, viewport, theme) rows.
const reportUrl = new URL('./capture-report.json', import.meta.url);
const key = r => `${r.screen}|${r.viewport}|${r.theme}`;
const previous = only && existsSync(reportUrl) ? JSON.parse(readFileSync(reportUrl, 'utf8')) : [];
const merged = new Map(previous.map(r => [key(r), r]));
const runAt = new Date().toISOString();
for (const r of report) merged.set(key(r), { ...r, capturedAt: runAt });
const combos = viewports.flatMap(([w, h]) => (lightAt.has(`${w}x${h}`) ? ['dark', 'light'] : ['dark']).map(t => [`${w}x${h}`, t]));
const ordered = all.flatMap(s => combos.map(([v, t]) => merged.get(`${s}|${v}|${t}`)).filter(Boolean));
writeFileSync(reportUrl, JSON.stringify(ordered, null, 1));

const missing = all.flatMap(s => combos.filter(([v, t]) => !merged.has(`${s}|${v}|${t}`)).map(([v, t]) => `${s} ${v} ${t}`));
const issuesOf = r => [...(r.initial?.issues ?? []), ...(r.end?.issues ?? []), ...(r.errors ?? [])];
const lines = [
  '# B4-2 S2 시각 QA 결과 (capture.mjs 자동 생성)', '',
  `> 기록 ${ordered.length} / 기대 ${all.length * combos.length} (화면 ${all.length} = 인트로 + 메인 21 + Side Quest 3, 뷰포트·테마 ${combos.length}) · 누락 ${missing.length} · 이상 ${ordered.filter(r => issuesOf(r).length).length}`,
  '> 검사: 가로 넘침 · 화면 밖 글자 · 잘림 · 12px 미만 글자 · SVG 글자 11px 미만 · 모바일 터치 높이 40px 미만 · 큰 제목 고정폭 글꼴 · 콘솔 오류. Dark는 첫 화면과 끝 상태(재생 끝·조건 전부 선택) 두 번 검사.', '',
  '| 화면 | ' + combos.map(([v, t]) => `${v}${t === 'light' ? ' L' : ''}`).join(' | ') + ' |',
  '| --- | ' + combos.map(() => '---').join(' | ') + ' |',
  ...all.map(s => `| ${s} | ` + combos.map(([v, t]) => { const r = merged.get(`${s}|${v}|${t}`); return !r ? '누락' : issuesOf(r).length ? `이상 ${issuesOf(r).length}` : 'PASS'; }).join(' | ') + ' |'),
  '', missing.length ? '누락: ' + missing.join(', ') : '누락 없음.',
  ...ordered.filter(r => issuesOf(r).length).map(r => `- ${r.screen} ${r.viewport} ${r.theme}: ${issuesOf(r).join(' / ')}`),
  '',
];
writeFileSync(new URL('./qa-summary.md', import.meta.url), lines.join('\n'));

const bad = ordered.filter(r => issuesOf(r).length);
console.log(`this run: ${report.length} captures · report rows: ${ordered.length}/${all.length * combos.length} · missing: ${missing.length} · with issues: ${bad.length}`);
for (const r of bad) console.log(JSON.stringify({ s: r.screen, v: r.viewport, t: r.theme, issues: issuesOf(r) }));
if (missing.length) process.exitCode = 1;
