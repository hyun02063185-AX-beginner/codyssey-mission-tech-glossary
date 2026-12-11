// B4-2 S1-D3 prototype capture + layout checks (Lead QA, run outside the implementer sandbox).
// Usage: node reports/b42-s1-d3/capture.mjs [baseURL]   (dev server must already be running)
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4174';
const out = new URL('./screenshots/', import.meta.url);
mkdirSync(out, { recursive: true });

const viewports = [
  [1920, 1080], [1440, 900], [1280, 720], [1000, 720], [768, 1024], [390, 844], [360, 800],
];
const screens = ['3-3', '4-4', '5-2', '6-2'];
const lightAt = new Set(['1920x1080', '390x844']);

async function toEnd(page, screen) {
  if (screen === '5-2') return;
  if (screen === '4-4') {
    for (const limit of ['128', '200', '256']) {
      await page.getByRole('button', { name: limit, exact: true }).click();
      await page.getByRole('button', { name: /끝으로/ }).click();
    }
    return;
  }
  await page.getByRole('button', { name: /끝으로/ }).click();
}

async function checks(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const issues = [];
    if (document.documentElement.scrollWidth > vw + 1) issues.push(`horizontal overflow ${document.documentElement.scrollWidth}>${vw}`);
    const root = document.querySelector('.b42-proto') ?? document.body;
    for (const el of root.querySelectorAll('h1,h2,h3,p,li,button,summary,label,span,b,code')) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || el.closest('[hidden],dialog:not([open]),details:not([open]) > :not(summary)')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.right > vw + 1 || r.left < -1) issues.push(`offscreen <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 40)}"`);
      if ((s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1) issues.push(`clipped <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 40)}"`);
      if (el.tagName === 'BUTTON' && vw <= 768 && r.height < 40) issues.push(`small touch target ${Math.round(r.height)}px "${el.textContent.trim().slice(0, 20)}"`);
      const fs = parseFloat(s.fontSize);
      if (fs < 12) issues.push(`font ${fs}px "${el.textContent.trim().slice(0, 30)}"`);
    }
    for (const t of root.querySelectorAll('svg text')) {
      const r = t.getBoundingClientRect();
      if (r.width && r.height < 11) issues.push(`svg text ${r.height.toFixed(1)}px "${t.textContent.trim().slice(0, 30)}"`);
      if (r.width && (r.right > vw + 1 || r.left < -1)) issues.push(`svg text offscreen "${t.textContent.trim().slice(0, 30)}"`);
    }
    const visual = document.querySelector('[data-b42-visual]');
    const vr = visual?.getBoundingClientRect();
    return {
      issues: [...new Set(issues)],
      pageHeight: document.documentElement.scrollHeight,
      visualTop: vr ? Math.round(vr.top) : null,
      visualBottom: vr ? Math.round(vr.bottom) : null,
    };
  });
}

const browser = await chromium.launch();
const report = [];
for (const [w, h] of viewports) {
  for (const theme of lightAt.has(`${w}x${h}`) ? ['dark', 'light'] : ['dark']) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await context.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    for (const screen of screens) {
      await page.goto(`${base}/prototypes/b42-s1-d3/index.html?screen=${screen}`);
      await page.waitForSelector('[data-b42-visual]');
      const tag = `${screen}_${w}x${h}_${theme}`;
      const first = await checks(page);
      await page.screenshot({ path: new URL(`${tag}_initial.png`, out).pathname.slice(1) });
      await toEnd(page, screen);
      await page.waitForTimeout(150);
      const end = await checks(page);
      await page.screenshot({ path: new URL(`${tag}_end.png`, out).pathname.slice(1) });
      await page.screenshot({ path: new URL(`${tag}_end_full.png`, out).pathname.slice(1), fullPage: true });
      report.push({ screen, viewport: `${w}x${h}`, theme, initial: first, end, errors: [...errors] });
      errors.length = 0;
    }
    await context.close();
  }
}
// Reduced motion + notes drawer spot checks at 1280x720
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  for (const screen of ['3-3', '4-4', '6-2']) {
    await page.goto(`${base}/prototypes/b42-s1-d3/index.html?screen=${screen}`);
    await page.waitForSelector('[data-b42-visual]');
    if (screen === '4-4') await page.getByRole('button', { name: '128', exact: true }).click();
    const play = page.getByRole('button', { name: /재생/ });
    report.push({ screen, check: 'reduced-motion play disabled', pass: await play.isDisabled() });
    const step = page.getByRole('button', { name: /한 단계/ });
    report.push({ screen, check: 'reduced-motion step enabled', pass: await step.isEnabled() });
  }
  await page.goto(`${base}/prototypes/b42-s1-d3/index.html?screen=3-3`);
  await page.getByRole('button', { name: /발표자 노트/ }).first().click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: new URL('3-3_1280x720_dark_notes-open.png', out).pathname.slice(1) });
  await page.keyboard.press('Escape');
  await context.close();
}
// 3-3 intermediate steps (visual area only)
for (const [w, h] of [[1920, 1080], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await context.newPage();
  await page.goto(`${base}/prototypes/b42-s1-d3/index.html?screen=3-3`);
  await page.waitForSelector('[data-b42-visual]');
  for (let s = 2; s <= 6; s++) {
    await page.getByRole('button', { name: /한 단계/ }).click();
    await page.waitForTimeout(100);
    await (await page.$('[data-b42-visual]')).screenshot({ path: new URL(`3-3_step${s}_${w}x${h}.png`, out).pathname.slice(1) });
  }
  await context.close();
}
await browser.close();
writeFileSync(new URL('./capture-report.json', import.meta.url), JSON.stringify(report, null, 1));
const bad = report.filter(r => (r.initial?.issues?.length || r.end?.issues?.length || r.errors?.length || r.pass === false));
console.log(`captures: ${report.filter(r => r.initial).length}, with issues: ${bad.length}`);
for (const r of bad) console.log(JSON.stringify({ s: r.screen, v: r.viewport, t: r.theme, c: r.check, i: r.initial?.issues, e: r.end?.issues, err: r.errors, pass: r.pass }));
