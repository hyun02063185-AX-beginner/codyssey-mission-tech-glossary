// B3-2 concept map Phase C — browser QA of the real integrated site (Claude, independent of the Codex implementation).
// Usage (repo root): start the site dev server `npx vite --port 5191 --strictPort` (development mode = public v0.7),
//   then node reports/b32-concept-map-plan/qa.mjs [only-prefix]
// Writes qa-captures/*.png and qa-captures/qa-log.txt. Uses the installed Chrome via Playwright.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const only = process.argv[2];
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const out = path.join(root, 'reports/b32-concept-map-plan/qa-captures');
mkdirSync(out, { recursive: true });
const port = process.env.QA_PORT ?? '5191';
const site = `http://localhost:${port}/#`;
const mapPath = '/missions/main-M06/story/concepts';
const storyPath = '/missions/main-M06/story';
const data = JSON.parse(readFileSync(path.join(root, 'data/mission-story-maps/main-m06/concept-map.json'), 'utf8'));
const log = [], failures = [];
const record = (line, ok = true) => { log.push(`${ok ? 'PASS' : 'FAIL'} ${line}`); if (!ok) failures.push(line); };
const enc = value => encodeURIComponent(value);
const hashQuery = url => new URL(url).hash.split('?')[1] ?? '';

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
const ready = async page => { await page.waitForSelector('[data-map-node="N13"]', { timeout: 20000 }); await page.waitForTimeout(700); };

// Geometry in screen space: which cards are inside the visible map area (excluding the detail panel).
const geometry = page => page.evaluate(() => {
  const svg = document.querySelector('.mission-concept-map svg.map-canvas');
  const s = svg.getBoundingClientRect();
  const panel = document.querySelector('.map-detail-panel');
  const p = panel?.getBoundingClientRect();
  const mobile = matchMedia('(max-width:700px)').matches;
  const safe = { left: s.left, top: s.top, right: p && !mobile ? Math.min(s.right, p.left) : s.right, bottom: p && mobile ? Math.min(s.bottom, p.top) : s.bottom };
  const inside = r => r.left >= safe.left - 1 && r.right <= safe.right + 1 && r.top >= safe.top - 1 && r.bottom <= safe.bottom + 1;
  const nodes = [...document.querySelectorAll('[data-map-node]')].map(g => {
    const rect = g.querySelector('rect'), box = rect.getBBox(), r = rect.getBoundingClientRect();
    const labels = [...g.querySelectorAll('.map-node-label')].map(t => t.getBBox().width);
    const opacity = parseFloat(getComputedStyle(g).opacity);
    const m = g.transform.baseVal.consolidate()?.matrix;
    return { id: g.dataset.mapNode, x: box.x + (m?.e ?? 0), y: box.y + (m?.f ?? 0), w: box.width, selected: g.classList.contains('is-selected'), related: g.classList.contains('is-highlighted'), inside: inside(r), labelMax: Math.max(0, ...labels), opacity,
      screenFont: parseFloat(getComputedStyle(g.querySelector('.map-node-label')).fontSize) * (r.width / box.width) };
  });
  const label = document.querySelector('.cm-edge-label');
  const lr = label?.getBoundingClientRect();
  return { nodes, scale: s.width / svg.viewBox.baseVal.width, edgeLabel: label ? { text: label.textContent, inside: inside(lr) } : null,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, panelWidth: p?.width ?? 0, panelHeight: p?.height ?? 0, mapWidth: safe.right - safe.left,
    theme: document.documentElement.dataset.accentTheme };
});
const positionsMatchLayout = g => g.nodes.every(n => { const p = data.layout.positions[n.id]; return p && Math.abs(p.x - n.x) < .5 && Math.abs(p.y - n.y) < .5; });

// ---- 1. screens (approved previews 01–07 on the real page) ---------------------------------
const fromGitResult = 'story=' + enc('unit=git-result&lens=git');
const shots = [
  ['01-default-1920', [1920, 1080], ''], ['01-default-1440', [1440, 900], ''], ['01-default-1280', [1280, 720], ''],
  ['01-default-1000', [1000, 720], ''], ['01-default-390', [390, 844], ''], ['01-default-360', [360, 800], ''],
  ['02-git-python-rel-1440', [1440, 900], 'rel=R07'], ['02-git-python-node-1920', [1920, 1080], `node=N13&${fromGitResult}`],
  ['03-python-ai-rel-1440', [1440, 900], 'rel=R29'], ['03-python-ai-node-1920', [1920, 1080], 'node=N21'],
  ['04-contrast-status-exit-1440', [1440, 900], 'node=N25&detail=C04'], ['04-contrast-diff-1280', [1280, 720], 'node=N03&detail=C01'],
  ['04-contrast-git-ai-1440', [1440, 900], 'node=N01&detail=C10'],
  ['05-mobile-node-390', [390, 844], `node=N13&${fromGitResult}`], ['05-mobile-contrast-390', [390, 844], 'node=N25&detail=C04'],
  ['05-mobile-relation-360', [360, 800], 'rel=R29'], ['05-mobile-relation-390', [390, 844], 'rel=R29'], ['05-mobile-readsize-390', [390, 844], '', 'forest', 'read'],
  ['06-extension-1440', [1440, 900], 'node=N26&detail=E03'],
  ['07-theme-indigo-1280', [1280, 720], 'node=N13', 'indigo'], ['07-theme-paper-1280', [1280, 720], 'node=N13', 'paper'], ['07-theme-signal-1280', [1280, 720], 'node=N13', 'signal'],
];
for (const [name, viewport, query, theme = 'forest', action] of shots) {
  if (only && !name.startsWith(only)) continue;
  const { context, page, errors } = await open(mapPath + (query ? '?' + query : ''), viewport, theme);
  await ready(page);
  if (action === 'read') { await page.getByRole('button', { name: '읽기 크기' }).click(); await page.waitForTimeout(500); }
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  const g = await geometry(page);
  const selected = g.nodes.find(n => n.selected), related = g.nodes.filter(n => n.related && !n.selected);
  const labelsFit = g.nodes.every(n => n.labelMax <= n.w - 10);
  const panel = await page.locator('[data-detail-panel="open"]').count();
  const detail = new URLSearchParams(query).get('detail');
  const cardOpen = detail ? await page.locator(`[data-contrast="${detail}"][open], [data-extension="${detail}"][open]`).count() : null;
  const expectPanel = Boolean(query) && action !== 'read';
  const parts = [`${name} ${viewport.join('x')} ${query || '(기본)'}${action ? ' +' + action : ''} theme=${theme}/${g.theme}`, `nodes=${g.nodes.length}`, `layoutMatch=${positionsMatchLayout(g)}`,
    `scale=${g.scale.toFixed(3)}`, `minTitlePx=${Math.min(...g.nodes.map(n => n.screenFont)).toFixed(1)}`, `labelsFitCard=${labelsFit}`, `panel=${panel}`,
    `overflowX=${g.overflowX}`, `consoleErrors=${errors.length}`, `map/panel=${Math.round(g.mapWidth)}/${Math.round(g.panelWidth)}x${Math.round(g.panelHeight)}`];
  if (selected) parts.push(`selectedVisible=${selected.inside}`, `relatedVisible=${related.filter(n => n.inside).length}/${related.length}`, `dimmedOthers=${g.nodes.filter(n => !n.selected && !n.related && n.opacity < 1).length}`);
  if (g.edgeLabel) parts.push(`edgeLabel="${g.edgeLabel.text}" labelVisible=${g.edgeLabel.inside}`);
  if (cardOpen !== null) parts.push(`card ${detail} open=${cardOpen}`);
  const ok = errors.length === 0 && g.overflowX <= 0 && g.nodes.length === 30 && positionsMatchLayout(g) && labelsFit && g.theme === theme
    && panel === (expectPanel ? 1 : 0) && (cardOpen === null || cardOpen === 1) && (!selected || selected.inside);
  record(parts.join(' ') + (errors.length ? ' ' + errors.join(' | ').slice(0, 200) : ''), ok);
  await context.close();
}

// ---- 2. interactions ------------------------------------------------------------------------
async function interactions(viewport, tag) {
  const { context, page, errors } = await open(mapPath, viewport);
  await ready(page);
  const panelClosedAtStart = (await page.locator('[data-detail-panel="open"]').count()) === 0;
  const scale = async () => (await geometry(page)).scale;
  const fitScale = await scale();
  await page.getByRole('button', { name: '지도 확대' }).click(); await page.waitForTimeout(200);
  const zoomed = await scale();
  await page.getByRole('button', { name: '지도 축소' }).click(); await page.getByRole('button', { name: '지도 축소' }).click(); await page.waitForTimeout(200);
  const zoomedOut = await scale();
  await page.getByRole('button', { name: '읽기 크기' }).click(); await page.waitForTimeout(300);
  const reading = await scale();
  await page.getByRole('button', { name: '전체 보기' }).click(); await page.waitForTimeout(300);
  const fitAgain = await scale();
  record(`${tag} start panel closed=${panelClosedAtStart} · zoom: fit=${fitScale.toFixed(3)} +=${zoomed.toFixed(3)} −−=${zoomedOut.toFixed(3)} 읽기=${reading.toFixed(3)} 전체=${fitAgain.toFixed(3)}`,
    panelClosedAtStart && zoomed > fitScale && zoomedOut < zoomed && reading > fitScale && Math.abs(fitAgain - fitScale) < .01);
  // pan by dragging empty canvas
  const vb0 = await page.evaluate(() => document.querySelector('svg.map-canvas').getAttribute('viewBox'));
  const box = await page.locator('svg.map-canvas').boundingBox();
  await page.getByRole('button', { name: '읽기 크기' }).click(); await page.waitForTimeout(200);
  const vbRead = await page.evaluate(() => document.querySelector('svg.map-canvas').getAttribute('viewBox'));
  await page.mouse.move(box.x + 8, box.y + box.height - 8); await page.mouse.down(); await page.mouse.move(box.x + 120, box.y + box.height - 60, { steps: 5 }); await page.mouse.up();
  const vb1 = await page.evaluate(() => document.querySelector('svg.map-canvas').getAttribute('viewBox'));
  record(`${tag} pan: viewBox changed=${vbRead !== vb1}`, vbRead !== vb1 && vb0 !== null);
  // fixed coordinates: selecting does not move any card in map space
  await page.getByRole('button', { name: '전체 보기' }).click(); await page.waitForTimeout(200);
  const before = (await geometry(page)).nodes.map(n => `${n.id}:${n.x},${n.y}`).join('|');
  await page.locator('[data-map-node="N21"]').click(); await page.waitForTimeout(500);
  const after = (await geometry(page)).nodes.map(n => `${n.id}:${n.x},${n.y}`).join('|');
  record(`${tag} fixed layout on select: unchanged=${before === after}`, before === after);
  // keyboard: focus a node, Enter selects, Escape closes the panel, the trigger reopens it
  await page.goto(site + mapPath); await ready(page);
  await page.locator('[data-map-node="N12"]').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  const urlSel = page.url(); const panelOpen = await page.locator('.map-detail-panel').isVisible();
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  const panelClosed = !(await page.locator('.map-detail-panel').count());
  await page.locator('.cm-detail-trigger').click(); await page.waitForTimeout(300);
  const reopened = await page.locator('.map-detail-panel').isVisible();
  record(`${tag} keyboard: Enter→${hashQuery(urlSel)} panel=${panelOpen} Esc closes=${panelClosed} reopen=${reopened}`, urlSel.includes('node=N12') && panelOpen && panelClosed && reopened);
  await page.goto(site + mapPath); await ready(page); await page.locator('.cm-focus-toggle').focus();
  let reached = false; for (let i = 0; i < 25 && !reached; i++) { await page.keyboard.press('Tab'); reached = await page.evaluate(() => Boolean(document.activeElement?.closest('[data-map-node]'))); }
  record(`${tag} Tab reaches a map node=${reached}`, reached);
  record(`${tag} interaction console errors=${errors.length}`, errors.length === 0);
  await context.close();
}
if (!only || only === 'int') { await interactions([1440, 900], '1440'); await interactions([390, 844], '390'); await interactions([360, 800], '360'); }

// ---- 3. mobile relation endpoints (Owner: must be reachable when off-screen) -----------------
if (!only || only === 'ends') {
  for (const [viewport, rel] of [[[360, 800], 'R29'], [[390, 844], 'R29'], [[360, 800], 'R24'], [[390, 844], 'R07']]) {
    const relation = data.relations.find(r => r.id === rel);
    for (const end of ['from', 'to']) {
      const { context, page, errors } = await open(`${mapPath}?rel=${rel}`, viewport);
      await ready(page);
      const target = relation[end], label = data.nodes.find(n => n.id === target).label;
      const g0 = await geometry(page);
      const wasVisible = g0.nodes.find(n => n.id === target).inside;
      const button = page.locator('.cm-endpoints button', { hasText: label });
      const count = await button.count();
      if (count) { await button.first().click(); await page.waitForTimeout(600); }
      const g1 = await geometry(page);
      const now = g1.nodes.find(n => n.id === target);
      if (rel === 'R29' && viewport[0] === 360 && end === 'to') await page.screenshot({ path: path.join(out, '05-mobile-endpoint-360.png') });
      record(`ends ${viewport[0]} ${rel} ${end}=${target}(${label}) visibleBefore=${wasVisible} button=${count} → url=${hashQuery(page.url())} selected=${now.selected} visibleAfter=${now.inside} errors=${errors.length}`,
        count === 1 && page.url().includes(`node=${target}`) && now.selected && now.inside && errors.length === 0);
      await context.close();
    }
  }
}

// ---- 4. story round trip --------------------------------------------------------------------
async function storyMenuConcept(page) {
  await page.locator('.learning-focus-menu summary').first().click();
  return page.locator('.learning-focus-menu a', { hasText: '개념지도' }).first();
}
if (!only || only === 'story') {
  const origins = ['unit=git-result&lens=git', 'side=stage-3&lens=git&ret=git-ask', 'unit=git-result&lens=git&from-lab=05', 'unit=api-request&lens=ai', 'side=rest-1&lens=ai', 'lens=python'];
  for (const origin of origins) {
    const { context, page, errors } = await open(`${storyPath}?${origin}`, [1440, 900]);
    await page.waitForSelector('.learning-focus-menu', { timeout: 20000 }); await page.waitForTimeout(500);
    const landed = hashQuery(page.url());
    const link = await storyMenuConcept(page);
    const href = await link.getAttribute('href').catch(() => null);
    await link.click(); await ready(page);
    const mapUrl = hashQuery(page.url());
    await page.locator('[data-map-node="N26"]').click(); await page.waitForTimeout(500);
    const selectedUrl = hashQuery(page.url());
    await page.locator('.learning-focus-menu summary').first().click();
    const back = page.locator('.learning-focus-menu a', { hasText: '미션 스토리' }).first();
    const backHref = await back.getAttribute('href');
    await back.click(); await page.waitForTimeout(800);
    const returned = hashQuery(page.url());
    record(`story ${origin}: landed=${landed} menu→${href} map=${decodeURIComponent(mapUrl)} select→${decodeURIComponent(selectedUrl)} back→${backHref} returned=${returned} errors=${errors.length}`,
      landed === origin && new URLSearchParams(mapUrl).get('story') === origin && selectedUrl.includes('node=N26') && new URLSearchParams(selectedUrl).get('story') === origin && returned === origin && errors.length === 0);
    if (origin.startsWith('side=stage-3')) await page.screenshot({ path: path.join(out, '08-story-return-1440.png') });
    await context.close();
  }
  // hub with lens=all: no origin, plain concept path; map menu story → hub
  const { context, page, errors } = await open(storyPath, [1440, 900]);
  await page.waitForSelector('.learning-focus-menu'); await page.waitForTimeout(500);
  const link = await storyMenuConcept(page); const href = await link.getAttribute('href');
  await link.click(); await ready(page);
  await page.locator('.learning-focus-menu summary').first().click();
  const backHref = await page.locator('.learning-focus-menu a', { hasText: '미션 스토리' }).first().getAttribute('href');
  record(`story hub(all): menu→${href} map menu story→${backHref} errors=${errors.length}`, href?.endsWith(mapPath) && backHref?.endsWith(storyPath) && errors.length === 0);
  // node panel scene links keep the learner's lens (design §7-2)
  await page.goto(site + `${mapPath}?node=N03&${fromGitResult}`); await ready(page);
  const scenes = await page.$$eval('.cm-scenes a', links => links.map(a => a.getAttribute('href')));
  record(`story panel scenes (N03 from git) ${scenes.join(' ')}`, scenes.length > 0 && scenes.every(h => h.includes('lens=git')));
  await page.goto(site + `${mapPath}?node=N10`); await ready(page);
  const scenesAll = await page.$$eval('.cm-scenes a', links => links.map(a => a.getAttribute('href')));
  record(`story panel scenes (N10, no origin) ${scenesAll.join(' ')}`, scenesAll.some(h => h.includes('unit=capture') && h.includes('lens=python')));
  // a scene link opens the right v0.7 screen
  await page.goto(site + `${mapPath}?node=N26&story=${enc('unit=api-request&lens=ai')}`); await ready(page);
  const sideB = page.locator('.cm-scenes a[href*="side=rest-1"]').first();
  const sideHref = await sideB.getAttribute('href'); await sideB.click(); await page.waitForTimeout(800);
  record(`story panel → Side Quest B ${sideHref} landed=${hashQuery(page.url())}`, hashQuery(page.url()) === 'side=rest-1&lens=ai');
  record(`story hub/panel console errors=${errors.length}`, errors.length === 0);
  await context.close();
}

// ---- 5. glossary round trip -----------------------------------------------------------------
if (!only || only === 'terms') {
  const start = `${mapPath}?node=N03&detail=C01&story=${enc('side=stage-3&lens=git&ret=git-ask')}`;
  const { context, page, errors } = await open(start, [1440, 900]);
  await ready(page);
  const startQuery = hashQuery(page.url());
  const term = page.locator('.map-detail-panel a.cm-term-link[href*="/terms/"]').first();
  const termHref = await term.getAttribute('href');
  await term.click();
  const nav = page.locator('nav[aria-label*="B3-2"]');
  await nav.waitFor({ timeout: 15000 });
  const links = await nav.locator('a').evaluateAll(as => as.map(a => `${a.textContent}⇒${a.getAttribute('href')}`));
  await page.screenshot({ path: path.join(out, '09-term-return-1440.png') });
  await nav.locator('a', { hasText: '개념지도' }).click(); await ready(page);
  const back = hashQuery(page.url());
  const cardOpen = await page.locator('[data-contrast="C01"][open]').count();
  record(`terms: ${termHref} → nav [${links.join(' · ')}] → map ${decodeURIComponent(back)} card C01 open=${cardOpen}`,
    termHref.includes('b32-map=') && back === startQuery && cardOpen === 1 && links.length === 2);
  await page.goBack(); await nav.waitFor(); await nav.locator('a', { hasText: '스토리' }).click(); await page.waitForTimeout(800);
  record(`terms → story: ${hashQuery(page.url())}`, hashQuery(page.url()) === 'side=stage-3&lens=git&ret=git-ask');
  // extension term link carries detail=E03 back
  await page.goto(site + `${mapPath}?node=N26&detail=E03`); await ready(page);
  const ext = page.locator('[data-extension="E03"] a.cm-term-link').first();
  const extHref = await ext.getAttribute('href'); await ext.click(); await nav.waitFor();
  await nav.locator('a', { hasText: '개념지도' }).click(); await ready(page);
  record(`terms extension: ${extHref} → back ${hashQuery(page.url())} E03 open=${await page.locator('[data-extension="E03"][open]').count()}`,
    hashQuery(page.url()).includes('detail=E03') && (await page.locator('[data-extension="E03"][open]').count()) === 1);
  // bad return parameters show no B3-2 return
  const valid = encodeURIComponent('node=N03');
  for (const [label, url] of [['duplicate key', `/terms/git-diff?b32-map=${valid}&b32-map=${valid}`], ['non-canonical', `/terms/git-diff?b32-map=${enc('node=N99&zz=1')}`],
    ['external', `/terms/git-diff?b32-map=${enc('https://evil.example')}`], ['too long', `/terms/git-diff?b32-map=${'a'.repeat(5000)}`], ['valid', `/terms/git-diff?b32-map=${valid}`]]) {
    await page.goto(site + url); await page.waitForSelector('main'); await page.waitForTimeout(500);
    const shown = await page.locator('nav[aria-label*="B3-2"]').count();
    record(`terms return ${label}: shown=${shown}`, label === 'valid' ? shown === 1 : shown === 0);
  }
  // bad story origin is dropped on the map
  for (const bad of ['https://evil.example', '//evil.example', 'unit=diff-hunk&lens=ai', 'lens=git&unit=git-result', 'unit=git-result&unit=git-ask&lens=git']) {
    await page.goto(site + `${mapPath}?node=N13&story=${enc(bad)}`); await ready(page);
    const q = new URLSearchParams(hashQuery(page.url()));
    await page.locator('.learning-focus-menu summary').first().click();
    const menuStory = await page.locator('.learning-focus-menu a', { hasText: '미션 스토리' }).first().getAttribute('href');
    record(`map bad origin ${bad}: story kept=${q.has('story')} menu story→${menuStory}`, !q.has('story') && !menuStory.includes('evil') && menuStory.endsWith(storyPath));
  }
  record(`terms console errors=${errors.length}`, errors.length === 0);
  await context.close();
}

// ---- 6. reload and browser back ---------------------------------------------------------------
if (!only || only === 'history') {
  const { context, page, errors } = await open(mapPath, [1440, 900]);
  await ready(page);
  for (const q of ['node=N13', 'rel=R29', 'node=N25&detail=C04', `node=N13&${fromGitResult}`, 'node=N99', 'node=N13&detail=C04']) {
    await page.goto(site + mapPath + '?' + q); await ready(page); await page.reload(); await ready(page);
    const after = hashQuery(page.url());
    const panel = await page.locator('[data-detail-panel="open"]').count();
    const expected = q === 'node=N99' ? '' : q === 'node=N13&detail=C04' ? 'node=N13' : q;
    record(`reload ${q} → ${decodeURIComponent(after) || '(정리됨)'} panel=${panel}`, decodeURIComponent(after) === decodeURIComponent(expected) && panel === (expected ? 1 : 0));
  }
  await page.goto(site + mapPath); await ready(page);
  await page.locator('[data-map-node="N13"]').click(); await page.waitForTimeout(400);
  await page.locator('[data-map-node="N14"]').click(); await page.waitForTimeout(400);
  const second = hashQuery(page.url());
  await page.goBack(); await page.waitForTimeout(600);
  const backTo = hashQuery(page.url());
  const selectedAfterBack = await page.locator('[data-map-node].is-selected').getAttribute('data-map-node').catch(() => null);
  await page.goForward(); await page.waitForTimeout(600);
  record(`history: N13 → N14 (${second}) · back → ${backTo || '(없음)'} selected=${selectedAfterBack} · forward → ${hashQuery(page.url())}`,
    second.includes("node=N14") && backTo.includes('node=N13') && selectedAfterBack === 'N13' && hashQuery(page.url()).includes("node=N14"));
  record(`history console errors=${errors.length}`, errors.length === 0);
  await context.close();
}

// ---- 7. mission intro + regression (representative) ------------------------------------------
if (!only || only === 'reg') {
  const { context, page, errors } = await open('/missions/main-M06', [1440, 900]);
  await page.waitForSelector('[data-material=concepts]');
  const card = await page.locator('[data-material=concepts]').innerText();
  const href = await page.locator('[data-material=concepts] a').getAttribute('href');
  const order = await page.locator('[data-material]').evaluateAll(items => items.map(i => i.dataset.material));
  await page.screenshot({ path: path.join(out, '10-mission-intro-1440.png') });
  record(`mission intro: materials=${order.join(',')} concepts href=${href} text="${card.replace(/\s+/g, ' ').slice(0, 90)}" errors=${errors.length}`,
    href === '#' + mapPath && order.indexOf('concepts') === order.indexOf('story') + 1 && errors.length === 0);
  await context.close();
  const cases = [
    ['B1-1 map', '/missions/main-M01/story/concepts?node=N01', '[data-map-node]'],
    ['B2-1 map', '/missions/main-M03/story/concepts', 'svg'],
    ['B3-1 map', '/missions/main-M05/story-map/concepts', '[data-map-node]'],
    ['B4-1 map', '/missions/main-M07/story/concepts?node=N14', '[data-map-node]'],
    ['B6-1 map', '/missions/main-M11/story/concepts', 'svg'],
    ['B3-2 hub', storyPath, '.v07-hub'],
    ['B3-2 Main unit', `${storyPath}?unit=git-result&lens=git`, '.v07-story'],
    ['B3-2 Side B', `${storyPath}?side=rest-3&lens=ai`, '.v07-story'],
    ['B3-2 Practice Lab', '/missions/main-M06/lab', 'main'],
    ['B3-2 story term return', `/terms/git-diff?b32-story=${enc('unit=git-result&lens=git')}`, 'main'],
    ['B4-1 term return', `/terms/cron?b41-map=${enc('node=N21')}`, 'nav[aria-label*="B4-1"]'],
    ['missions list', '/missions', 'main'],
  ];
  for (const [label, url, selector] of cases) {
    const { context, page, errors } = await open(url, [1440, 900]);
    let ok = true, note = '';
    try { await page.waitForSelector(selector, { timeout: 15000 }); await page.waitForTimeout(500); }
    catch (e) { ok = false; note = ' ' + String(e).slice(0, 120); }
    const b32Map = await page.locator('nav[aria-label*="B3-2 개념지도"], nav[aria-label*="B3-2 학습으로"]').count();
    record(`regression ${label} ${url} consoleErrors=${errors.length} b32MapReturn=${b32Map}${note}`, ok && errors.length === 0 && (label.includes('B3-2 story term') || b32Map === 0));
    await context.close();
  }
}

await browser.close();
const summary = `${log.length - failures.length}/${log.length} PASS`;
writeFileSync(path.join(out, only ? `qa-log-${only}.txt` : 'qa-log.txt'), log.join('\n') + `\n${summary}\n`);
console.log(log.join('\n')); console.log(summary);
