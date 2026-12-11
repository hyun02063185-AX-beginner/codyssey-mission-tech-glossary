// 사전 필수 학습 「HTTP와 REST의 이해」 웹 화면 독립 검수 캡처 (구현 외 담당 · Claude)
// 실행: npx vite --mode b32-v08 --port 4175 --strictPort 를 띄운 뒤
//       node reports/b32-peer-review-maint-v08/qa-http-rest.mjs
// macOS 설치 Chrome 사용(channel: 'chrome'). 외부 요청 · 페이지 오류 · 가로 넘침을 센다. 실패가 있으면 종료 코드 1.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const base = process.env.QA_BASE ?? 'http://127.0.0.1:4175/';
const out = path.resolve('reports/b32-peer-review-maint-v08/qa-http-rest-captures');
mkdirSync(out, { recursive: true });
const scenes = ['rest-http', 'rest-message', 'rest-methods', 'rest-safe-idem', 'rest-resource', 'rest-crud', 'rest-sim', 'rest-mission'];
const viewports = [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]];
const shotAt = new Set(['1920x1080', '1280x720', '390x844']);
const story = q => `${base}#/missions/main-M06/story?${q}`;
const log = [];
const ok = (cond, msg) => log.push(`${cond ? 'PASS' : 'FAIL'} ${msg}`);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const [w, h] of viewports) {
  const tag = `${w}x${h}`;
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const external = [], errors = [];
  page.on('request', r => { const u = new URL(r.url()); if (!['127.0.0.1', 'localhost'].includes(u.hostname) && !u.protocol.startsWith('data')) external.push(r.url()); });
  page.on('pageerror', e => errors.push(String(e)));
  const targets = [['hub', story('lens=all')], ...scenes.map(id => [id, story('side=' + id)])];
  for (const [name, url] of targets) {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('main details, .b32-prereq details').forEach(d => { d.open = true; }));
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(over <= 0, `${tag} ${name} 가로 넘침 ${over}px (깊이 보기 · 접힘 모두 연 상태)`);
    if (shotAt.has(tag)) {
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('h1', { timeout: 15000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(out, `${name}-${tag}.png`), fullPage: tag !== '1920x1080' });
    }
  }
  ok(!external.length && !errors.length, `${tag} 외부 요청 ${external.length} · 페이지 오류 ${errors.length}${errors.length ? ' ' + errors.slice(0, 2).join(' / ') : ''}`);
  await page.close();
}
// 1920 첫 화면: 리드와 시각화 시작부가 보이는지
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const id of scenes) {
    await page.goto(story('side=' + id), { waitUntil: 'networkidle' });
    const top = await page.evaluate(() => {
      const v = document.querySelector('.prereq-visual, [data-visual], figure');
      return v ? Math.round(v.getBoundingClientRect().top) : -1;
    });
    ok(top >= 0 && top < 1080, `1920 ${id} 시각화 시작 위치 ${top}px (첫 화면 안)`);
  }
  // Light 테마 캡처 두 장
  await page.goto(story('side=rest-message'), { waitUntil: 'networkidle' });
  const light = page.getByRole('radio', { name: /Light|라이트|밝게/ }).first();
  if (await light.count()) { await light.check().catch(() => light.click()); await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, 'rest-message-light-1920x1080.png') }); }
  await page.close();
}
await browser.close();
const fails = log.filter(l => l.startsWith('FAIL')).length;
log.push(`TOTAL ${log.length} · FAIL ${fails}`);
writeFileSync(path.join(path.dirname(out), 'qa-http-rest-log.txt'), log.join('\n') + '\n');
console.log(log.join('\n'));
if (fails) process.exitCode = 1;
