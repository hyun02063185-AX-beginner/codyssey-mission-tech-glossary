// B4-2 v1.4 final QA supplement: (1) P + learning index together, (2) active-control outline contrast 3:1,
// (3) code role 18px in P, (4) keyboard focus and 200% zoom on representative screens.
// Usage: node reports/b42-story-v14-impl/qa-final.mjs http://127.0.0.1:4173 <outDir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const [base = 'http://127.0.0.1:4173', out = 'qa-final'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const url = (id) => `${base}/#/missions/main-M08/story?screen=${id}`;
const screens = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '3-3', '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '5-3',
  '6-1', '6-2', '6-3', '6-4', '7-1', '7-2', '7-3', 'SQ-1', 'SQ-2', 'SQ-3'];
const representative = ['4-4', '5-2', '6-2', 'SQ-2', '7-1'];
const report = { panels: [], contrast: [], code: [], focus: [], zoom: [] };
const fail = [];

const browser = await chromium.launch();

async function open(page, id, theme = 'dark') {
  await page.goto('about:blank');
  await page.goto(url(id));
  await page.evaluate((t) => {
    try { localStorage.setItem('codyssey-presentation-theme', t); } catch {}
  }, theme);
  await page.reload();
  await page.locator('[data-b42-visual]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const applied = await page.locator('.mission-presentation').getAttribute('data-presentation-theme');
  if (applied !== theme) throw new Error(`theme ${theme} not applied (${applied})`);
}

const top = (page) => page.getByRole('navigation', { name: '장면 이동 (위)' });
const state = (page) => page.evaluate(() => {
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; };
  const p = document.querySelector('#story-explanation');
  const indexNav = [...document.querySelectorAll('nav[aria-label="학습 인덱스"]')].find((n) => n.getBoundingClientRect().width > 0);
  const rail = document.querySelector('nav[aria-label="학습 인덱스 레일"]');
  const slide = document.querySelector('.story-slide');
  const modal = [...document.querySelectorAll('dialog')].filter((d) => d.open && d.matches(':modal')).map((d) => d.id || d.className);
  const o = (a, b) => a && b && a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
  const P = p && p.open ? rect(p) : null, I = rect(indexNav) || rect(rail), S = rect(slide);
  return {
    p: P ? 'open' : 'closed', index: indexNav ? 'panel' : rail && rect(rail) ? 'rail' : 'closed', modal,
    overlapPI: Boolean(o(P, I)), overlapPS: modal.length ? false : Boolean(o(P, S)), overlapIS: modal.length ? false : Boolean(o(I, S)),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    focus: document.activeElement?.textContent?.trim().slice(0, 24) ?? '',
  };
});

// 1. P + learning index together, then close in both orders
for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const order of ['P→index', 'index→P']) {
    await open(page, '4-4');
    const pBtn = top(page).getByRole('button', { name: '설명 (P)' });
    const iBtn = top(page).getByRole('button', { name: '학습 인덱스' });
    const first = order === 'P→index' ? pBtn : iBtn, second = order === 'P→index' ? iBtn : pBtn;
    await first.click(); await page.waitForTimeout(150);
    const afterFirst = await state(page);
    // A modal drawer blocks the page behind it; the second trigger is reached only when the first panel docked.
    let afterBoth = afterFirst;
    if (!afterFirst.modal.length) { await second.click(); await page.waitForTimeout(150); afterBoth = await state(page); }
    await page.screenshot({ path: `${out}/panels-${w}-${order.replace('→', '-')}.png` });
    await page.keyboard.press('Escape'); await page.waitForTimeout(120);
    const afterEsc1 = await state(page);
    await page.keyboard.press('Escape'); await page.waitForTimeout(120);
    const afterEsc2 = await state(page);
    const row = { viewport: `${w}x${h}`, order, afterFirst, afterBoth, afterEsc1, afterEsc2 };
    report.panels.push(row);
    const both = [afterBoth];
    if (both.some((s) => s.overflow > 0 || s.overlapPI || s.overlapPS || s.overlapIS)) fail.push(`panels ${w} ${order}: overlap/overflow`);
    if (afterEsc2.p !== 'closed' || afterEsc2.index !== 'closed') fail.push(`panels ${w} ${order}: not closed after two Escapes`);
  }
  // drawer widths: switching between the two drawers keeps one open at a time and returns focus
  if (w < 1920) {
    await open(page, '4-4');
    await top(page).getByRole('button', { name: '학습 인덱스' }).click();
    await page.getByRole('button', { name: '설명 (P)로 전환' }).click(); await page.waitForTimeout(150);
    const switched = await state(page);
    await page.keyboard.press('Escape'); await page.waitForTimeout(120);
    const closed = await state(page);
    report.panels.push({ viewport: `${w}x${h}`, order: 'index drawer → 설명 (P)로 전환', afterBoth: switched, afterEsc2: closed });
    if (switched.p !== 'open' || switched.index !== 'closed' || closed.p !== 'closed') fail.push(`panels ${w}: switch index→P`);
  }
  // close with the panels' own buttons when both docked
  await open(page, '4-4');
  await top(page).getByRole('button', { name: '설명 (P)' }).click();
  const docked = !(await state(page)).modal.length;
  if (docked) {
    await top(page).getByRole('button', { name: '학습 인덱스' }).click();
    const s = await state(page);
    if (s.index === 'panel' && !s.modal.length) {
      await page.locator('nav[aria-label="학습 인덱스"]').getByRole('button', { name: /닫기/ }).first().click();
    }
    await page.locator('#story-explanation').getByRole('button', { name: '닫기', exact: true }).click();
    const after = await state(page);
    report.panels.push({ viewport: `${w}x${h}`, order: 'close buttons', afterBoth: s, afterEsc2: after });
    if (after.p !== 'closed') fail.push(`panels ${w}: P close button`);
  }
  await page.close();
}

// 2. Active / selected / primary control outline contrast >= 3:1 against the surface behind it (both themes)
const contrastProbe = () => {
  const parse = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
  const bgOf = (el) => { const chain = []; for (let n = el; n; n = n.parentElement) chain.push(parse(getComputedStyle(n).backgroundColor)); let c = { r: 255, g: 255, b: 255, a: 1 }; for (const layer of chain.reverse()) if (layer.a > 0) c = blend(layer, c); return c; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const selector = ['[aria-pressed="true"]', '[aria-current]:is(a, button, li)', '.story-flow > li[aria-current]', 'button.primary, .story-nav-primary, [data-primary]',
    '.story-next-button', '.b42v-seg [aria-pressed="true"]'].join(',');
  const rows = [];
  for (const el of document.querySelectorAll(selector)) {
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    // Disabled controls (7-3 / SQ-3 top "다음 →") are exempt from WCAG 1.4.11 and recorded separately.
    if (el.matches(':disabled, [aria-disabled="true"]')) { rows.push({ el: (el.textContent || '').trim().slice(0, 22), tag: el.tagName.toLowerCase(), disabled: true, outline: null }); continue; }
    const s = getComputedStyle(el);
    const width = parseFloat(s.borderTopWidth);
    const border = blend(parse(s.borderTopColor), bgOf(el.parentElement));
    const outside = bgOf(el.parentElement), inside = bgOf(el);
    const boundary = Math.max(width > 0 ? ratio(border, outside) : 0, ratio(inside, outside));
    rows.push({ el: (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 22), tag: el.tagName.toLowerCase(), border: width, outline: Math.round(boundary * 100) / 100 });
  }
  return rows;
};
for (const theme of ['dark', 'light']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const id of screens) {
    await open(page, id, theme);
    if (id === '4-4') await page.getByRole('button', { name: '200', exact: true }).click();
    if (id === 'SQ-2') await page.getByRole('button', { name: 'Round-Robin', exact: true }).click();
    const rows = await page.evaluate(contrastProbe);
    // the "다음" primary button is checked explicitly
    for (const row of rows) {
      report.contrast.push({ theme, id, ...row });
      if (!row.disabled && row.outline < 3) fail.push(`contrast ${theme} ${id} "${row.el}" ${row.outline}`);
    }
  }
  // the learning index current entry and the keyboard focus ring
  await open(page, '5-2', theme);
  await top(page).getByRole('button', { name: '학습 인덱스' }).click();
  const indexRows = await page.evaluate(contrastProbe);
  for (const row of indexRows) { report.contrast.push({ theme, id: '5-2 index', ...row }); if (row.outline < 3) fail.push(`contrast ${theme} index "${row.el}" ${row.outline}`); }
  await page.close();
}

// 3. Code role in P: every code/pre/kbd/samp in P at 18px (story-code role)
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const id of screens) {
    await open(page, id);
    await top(page).getByRole('button', { name: '설명 (P)' }).click();
    const notes = page.locator('#story-explanation details.b42v-notes');
    if (await notes.count()) await notes.locator('summary').click();
    const rows = await page.evaluate(() => [...document.querySelectorAll('#story-explanation :is(code, pre, kbd, samp)')]
      .filter((el) => !el.parentElement.closest('code, pre'))
      .map((el) => ({ text: el.textContent.trim().slice(0, 30), tag: el.tagName.toLowerCase(), px: parseFloat(getComputedStyle(el).fontSize),
        family: getComputedStyle(el).fontFamily.split(',')[0] })));
    const sizes = [...new Set(rows.map((r) => r.px))];
    report.code.push({ id, count: rows.length, sizes, under18: rows.filter((r) => r.px < 18) });
    if (rows.some((r) => r.px < 18)) fail.push(`code ${id}: ${rows.filter((r) => r.px < 18).length} under 18px`);
  }
  await page.close();
}

// 4a. Keyboard focus on representative screens: every Tab stop visible, indicated, inside the viewport
const focusInfo = () => {
  const el = document.activeElement; if (!el || el === document.body) return null;
  const s = getComputedStyle(el), r = el.getBoundingClientRect();
  const ring = (parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none') || (s.boxShadow && s.boxShadow !== 'none');
  const hit = document.elementFromPoint(Math.min(Math.max(r.x + r.width / 2, 0), innerWidth - 1), Math.min(Math.max(r.y + r.height / 2, 0), innerHeight - 1));
  const parse = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  let bg = { r: 0, g: 0, b: 0, a: 0 }; for (let n = el.parentElement; n && bg.a === 0; n = n.parentElement) bg = parse(getComputedStyle(n).backgroundColor);
  const [x, y] = [lum(parse(s.outlineColor)), lum(bg)].sort((m, n) => n - m);
  const ringContrast = Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
  return { name: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 26), tag: el.tagName.toLowerCase(), ringContrast,
    ring: Boolean(ring), outlineWidth: s.outlineWidth, inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
    covered: hit ? !(el === hit || el.contains(hit) || hit.contains(el)) : true };
};
for (const [w, h] of [[1280, 720], [640, 360]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const id of representative) {
    await open(page, id);
    await page.locator('body').click({ position: { x: 2, y: h - 2 } }).catch(() => {});
    await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
    const stops = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(focusInfo);
      if (!info) break;
      if (stops.length && stops[0].name === info.name && stops[0].tag === info.tag && i > 3) break;
      stops.push(info);
    }
    const bad = stops.filter((s) => !s.ring || !s.inView || s.covered || (s.ring && s.outlineWidth !== '0px' && s.ringContrast < 3));
    report.focus.push({ viewport: `${w}x${h}`, id, stops: stops.length, ringMin: Math.min(...stops.map((s) => s.ringContrast)), bad, order: stops.map((s) => s.name) });
    if (bad.length) fail.push(`focus ${w} ${id}: ${bad.map((b) => b.name + (b.ring ? '' : ' no-ring') + (b.inView ? '' : ' off-view') + (b.covered ? ' covered' : '')).join(' | ')}`);
    // focused control works with the keyboard
    if (id === '4-4' && w === 1280) {
      await page.getByRole('button', { name: '128', exact: true }).focus();
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: '끝으로' }).focus();
      await page.keyboard.press('Enter');
      const ok = await page.locator('[data-b42-visual]').textContent();
      report.focus.push({ viewport: `${w}x${h}`, id: '4-4 keyboard operate', result: ok.includes('17.467') ? 'reached 17.467' : 'NOT reached' });
      if (!ok.includes('17.467')) fail.push('focus 4-4 keyboard operate');
    }
  }
  await page.close();
}

// 4b. 200% zoom: CSS viewport halves (1920×1080 → 960×540, 1280×720 → 640×360) with device scale 2
for (const [w, h, label] of [[960, 540, '1920@200%'], [720, 450, '1440@200%'], [640, 360, '1280@200%']]) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  for (const id of representative) {
    await open(page, id);
    const m = await page.evaluate(() => {
      const root = document.querySelector('.b42v-story');
      const out = [...root.querySelectorAll('*')].filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); })
        .filter((el) => !el.closest('[data-b42-visual] svg') || el.tagName.toLowerCase() === 'svg');
      const clipped = [...root.querySelectorAll('p, li, h1, h2, h3, button, a, td, th, dt, dd, code')].filter((el) => {
        const s = getComputedStyle(el); return el.scrollWidth > el.clientWidth + 1 && s.overflowX !== 'visible' && el.clientWidth > 0; });
      const small = [...root.querySelectorAll('[data-b42-visual] svg text')].filter((t) => {
        const size = parseFloat(getComputedStyle(t).fontSize), scale = t.getScreenCTM()?.a ?? 1; return size * scale < 15; }).length;
      return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, outside: out.length,
        outsideSample: out.slice(0, 3).map((e) => e.tagName + '.' + e.className), clipped: clipped.length, svgTextUnder15: small,
        controls: [...root.querySelectorAll('button, a')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.width < 24 || r.height < 24); }).length };
    });
    // P drawer and index drawer still usable at 200%
    await top(page).getByRole('button', { name: '설명 (P)' }).click();
    const pOk = await page.locator('#story-explanation').isVisible();
    const pFit = await page.locator('#story-explanation').evaluate((el) => el.getBoundingClientRect().right <= innerWidth + 1);
    await page.keyboard.press('Escape');
    await top(page).getByRole('button', { name: '학습 인덱스' }).click();
    const iOk = await page.locator('nav[aria-label="학습 인덱스"]').first().isVisible();
    await page.keyboard.press('Escape');
    await page.screenshot({ path: `${out}/zoom200-${label.split('@')[0]}-${id}.png`, fullPage: true });
    const row = { zoom: label, id, ...m, pDrawer: pOk && pFit, indexDrawer: iOk };
    report.zoom.push(row);
    if (m.overflow > 0 || m.outside || m.clipped || !row.pDrawer || !row.indexDrawer) fail.push(`zoom ${label} ${id}: ${JSON.stringify(row)}`);
  }
  await context.close();
}

await browser.close();
writeFileSync(`${out}/qa-final.json`, JSON.stringify({ report, fail }, null, 1));
console.log(`${fail.length} findings → ${out}/qa-final.json`);
for (const f of fail) console.log(' -', f);
