// Side Quest B r1 대표 시안 캡처 · 가로 넘침 검사. 파일을 직접 열며 네트워크 요청을 기록한다(외부 요청이 0이어야 함).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const dir = path.resolve('content/mission-stories/main-m06/mockup-v0.8-rest');
const out = path.join(dir, 'captures');
const views = [[1920, 1080], [1280, 720], [390, 844], [360, 800]];
const pages = [
  ['r1-client-server', ''], ['r2-resource-address', ''], ['r3-crud-map', ''],
  ['r4-rest-sim', ''], ['r4-rest-sim', 'run=3', 'post201'], ['r4-rest-sim', 'run=4', 'post400'],
  ['r4-rest-sim', 'run=8', 'delete204'], ['r4-rest-sim', 'run=9', 'delete405'], ['r4-rest-sim', 'run=10', 'path404'],
  ['r4-rest-sim', 'run=7', 'patch200'], ['r4-rest-sim', 'run=6', 'put400'],
  ['r4-rest-sim', 'run=7,7', 'patch-same'], ['r4-rest-sim', 'run=8,8', 'delete-twice'], ['r4-rest-sim', 'run=12', 'post-done'], ['r4-rest-sim', 'run=13', 'bigid405'],
  ['r5-post-compare', ''], ['index', ''],
];
const browser = await chromium.launch();
const log = [];
for (const [w, h] of views) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const external = [];
  page.on('request', r => { if (!r.url().startsWith('file:')) external.push(r.url()); });
  for (const [name, hash, label] of pages) {
    const caseOnly = label && w !== 1920 && w !== 390;
    if (caseOnly) continue;
    const url = pathToFileURL(path.join(dir, name + '.html')).href + (hash ? '#' + hash : '');
    await page.goto('about:blank'); await page.goto(url); await page.waitForTimeout(150);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      wide: [...document.querySelectorAll('main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > document.documentElement.clientWidth + 1; }).slice(0, 3).map(e => e.tagName + '.' + e.className),
      summary: document.getElementById('summary')?.textContent || '' }));
    const file = `${name}${label ? '-' + label : ''}-${w}x${h}.png`;
    if (w !== 360) await page.screenshot({ path: path.join(out, file), fullPage: w <= 390 || Boolean(label) });
    log.push(`${m.sw > m.cw ? 'FAIL' : 'PASS'} ${w}x${h} ${name}${label ? ' ' + label : ''} overflow=${m.sw - m.cw}${m.wide.length ? ' ' + m.wide.join(',') : ''}${m.summary ? ' | ' + m.summary : ''}`);
  }
  if (w === 1920) {
    await page.goto(pathToFileURL(path.join(dir, 'r1-client-server.html')).href + '#theme=light'); await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(out, 'r1-client-server-light-1920x1080.png') });
    await page.goto(pathToFileURL(path.join(dir, 'r4-rest-sim.html')).href + '#run=3&theme=light'); await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(out, 'r4-rest-sim-light-1920x1080.png') });
  }
  log.push(`external requests ${w}x${h}: ${external.length}`);
  await ctx.close();
}
await browser.close();
console.log(log.join('\n'));
