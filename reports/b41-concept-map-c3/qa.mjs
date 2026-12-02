// B4-1 concept map C3 — browser QA (Claude, independent of the Codex implementation).
// Usage (repo root): start the site dev server `npx vite --port 5190 --strictPort`, then
//   node reports/b41-concept-map-c3/qa.mjs [only-prefix]
// Writes captures/*.png and captures/qa-log.txt. Uses the installed Chrome via Playwright.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const only = process.argv[2];
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const out = path.join(root, 'reports/b41-concept-map-c3/captures');
mkdirSync(out, { recursive: true });
const site = 'http://localhost:5190/#';
const mapPath = '/missions/main-M07/story/concepts';
const log = [], failures = [];
const record = (line, ok = true) => { log.push(`${ok ? 'PASS' : 'FAIL'} ${line}`); if (!ok) failures.push(line); };

const browser = await chromium.launch({ channel: 'chrome' });
async function open(url, [width, height], theme = 'forest') {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(value => localStorage.setItem('codyssey-accent-theme', value), theme);
  const page = await context.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(site + url);
  return { context, page, errors };
}
// Geometry of the map in screen space: which nodes are inside the visible map area (excluding the detail panel).
const geometry = page => page.evaluate(() => {
  const svg = document.querySelector('.mission-concept-map svg.map-canvas');
  const s = svg.getBoundingClientRect();
  const panel = document.querySelector('.map-detail-panel');
  const p = panel?.getBoundingClientRect();
  const mobile = matchMedia('(max-width:700px)').matches;
  const safe = { left: s.left, top: s.top, right: p && !mobile ? Math.min(s.right, p.left) : s.right, bottom: p && mobile ? Math.min(s.bottom, p.top) : s.bottom };
  const inside = r => r.left >= safe.left - 1 && r.right <= safe.right + 1 && r.top >= safe.top - 1 && r.bottom <= safe.bottom + 1;
  const nodes = [...document.querySelectorAll('[data-map-node]')].map(g => {
    const r = g.querySelector('rect').getBoundingClientRect();
    const labels = [...g.querySelectorAll('.map-node-label')].map(t => t.getBBox().width);
    return { id: g.dataset.mapNode, selected: g.classList.contains('is-selected'), related: g.classList.contains('is-highlighted'), inside: inside(r), labelMax: Math.max(...labels), screenFont: parseFloat(getComputedStyle(g.querySelector('.map-node-label')).fontSize) * (r.width / g.querySelector('rect').getBBox().width) };
  });
  const label = document.querySelector('.cm-edge-label');
  const lr = label?.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const legend = document.querySelector('.cm-legend')?.textContent ?? '';
  return { nodes, scale: s.width / vb.width, edgeLabel: label ? { text: label.textContent, fallback: !label.querySelector('textPath'), inside: inside(lr), width: lr.width } : null,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, legend,
    panelWidth: p?.width ?? 0, mapWidth: safe.right - safe.left, edgeOpacity: getComputedStyle(document.querySelector('.map-edge')).opacity };
});

// ---- 1. screens ---------------------------------------------------------------------------
const shots = [
  ['01-default-1920', [1920, 1080], ''], ['01-default-1440', [1440, 900], ''], ['01-default-1280', [1280, 720], ''],
  ['01-default-390', [390, 844], ''], ['01-default-360', [360, 800], ''],
  ['02-theme-indigo-1440', [1440, 900], '', 'indigo'], ['02-theme-paper-1440', [1440, 900], '', 'paper'], ['02-theme-signal-1440', [1440, 900], '', 'signal'],
  ['03-agent-1440', [1440, 900], 'node=N14'], ['03-agent-1280', [1280, 720], 'node=N14'], ['03-agent-1920', [1920, 1080], 'node=N14'],
  ['04-monitor-1440', [1440, 900], 'node=N15'], ['04-monitor-1280', [1280, 720], 'node=N15'],
  ['05-port-1440', [1440, 900], 'node=N02'], ['05-permission-1440', [1440, 900], 'node=N08'],
  ['06-log-1440', [1440, 900], 'node=N20'], ['06-cron-1440', [1440, 900], 'node=N21'], ['06-exit-1440', [1440, 900], 'node=N19'],
  ['07-supplementary-1440', [1440, 900], 'more=1'], ['07-keyfile-1440', [1440, 900], 'more=1&node=N11'],
  ['08-rel-long-1920', [1920, 1080], 'rel=R12'], ['08-rel-short-R09-1440', [1440, 900], 'rel=R09'], ['08-rel-short-R10-1440', [1440, 900], 'rel=R10'],
  ['08-rel-short-R14-1440', [1440, 900], 'rel=R14'], ['08-rel-R08-1440', [1440, 900], 'rel=R08'], ['08-rel-R20-1440', [1440, 900], 'rel=R20'],
  ['09-mobile-agent-390', [390, 844], 'node=N14'], ['09-mobile-relation-390', [390, 844], 'rel=R15'], ['09-mobile-monitor-360', [360, 800], 'node=N15'],
];
for (const [name, viewport, query, theme = 'forest'] of shots) {
  if (only && !name.startsWith(only)) continue;
  const { context, page, errors } = await open(mapPath + (query ? '?' + query : ''), viewport, theme);
  await page.waitForSelector('[data-map-node="N14"]'); await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  const g = await geometry(page);
  const selected = g.nodes.find(n => n.selected), related = g.nodes.filter(n => n.related && !n.selected);
  const labelsFit = g.nodes.every(n => n.labelMax <= 186.5);
  const parts = [`${name} ${viewport.join('x')} ${query || '(기본)'} theme=${theme}`, `nodes=${g.nodes.length}`, `scale=${g.scale.toFixed(3)}`,
    `minTitlePx=${Math.min(...g.nodes.map(n => n.screenFont)).toFixed(1)}`, `edgeOpacity=${g.edgeOpacity}`, `overflowX=${g.overflowX}`, `consoleErrors=${errors.length}`,
    `labelsFitCard=${labelsFit}`, `map/panel=${Math.round(g.mapWidth)}/${Math.round(g.panelWidth)}`];
  if (selected) parts.push(`selectedVisible=${selected.inside}`, `relatedVisible=${related.filter(n => n.inside).length}/${related.length}`);
  if (g.edgeLabel) parts.push(`edgeLabel="${g.edgeLabel.text}" fallback=${g.edgeLabel.fallback} labelVisible=${g.edgeLabel.inside}`);
  const ok = errors.length === 0 && g.overflowX <= 0 && labelsFit && !g.legend.includes('S3-2') && (!selected || selected.inside) && (!g.edgeLabel || g.edgeLabel.inside);
  record(parts.join(' ') + (errors.length ? ' ' + errors.join(' | ').slice(0, 200) : ''), ok);
  await context.close();
}

// ---- 2. interactions ------------------------------------------------------------------------
async function interactions(viewport, tag) {
  const { context, page, errors } = await open(mapPath, viewport);
  await page.waitForSelector('[data-map-node="N14"]'); await page.waitForTimeout(600);
  const scale = async () => (await geometry(page)).scale;
  const fitScale = await scale();
  await page.getByRole('button', { name: '지도 확대' }).click(); await page.waitForTimeout(200);
  const zoomed = await scale();
  await page.getByRole('button', { name: '지도 축소' }).click(); await page.getByRole('button', { name: '지도 축소' }).click(); await page.waitForTimeout(200);
  const out1 = await scale();
  await page.getByRole('button', { name: '읽기 크기' }).click(); await page.waitForTimeout(300);
  const reading = await scale();
  await page.screenshot({ path: path.join(out, `10-reading-${tag}.png`) });
  await page.getByRole('button', { name: '전체 보기' }).click(); await page.waitForTimeout(300);
  const fitAgain = await scale();
  record(`${tag} zoom: fit=${fitScale.toFixed(3)} +=${zoomed.toFixed(3)} −−=${out1.toFixed(3)} 읽기=${reading.toFixed(3)} 전체=${fitAgain.toFixed(3)}`,
    zoomed > fitScale && out1 < zoomed && Math.abs(reading - .875) < .01 && Math.abs(fitAgain - fitScale) < .01);
  // pan by dragging empty canvas
  const vb0 = await page.evaluate(() => document.querySelector('svg.map-canvas').getAttribute('viewBox'));
  const box = await page.locator('svg.map-canvas').boundingBox();
  await page.getByRole('button', { name: '읽기 크기' }).click(); await page.waitForTimeout(200);
  await page.mouse.move(box.x + 8, box.y + box.height - 8); await page.mouse.down(); await page.mouse.move(box.x + 120, box.y + box.height - 60, { steps: 5 }); await page.mouse.up();
  const vb1 = await page.evaluate(() => document.querySelector('svg.map-canvas').getAttribute('viewBox'));
  record(`${tag} pan: viewBox changed=${vb0 !== vb1}`, vb0 !== vb1);
  // keyboard: Tab to a node, Enter selects, Escape closes the detail panel
  await page.locator('[data-map-node="N12"]').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  const urlSel = page.url(); const panelOpen = await page.locator('.map-detail-panel').isVisible();
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  const panelClosed = !(await page.locator('.map-detail-panel').count());
  await page.locator('.cm-detail-trigger').click(); await page.waitForTimeout(300);
  const reopened = await page.locator('.map-detail-panel').isVisible();
  record(`${tag} keyboard: Enter→${urlSel.split('?')[1]} panel=${panelOpen} Esc closes=${panelClosed} reopen=${reopened}`, urlSel.includes('node=N12') && panelOpen && panelClosed && reopened);
  // Tab order reaches map nodes
  await page.goto(site + mapPath); await page.waitForSelector('[data-map-node]'); await page.locator('.cm-focus-toggle').focus();
  let reached = false; for (let i = 0; i < 25 && !reached; i++) { await page.keyboard.press('Tab'); reached = await page.evaluate(() => Boolean(document.activeElement?.closest('[data-map-node]'))); }
  record(`${tag} Tab reaches a map node=${reached}`, reached);
  record(`${tag} interaction console errors=${errors.length}`, errors.length === 0);
  await context.close();
}
if (!only || only === 'int') { await interactions([1440, 900], '1440'); await interactions([390, 844], '390'); await interactions([360, 800], '360'); }

// ---- 3. learning links ----------------------------------------------------------------------
if (!only || only === 'links') {
  const { context, page, errors } = await open(mapPath + '?node=N21&scene=11', [1440, 900]);
  await page.waitForSelector('.map-detail-panel');
  const panelText = await page.locator('.map-detail-panel').innerText();
  // story scene link from the panel
  const storyLink = page.locator('.map-detail-panel a[href*="main-M07/story?scene="]').first();
  const storyHref = await storyLink.getAttribute('href');
  // glossary link and return
  const termLink = page.locator('.map-detail-panel a.cm-term-link[href*="/terms/"]').first();
  const termHref = await termLink.getAttribute('href');
  await termLink.click(); await page.waitForSelector('nav[aria-label*="B4-1"]');
  const back = page.locator('nav[aria-label*="B4-1"] a').first();
  const backText = await back.innerText(), backHref = await back.getAttribute('href');
  const storyBack = await page.locator('nav[aria-label*="B4-1"] a', { hasText: '스토리' }).count();
  await page.screenshot({ path: path.join(out, '11-term-return-1440.png') });
  await back.click(); await page.waitForSelector('.map-detail-panel');
  const returned = page.url();
  record(`links: panel story=${storyHref} term=${termHref} return="${backText}"→${backHref} storyReturn=${storyBack} returnedTo=${returned.split('#')[1]}`,
    /scene=\d+/.test(storyHref ?? '') && termHref?.includes('b41-map=') && returned.includes('node=N21') && returned.includes('scene=11') && storyBack === 1);
  await page.goto(site + storyHref); await page.waitForTimeout(800);
  const storyOk = await page.locator('main, .b41-story, body').first().innerText();
  record(`links: story scene opens (${storyHref}) text=${storyOk.length > 100}`, storyOk.length > 100);
  // map → mission intro, mission page → concept map card
  await page.goto(site + mapPath); await page.waitForSelector('.learning-focus-back');
  await page.locator('.learning-focus-back').click(); await page.waitForTimeout(600);
  const missionUrl = page.url();
  const cardHref = await page.locator(`a[href$="${mapPath}"]`).first().getAttribute('href').catch(() => null);
  await page.screenshot({ path: path.join(out, '12-mission-intro-1440.png'), fullPage: false });
  record(`links: ← 미션 → ${missionUrl.split('#')[1]} · concept card href=${cardHref}`, /\/missions\/main-M07$/i.test(missionUrl) && Boolean(cardHref));
  // story learning menu shows 개념지도
  await page.goto(site + '/missions/main-M07/story?scene=8'); await page.waitForSelector('.learning-focus-menu');
  await page.locator('.learning-focus-menu summary').first().click();
  const menu = await page.locator('.learning-focus-menu').first().innerText();
  const menuHref = await page.locator('.learning-focus-menu a', { hasText: '개념지도' }).first().getAttribute('href').catch(() => null);
  record(`links: story menu has 개념지도=${menu.includes('개념지도')} href=${menuHref}`, menu.includes('개념지도') && menuHref?.includes(mapPath));
  // map menu story link without origin goes to the story intro
  await page.goto(site + mapPath); await page.waitForSelector('.learning-focus-menu');
  const mapMenuStory = await page.locator('.learning-focus-menu a', { hasText: '미션 스토리' }).first().getAttribute('href');
  record(`links: map menu story (no origin)=${mapMenuStory}`, mapMenuStory?.endsWith('/missions/main-M07/story'));
  // direct access + reload preserve state
  for (const q of ['node=N15', 'rel=R16', 'more=1&node=N23', 'node=N99', 'rel=R12&scene=8']) {
    await page.goto(site + mapPath + '?' + q); await page.waitForSelector('[data-map-node]'); await page.reload(); await page.waitForSelector('[data-map-node]'); await page.waitForTimeout(300);
    const after = page.url().split('?')[1] ?? '';
    const panel = await page.locator('.map-detail-panel').count();
    const expectPanel = !q.includes('N99');
    record(`reload ${q} → ${after || '(정리됨)'} panel=${panel}`, expectPanel ? panel === 1 && after.includes(q.split('&').find(p => !p.startsWith('more')) ?? '') : panel === 0);
  }
  record(`links console errors=${errors.length}`, errors.length === 0);
  await context.close();
}

// ---- 4. regression (representative) ---------------------------------------------------------
if (!only || only === 'reg') {
  const cases = [
    ['B1-1 map', '/missions/main-M01/story/concepts?node=N01', '[data-map-node]', page => page.locator('.cm-legend').textContent().then(t => t.includes('S3-2'))],
    ['B2-1 map', '/missions/main-M03/story/concepts', 'svg', null],
    ['B3-1 map', '/missions/main-M05/story-map/concepts', '[data-map-node]', null],
    ['B6-1 map', '/missions/main-M11/story/concepts', 'svg', null],
    ['B4-1 story', '/missions/main-M07/story', '.b41-orientation', null],
    ['B4-1 story scene 9', '/missions/main-M07/story?scene=9', 'main', null],
    ['missions list', '/missions', 'main', null],
  ];
  for (const [label, url, selector, extra] of cases) {
    const { context, page, errors } = await open(url, [1440, 900]);
    let ok = true, note = '';
    try { await page.waitForSelector(selector, { timeout: 15000 }); await page.waitForTimeout(500); if (extra) { const v = await extra(page); note = ` extra=${v}`; ok = v; } }
    catch (e) { ok = false; note = ' ' + String(e).slice(0, 120); }
    record(`regression ${label} ${url} consoleErrors=${errors.length}${note}`, ok && errors.length === 0);
    await context.close();
  }
}

await browser.close();
const summary = `${log.length - failures.length}/${log.length} PASS`;
writeFileSync(path.join(out, only ? `qa-log-${only}.txt` : 'qa-log.txt'), log.join('\n') + `\n${summary}\n`);
console.log(log.join('\n')); console.log(summary);
