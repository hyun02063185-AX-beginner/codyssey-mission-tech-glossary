// B4-2 v1.4 구현 QA 측정 — 24화면 × PC 3해상도 × 테마 × 상태.
// 사용: node reports/b42-story-v14-impl/qa-measure.mjs <baseURL> <outDir> [--shots] [--screens=4-4,5-2] [--themes=dark,light]
// 측정: 프레임 · 내용 폭, 15px 미만 글자(SVG는 fontSize × getScreenCTM 배율), 역할 미달(HTML 역할 클래스 · SVG 역할 클래스),
//      가로 넘침, 그림 안 내부 넘침(잘림), SVG 글자 겹침, 글자 대비(4.5:1, 큰 글자 3:1), 44×44 미만 누름 영역, 첫 화면 시각화 시작 y.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const [base = 'http://127.0.0.1:4173', out = 'reports/b42-story-v14-impl/qa'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const flag = name => process.argv.find(a => a.startsWith('--' + name));
const shots = Boolean(flag('shots'));
const pick = (name, all) => flag(name) ? flag(name).split('=')[1].split(',') : all;
const allScreens = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '3-3', '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '5-3',
  '6-1', '6-2', '6-3', '6-4', '7-1', '7-2', '7-3', 'SQ-1', 'SQ-2', 'SQ-3'];
const screens = pick('screens', allScreens);
const themes = pick('themes', ['dark', 'light']);
const viewports = pick('viewports', ['1920x1080', '1440x900', '1280x720']).map(v => v.split('x').map(Number));
mkdirSync(out, { recursive: true });

// 화면별 추가 상태(처음 상태는 항상 측정). 각 항목 = [이름, 조작 함수]
const end = page => page.getByRole('button', { name: '끝으로' }).first().click();
const states = {
  '3-3': [['last', end]],
  '4-4': [['three-ends', async page => { for (const l of ['128', '200', '256']) { await page.getByRole('button', { name: l, exact: true }).click(); await end(page); } }]],
  '5-1': [['A-end', end], ['B-end', async page => { await page.getByRole('button', { name: /^B · / }).click(); await end(page); }]],
  '6-1': [['end', end]],
  '6-2': [['mid', async page => { for (let i = 0; i < 2; i++) await page.getByRole('button', { name: '한 단계' }).click(); }], ['cycle', end]],
  'SQ-2': [['FCFS-end', end], ['RR-end', async page => { await end(page); await page.getByRole('button', { name: 'Round-Robin', exact: true }).click(); }],
    ['Priority-end', async page => { await end(page); await page.getByRole('button', { name: 'Priority', exact: true }).click(); }]],
};

const measure = () => {
  const slide = document.querySelector('.story-slide');
  const visual = document.querySelector('[data-b42-visual]');
  const roots = [slide, ...document.querySelectorAll('dialog[open]')].filter(Boolean);
  const parse = c => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
  const lum = ({ r, g, b }) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; })
    .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const bgOf = el => {
    for (let n = el; n; n = n.parentElement) {
      if (n instanceof SVGElement && !(n instanceof SVGSVGElement)) continue;
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c.a > .5) return c;
    }
    return parse(getComputedStyle(document.body).backgroundColor);
  };
  const svgRole = { 'b42-result': 26, 'b42-svg-title': 21, 'b42-key': 21, 'b42-cycle-label': 21, 'b42-node-label': 17,
    'b42-end-label': 16, 'b42-svg-note': 16 };
  const htmlRole = { 'story-role-result': 26, 'b42v-result': 26, 'story-role-key': 21, 'story-role-sub': 17 };
  const small = [], role = [], contrast = [], seen = new Set();
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const el = t.parentElement;
      if (!t.textContent.trim() || !el || seen.has(el)) continue;
      seen.add(el);
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden],details:not([open]) > :not(summary),title')) continue;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const svg = el.closest('svg');
      const scale = svg ? (el.getScreenCTM?.()?.a ?? svg.getScreenCTM()?.a ?? 1) : 1;
      const size = parseFloat(cs.fontSize) * scale;
      const text = t.textContent.trim().slice(0, 40);
      if (size < 14.95) small.push(`${size.toFixed(1)} ${text}`);
      const roles = svg ? svgRole : htmlRole;
      // 가장 안쪽 역할 클래스가 정한다(예: 제목 안의 보조 tspan은 증거 역할)
      const own = [...el.classList].filter(cls => roles[cls]);
      for (const cls of own.length ? own : el.closest('text') ? [...el.closest('text').classList] : []) {
        if (roles[cls] && size < roles[cls] - .05) role.push(`${cls} ${size.toFixed(1)}<${roles[cls]} ${text}`);
      }
      const fg = parse(svg ? cs.fill : cs.color);
      if (fg.a < .1) continue;
      const need = size >= 23.95 || (size >= 18.6 && Number(cs.fontWeight) >= 700) ? 3 : 4.5;
      const r = ratio(fg, bgOf(el));
      if (r < need) contrast.push(`${r.toFixed(2)}<${need} ${text}`);
    }
  }
  // SVG 글자 겹침 (같은 svg 안 <text> 쌍)
  const overlap = [];
  for (const svg of document.querySelectorAll('[data-b42-visual] svg')) {
    const boxes = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && getComputedStyle(t).display !== 'none')
      .map(t => ({ t: t.textContent.trim().slice(0, 24), r: t.getBoundingClientRect() })).filter(b => b.r.width);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].r, b = boxes[j].r;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 3) overlap.push(`${boxes[i].t} × ${boxes[j].t}`);
    }
  }
  // 내용 폭 밖 · 잘림
  const sr = slide.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(slide).paddingLeft);
  const outside = [], clipped = [];
  for (const el of visual?.querySelectorAll('*') ?? []) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    if (r.right > sr.right - pad + 1.5 || r.left < sr.left + pad - 1.5) outside.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${Math.round(r.left)}–${Math.round(r.right)}`);
    if (!(el instanceof SVGElement) && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible')
      clipped.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
  }
  // 44×44 미만 누름 영역 (보이는 것만, 글 안 링크 제외 — 출처 줄의 P 버튼은 ::after로 확장)
  const targets = [];
  for (const el of slide.querySelectorAll('button, a[href], summary')) {
    const r = el.getBoundingClientRect();
    if (!r.width || el.closest('.story-source')) continue;
    if (r.width < 43.5 || r.height < 43.5) targets.push(`${el.textContent.trim().slice(0, 20)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  const vr = visual?.getBoundingClientRect();
  return {
    frame: Math.round(sr.width), content: Math.round(sr.width - 2 * pad),
    docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    small, role, contrast, overlap, outside: outside.slice(0, 8), clipped: clipped.slice(0, 8), targets: targets.slice(0, 8),
    visualTop: Math.round(vr?.top ?? -1), docHeight: document.documentElement.scrollHeight,
  };
};

const browser = await chromium.launch();
const rows = [['screen', 'viewport', 'theme', 'state', 'panel', 'frame', 'content', 'docOverflow', 'small<15', 'roleShort', 'contrast', 'svgOverlap', 'outside', 'clipped', 'target<44', 'visualTop', 'docHeight']];
const issues = [];
for (const theme of themes) for (const [width, height] of viewports) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(t => { try { localStorage.setItem('codyssey-presentation-theme', t); } catch { /* about:blank */ } }, theme);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  for (const id of screens) {
    const run = async (state, act, panel) => {
      await page.goto('about:blank');
      await page.goto(`${base}/#/missions/main-M08/story?screen=${id}`);
      await page.locator('[data-b42-visual]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (act) await act(page);
      if (panel === 'P') await page.getByRole('button', { name: '설명 (P)', exact: true }).first().click();
      if (panel === 'index') await page.locator('.story-index-trigger').click();
      await page.waitForTimeout(120);
      const m = await page.evaluate(measure);
      rows.push([id, `${width}x${height}`, theme, state, panel, m.frame, m.content, m.docOverflow, m.small.length, m.role.length, m.contrast.length,
        m.overlap.length, m.outside.length, m.clipped.length, m.targets.length, m.visualTop, m.docHeight]);
      const detail = ['small', 'role', 'contrast', 'overlap', 'outside', 'clipped', 'targets'].filter(k => m[k].length)
        .map(k => `  ${k}: ${m[k].slice(0, 6).join(' | ')}`);
      if (m.docOverflow > 0 || detail.length) issues.push(`${id} ${width}x${height} ${theme} ${state} ${panel}\n${detail.join('\n')}${m.docOverflow > 0 ? '\n  docOverflow ' + m.docOverflow : ''}`);
      if (shots && (panel === '-' || width === 1920)) {
        await page.screenshot({ path: `${out}/${id}-${width}-${theme}-${state}${panel === '-' ? '' : '-' + panel}.png`, fullPage: panel === '-' });
      }
    };
    await run('initial', null, '-');
    for (const [name, act] of states[id] ?? []) await run(name, act, '-');
    if (theme === 'dark' || width === 1280) {
      await run('initial', null, 'P');
      await run('initial', null, 'index');
    }
  }
  if (errors.length) issues.push(`page errors ${width} ${theme}: ${errors.join(' | ')}`);
  await context.close();
}
await browser.close();
writeFileSync(`${out}/metrics.tsv`, rows.map(r => r.join('\t')).join('\n') + '\n');
writeFileSync(`${out}/issues.txt`, issues.join('\n') + '\n');
console.log(`${rows.length - 1} states measured · ${issues.length} with findings → ${out}/issues.txt`);
