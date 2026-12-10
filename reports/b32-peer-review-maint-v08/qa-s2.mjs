// B3-2 v0.8 S2 — independent browser QA (Claude; implementation by Codex).
// Usage (repo root): start `npx vite --host 127.0.0.1 --port 5196 --strictPort` (development = v0.8)
//   and `npx vite --mode b32-v07 --host 127.0.0.1 --port 5197 --strictPort` (v0.7 snapshot for sim comparison),
//   then `node reports/b32-peer-review-maint-v08/qa-s2.mjs [section]` (sections: scenes, matrix, panel, sims, nav).
// Writes qa-s2-captures/*.png and qa-s2-captures/qa-s2-log.txt. No network beyond localhost; no AI API calls.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const only = process.argv[2];
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const out = path.join(root, 'reports/b32-peer-review-maint-v08/qa-s2-captures');
mkdirSync(out, { recursive: true });
const V08 = `http://127.0.0.1:${process.env.QA_V08 ?? 5196}/#`;
const V07 = `http://127.0.0.1:${process.env.QA_V07 ?? 5197}/#`;
const story = '/missions/main-M06/story';
const map = '/missions/main-M06/story/concepts';
const MAIN = ['intro', 'git-ask', 'git-result', 'context', 'prompt', 'request-json', 'api-request', 'temperature',
  'max-tokens', 'http-response', 'response-extract', 'validate-exit', 'human-judgment'];
const log = [], failures = [];
const record = (line, ok = true) => { log.push(`${ok ? 'PASS' : 'FAIL'} ${line}`); if (!ok) failures.push(line); };
const note = line => log.push(`NOTE ${line}`);
const unitUrl = (id, lens) => `${story}?unit=${id}${lens && lens !== 'all' ? '&lens=' + lens : ''}`;

const browser = await chromium.launch({ channel: 'chrome' });
async function open(base, url, [width, height], theme = 'dark') {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
  await context.route(url => !/^http:\/\/(127\.0\.0\.1|localhost)/.test(url.toString()), r => r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(base + url);
  await page.waitForSelector('.v07-story h1, .v07-hub', { timeout: 20000 });
  await page.waitForTimeout(400);
  return { context, page, errors };
}

// Polite (존댓말) sentence endings in learner-facing scene text; quotes and code excluded.
const POLITE = /(습니다|습니까|세요|에요|예요|해요|까요|이죠|하죠)\s*[.?!]?$/;
const learnerText = page => page.evaluate(() => {
  const pick = sel => [...document.querySelectorAll(sel)];
  const clean = el => { const c = el.cloneNode(true); c.querySelectorAll('pre, code, blockquote, .v08-source, summary').forEach(n => n.remove()); return c.textContent; };
  const parts = [...pick('.v07-slide h1, .v07-slide-title, .v08-lead, .v08-followup, .v08-next, .v08-goals'),
    ...pick('#v07-explanation .v07-explanation-body > :is(p, ul, ol, table, details)')].map(clean);
  return parts.join('\n').replace(/[“"‘'][^”"’']*[”"’']/g, ' ');
});
const politeHits = text => text.split(/(?<=[.?!])\s+|\n/).map(s => s.trim()).filter(s => POLITE.test(s));
const sentences = text => text.replace(/\([^)]*\)/g, '').split(/(?<=[.?!])\s+(?=\S)/).map(s => s.trim()).filter(Boolean).length;

const metrics = page => page.evaluate(() => {
  const r = sel => document.querySelector(sel)?.getBoundingClientRect();
  const visual = r('main [data-v07-visual]'), lead = document.querySelector('.v08-lead');
  return {
    visualId: document.querySelector('main [data-v07-visual]')?.getAttribute('data-v07-visual'),
    flowHeight: r('.v08-flow, [data-v08-flow], .b32-v08 [class*="flow"]')?.height ?? -1,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    leadText: lead?.textContent ?? '', visualTop: visual?.top ?? -1, visualBottom: visual?.bottom ?? -1,
    viewport: innerHeight, progress: document.querySelector('.v07-slide-nav span')?.textContent,
    speakerOpen: [...document.querySelectorAll('#v07-explanation details')].find(d => d.querySelector('summary')?.textContent === '발표자 노트')?.open ?? null,
    theme: document.querySelector('.mission-presentation')?.getAttribute('data-presentation-theme'),
  };
});

// ---- 1. All 13 Main scenes, 1920×1080 dark + text checks ---------------------------------
if (!only || only === 'scenes') {
  let total = 0;
  for (const [i, id] of MAIN.entries()) {
    const { context, page, errors } = await open(V08, unitUrl(id), [1920, 1080]);
    const m = await metrics(page);
    await page.screenshot({ path: path.join(out, `s${String(i + 1).padStart(2, '0')}-${id}-1920-dark.png`) });
    await page.keyboard.press('p');
    await page.waitForTimeout(250);
    const text = await learnerText(page);
    const hits = politeHits(text);
    const count = sentences(m.leadText);
    total += m.leadText.length;
    record(`scene ${i + 1} ${id}: lead ${count} sentences / ${m.leadText.length}ch (≤3)`, count <= 3);
    record(`scene ${i + 1} ${id}: progress ${m.progress} = ${i + 1} / 13`, m.progress?.trim() === `${i + 1} / 13`);
    record(`scene ${i + 1} ${id}: visual ${m.visualId} starts in first screen (top ${Math.round(m.visualTop)} < ${m.viewport})`, m.visualTop >= 0 && m.visualTop < m.viewport);
    record(`scene ${i + 1} ${id}: no horizontal overflow (${m.overflowX})`, m.overflowX <= 1);
    record(`scene ${i + 1} ${id}: 존댓말 endings in scene/P text = ${hits.length}${hits.length ? ' → ' + hits.slice(0, 4).join(' | ') : ''}`, hits.length === 0);
    record(`scene ${i + 1} ${id}: 발표자 노트 closed by default (${m.speakerOpen})`, m.speakerOpen === false);
    record(`scene ${i + 1} ${id}: console errors ${errors.length}${errors.length ? ' → ' + errors[0].slice(0, 160) : ''}`, errors.length === 0);
    await context.close();
  }
  note(`lead text total (13 scenes) ${total}ch`);
}

// ---- 2. Viewport × theme matrix ------------------------------------------------------------
if (!only || only === 'matrix') {
  const sizes = [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]];
  const units = ['intro', 'context', 'request-json', 'temperature', 'http-response', 'validate-exit', 'human-judgment'];
  for (const [w, h] of sizes) for (const theme of ['dark', 'light']) for (const id of theme === 'dark' ? units : ['intro', 'request-json', 'http-response']) {
    const { context, page, errors } = await open(V08, unitUrl(id), [w, h], theme);
    const m = await metrics(page);
    await page.screenshot({ path: path.join(out, `m-${id}-${w}x${h}-${theme}.png`) });
    record(`${w}x${h} ${theme} ${id}: overflowX ${m.overflowX}, flow ${Math.round(m.flowHeight)}px, visual top ${Math.round(m.visualTop)}/${h}, theme=${m.theme}, errors ${errors.length}`,
      m.overflowX <= 1 && m.theme === theme && errors.length === 0 && m.flowHeight <= (w >= 1000 ? 80 : 56));
    await context.close();
  }
}

// ---- 3. P panel (explanation) and hub ------------------------------------------------------
if (!only || only === 'panel') {
  for (const [w, h] of [[1920, 1080], [1280, 720], [390, 844]]) for (const id of ['git-result', 'http-response', 'human-judgment']) for (const theme of ['dark', 'light']) {
    const { context, page } = await open(V08, unitUrl(id), [w, h], theme);
    await page.keyboard.press('p');
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ open: !document.getElementById('v07-explanation')?.hidden,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      compare: !!document.querySelector('#v07-explanation .v08-compare'), table: !!document.querySelector('#v07-explanation table') }));
    await page.screenshot({ path: path.join(out, `p-${id}-${w}x${h}-${theme}.png`) });
    record(`P panel ${id} ${w}x${h} ${theme}: open ${state.open}, overflowX ${state.overflowX}, compare figure ${state.compare}, table ${state.table}`, state.open && state.overflowX <= 1);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    record(`P panel ${id} ${w}x${h} ${theme}: Escape closes`, await page.evaluate(() => document.getElementById('v07-explanation')?.hidden === true));
    await context.close();
  }
  for (const [w, h] of [[1920, 1080], [390, 844]]) for (const theme of ['dark', 'light']) {
    const { context, page, errors } = await open(V08, story, [w, h], theme);
    await page.screenshot({ path: path.join(out, `hub-${w}x${h}-${theme}.png`), fullPage: true });
    const hub = await page.evaluate(() => ({ text: document.querySelector('.v07-hub')?.textContent ?? '', overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    record(`hub ${w}x${h} ${theme}: overflowX ${hub.overflowX}, concept-map link ${hub.text.includes('개념지도')}, errors ${errors.length}`, hub.overflowX <= 1 && errors.length === 0);
    await context.close();
  }
}

// ---- 4. Simulation preservation: v0.7 vs v0.8 controls and state changes -------------------
if (!only || only === 'sims') {
  const pairs = [['git-result', 'git-result'], ['context', 'context'], ['prompt', 'prompt'], ['params', 'request-json'], ['request-json', 'request-json'],
    ['temperature', 'temperature'], ['max-tokens', 'max-tokens'], ['http-response', 'http-response'], ['validate-exit', 'validate-exit']];
  async function inventory(base, id) {
    const { context, page } = await open(base, unitUrl(id), [1440, 900]);
    const visual = page.locator('main [data-v07-visual]');
    const vid = await visual.getAttribute('data-v07-visual');
    const controls = visual.locator('button, input, select, [role="radio"], [role="tab"], [role="switch"]');
    const n = await controls.count();
    const names = [], changed = [];
    for (let k = 0; k < n; k++) {
      const c = controls.nth(k);
      const name = ((await c.getAttribute('aria-label')) ?? (await c.textContent()) ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const type = await c.evaluate(el => el.tagName.toLowerCase() + (el.getAttribute('type') ? ':' + el.getAttribute('type') : ''));
      names.push(`${type} ${name}`);
      if (!(await c.isVisible()) || !(await c.isEnabled())) continue;
      const before = await visual.innerText();
      if (type === 'input:range') { await c.focus(); await page.keyboard.press('End'); await page.waitForTimeout(150); if ((await visual.innerText()) === before) { await page.keyboard.press('Home'); } }
      else if (type.startsWith('input:checkbox') || type.startsWith('input:radio')) await c.check({ force: true }).catch(() => c.click());
      else if (type === 'select') { const opts = await c.locator('option').allTextContents(); await c.selectOption({ index: opts.length - 1 }); }
      else await c.click();
      await page.waitForTimeout(150);
      if ((await visual.innerText()) !== before) changed.push(name);
    }
    await page.screenshot({ path: path.join(out, `sim-${base === V07 ? 'v07' : 'v08'}-${id}.png`) });
    await context.close();
    return { vid, n, names, changed };
  }
  for (const [old, now] of pairs) {
    const a = await inventory(V07, old), b = await inventory(V08, now);
    note(`sim ${old}→${now}: v0.7 ${a.vid} ${a.n} controls (${a.changed.length} change state) | v0.8 ${b.vid} ${b.n} controls (${b.changed.length} change state)`);
    note(`  v0.7: ${a.names.join(' · ')}`);
    note(`  v0.8: ${b.names.join(' · ')}`);
    record(`sim ${now}: interactive in v0.8 (${b.changed.length} state-changing controls ≥ 1)`, b.changed.length >= 1 || /^figure:/.test(b.vid ?? ''));
  }
}

// ---- 5. Lens paths, keyboard, alias, deep links, concept map round trip --------------------
if (!only || only === 'nav') {
  for (const [lens, n] of [['all', 13], ['python', 9], ['ai', 8], ['git', 6]]) {
    const first = { all: 'intro', python: 'cli-entry', ai: 'prompt', git: 'git-ask' }[lens];
    const { context, page } = await open(V08, unitUrl(first, lens), [1440, 900]);
    const seen = [];
    for (let k = 0; k < 20; k++) {
      seen.push(new URLSearchParams(new URL(page.url()).hash.split('?')[1]).get('unit'));
      const progress = (await page.locator('.v07-slide-nav span').textContent())?.trim();
      if (progress?.startsWith(`${k + 1} / `) && progress.endsWith(`/ ${n}`) && k + 1 === n) break;
      await page.locator('.v07-slide').focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(150);
    }
    const progress = (await page.locator('.v07-slide-nav span').textContent())?.trim();
    record(`lens ${lens}: ArrowRight walks ${seen.length} scenes ending "${progress}" (expect ${n}) → ${seen.join(' · ')}`, seen.length === n && progress === `${n} / ${n}`);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(150);
    record(`lens ${lens}: ArrowLeft goes back to ${n - 1} / ${n}`, (await page.locator('.v07-slide-nav span').textContent())?.trim() === `${n - 1} / ${n}`);
    await context.close();
  }
  { // params alias
    const { context, page } = await open(V08, `${story}?unit=params&lens=python`, [1440, 900]);
    await page.waitForTimeout(300);
    const hash = new URL(page.url()).hash, notice = await page.locator('.v07-notice').first().textContent().catch(() => '');
    await page.screenshot({ path: path.join(out, 'nav-params-alias-1440.png') });
    record(`alias params → ${hash} · notice "${notice?.trim().slice(0, 80)}"`, hash.includes('unit=request-json') && hash.includes('lens=python') && /요청 JSON/.test(notice ?? ''));
    await context.close();
  }
  { // legacy v0.7 bookmarks
    for (const q of ['unit=params', 'unit=temperature&lens=ai', 'unit=diff-hunk&lens=git', 'side=stage-areas', 'unit=nope']) {
      const { context, page, errors } = await open(V08, `${story}?${q}`, [1280, 720]);
      record(`deep link ?${q} → ${new URL(page.url()).hash.split('?')[1] ?? '(hub)'} · errors ${errors.length}`, errors.length === 0);
      await context.close();
    }
  }
  { // concept map round trip from request-json (python lens)
    const { context, page, errors } = await open(V08, unitUrl('request-json', 'python'), [1440, 900]);
    await page.locator('.learning-focus-menu summary').click();
    await page.locator('.learning-focus-menu').getByRole('link', { name: '개념지도', exact: true }).click();
    await page.waitForSelector('[data-map-node]', { timeout: 20000 });
    await page.waitForTimeout(500);
    const mapHash = new URL(page.url()).hash;
    await page.screenshot({ path: path.join(out, 'nav-map-from-request-json-1440.png') });
    await page.locator('[data-map-node="N27"]').click().catch(() => {});
    await page.waitForTimeout(400);
    const related = await page.locator('.cm-scenes a').allTextContents();
    await page.screenshot({ path: path.join(out, 'nav-map-N27-1440.png') });
    record(`map from story: ${mapHash} · N27 related scenes ${related.join(' | ')}`, mapHash.includes('request-json') && related.length > 0 && !related.some(t => /파라미터는 요청의 키/.test(t)));
    await page.locator('.learning-focus-menu summary').click();
    await page.locator('.learning-focus-menu').getByRole('link', { name: '미션 스토리', exact: true }).click();
    await page.waitForSelector('.v07-story h1');
    record(`map → story returns to ${new URL(page.url()).hash} · errors ${errors.length}`, /unit=request-json/.test(page.url()) && /lens=python/.test(page.url()) && errors.length === 0);
    await context.close();
  }
}

await browser.close();
writeFileSync(path.join(out, `qa-s2-log${only ? '-' + only : ''}.txt`), log.join('\n') + `\n\n${failures.length} failure(s)\n`);
console.log(log.join('\n'));
console.log(`\n${failures.length} failure(s)`);
