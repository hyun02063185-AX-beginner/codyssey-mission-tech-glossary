import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { b42Evidence } from '../src/b42Story/evidenceData';
import { legacyAliases } from '../src/b42Story/navigation';

const manuscript = readFileSync(new URL('../content/mission-stories/main-m08/story-r3-content-v0.1.md', import.meta.url), 'utf8');
const sections = [...manuscript.matchAll(/^## (\d+)\. (.+)\r?\n([\s\S]*?)(?=^## \d+\.|(?![\s\S]))/gm)];

const production = process.env.B32_PUBLIC_RELEASE === '1';
const root = production ? '/codyssey-mission-tech-glossary/' : '/';
const address = (route: string) => root + '#' + route;
const story = '/missions/main-M08/story';
const main = Array.from({ length: 12 }, (_, i) => String(i + 1));
const side = ['SQ-1', 'SQ-2', 'SQ-3'];
const open = (page: Page, id?: string) => page.goto(address(story) + (id ? '?screen=' + id : ''));
const screenId = (page: Page) => page.locator('[data-b42-screen]').getAttribute('data-b42-screen');
const bottom = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (아래)' });
const top = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (위)' });
const explanation = (page: Page) => page.locator('#story-explanation');
const position = (page: Page) => top(page).locator('[data-b42-position]');

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}

test('intro lists every main and side quest screen and starts at 1', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
  await expect(page.getByText('PC 화면에서 학습하는 것을 권장합니다')).toBeVisible();
  const contents = page.getByRole('navigation', { name: '스토리 목차' });
  for (const id of [...main, ...side]) await expect(contents.getByRole('link', { name: new RegExp('^' + id + ' · ') })).toHaveCount(1);
  await page.getByRole('link', { name: /강의 시작하기/ }).first().click();
  await expect.poll(() => screenId(page)).toBe('1');
  expect(errors).toEqual([]);
});

test('bottom navigation walks 1 … 12 in manuscript order, then returns to the intro', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, '1');
  await expect(top(page).getByRole('button', { name: '← 이전' })).toBeDisabled();
  for (const [index, id] of main.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(page.locator('[data-b42-visual]')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).not.toBeEmpty();
    await expect(position(page)).toHaveText(`화면 ${index + 1} / 12`);
    await expect(bottom(page)).toContainText(`화면 ${index + 1} / 12`);
    if (index < main.length - 1) await bottom(page).getByRole('button', { name: /^다음: / }).click();
  }
  await expect(top(page).getByRole('button', { name: '다음 →' })).toBeDisabled();
  await bottom(page).getByRole('link', { name: '강의 소개로 →' }).click();
  await expect(page.locator('[data-b42-screen]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
  expect(errors).toEqual([]);
});

test('side quest is entered from 12, returns to 12, and SQ-1 goes back to 12', async ({ page }) => {
  await open(page, '12');
  await page.getByRole('link', { name: 'Side Quest 시작 →' }).click();
  for (const [index, id] of side.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(position(page)).toHaveText(`Side Quest ${index + 1} / 3`);
    await expect(page.locator('.story-flow > li[aria-current="step"]')).toHaveText('Side Quest');
    if (index < side.length - 1) await bottom(page).getByRole('button', { name: /^다음: / }).click();
  }
  await bottom(page).getByRole('link', { name: '본편 마무리로 돌아가기 →' }).click();
  await expect.poll(() => screenId(page)).toBe('12');
  await open(page, 'SQ-2');
  await top(page).getByRole('link', { name: '본편으로 돌아가기' }).click();
  await expect.poll(() => screenId(page)).toBe('12');
  await open(page, 'SQ-1');
  await bottom(page).getByRole('button', { name: /^← 이전: / }).click();
  await expect.poll(() => screenId(page)).toBe('12');
});

test('direct URLs open each screen with reload, back and forward; unknown screens fall back to the intro', async ({ page }) => {
  for (const id of [...main, ...side]) {
    await open(page, id);
    await expect.poll(() => screenId(page)).toBe(id);
  }
  await page.reload();
  await expect.poll(() => screenId(page)).toBe('SQ-3');
  await page.goBack();
  await expect.poll(() => screenId(page)).toBe('SQ-2');
  await page.goForward();
  await expect.poll(() => screenId(page)).toBe('SQ-3');
  await open(page, '9-9');
  await expect(page.locator('[data-b42-screen]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
});

test('keyboard arrows move between screens and focus the question, also after a click outside the slide', async ({ page }) => {
  await open(page, '3');
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('4');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => screenId(page)).toBe('3');
  // outside the slide (page header area): one move, not two
  await page.locator('.learning-focus-nav').click({ position: { x: 400, y: 10 } });
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('4');
  // arrows on a control do not move the screen
  await open(page, 'SQ-2');
  await page.getByRole('button', { name: 'FCFS', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('SQ-2');
  // 12 has no next screen; SQ-3 does not wrap
  await open(page, '12');
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('12');
});

test('learning index and P open as drawers, close with Escape and restore focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '8');
  const trigger = top(page).getByRole('button', { name: '학습 인덱스' });
  await trigger.click();
  const index = page.getByRole('navigation', { name: '학습 인덱스', exact: true });
  await expect(index).toBeVisible();
  await expect(index.getByRole('link', { name: /^8 · / })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(index).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await index.getByRole('button', { name: /교착상태/ }).click();
  await index.getByRole('link', { name: /^10 · / }).click();
  await expect.poll(() => screenId(page)).toBe('10');

  const p = top(page).getByRole('button', { name: '설명 (P)' });
  await p.click();
  await expect(explanation(page)).toBeVisible();
  for (const heading of ['상세 설명', '출처와 근거 전문']) {
    await expect(explanation(page).getByRole('heading', { name: heading })).toBeVisible();
  }
  const notes = explanation(page).locator('details.b42v-notes');
  await expect(notes).not.toHaveAttribute('open');
  await notes.locator('summary').click();
  await expect(notes.locator('blockquote')).not.toBeEmpty();
  await page.keyboard.press('Escape');
  await expect(explanation(page)).toBeHidden();
  await expect(p).toBeFocused();
});

test('every old address resolves without rewriting the query or adding history', async ({ page }) => {
  test.setTimeout(120_000);
  for (const [alias, id] of Object.entries(legacyAliases)) {
    await page.goto(address(story) + '?screen=' + alias + '&keep=1');
    await expect.poll(() => screenId(page)).toBe(id);
    const url = page.url();
    expect(url).toContain('?screen=' + alias + '&keep=1');
    const historyLength = await page.evaluate(() => history.length);
    await page.reload();
    await expect.poll(() => screenId(page)).toBe(id);
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
    if (id !== '12') {
      await bottom(page).getByRole('button', { name: /^다음: / }).click();
      await expect.poll(() => screenId(page)).toBe(String(Number(id) + 1));
      await expect(page).toHaveURL(new RegExp('screen=' + (Number(id) + 1) + '$'));
      await page.goBack();
      await expect.poll(() => screenId(page)).toBe(id);
      expect(page.url()).toBe(url);
    }
  }
});

test('main screen and P prose exactly match the R3 manuscript', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const id of main) {
    const [, , title, body] = sections.find(match => match[1] === id)!;
    const field = (label: string) => body.match(new RegExp('^- ' + label + ': (.+)$', 'm'))![1].trimEnd();
    await open(page, id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title.trimEnd());
    if (field('핵심 문장') === '없음') await expect(page.locator('.story-lead')).toHaveCount(0);
    else await expect(page.locator('.story-lead')).toHaveText(field('핵심 문장'));
    if (Number(id)>=5 && Number(id)<=11) await expect(page.locator('.story-caution')).toHaveCount(0);
    else await expect(page.locator('.story-caution')).toHaveText('주의 ' + field('주의'));
    await expect(page.locator('.story-next')).toContainText(field('다음 단계'));
    await expect(page.locator('.r2-explain')).toHaveText('설명해 보기 ' + field('설명해 보기'));
    if (Number(id)<5 || Number(id)>11) await expect(page.locator('[data-b42-visual] button')).toHaveCount(0);
    await page.locator('.story-source').getByRole('button', { name: '설명 (P)' }).click();
    await expect(explanation(page)).toBeVisible();
    await expect(explanation(page).getByText(field('이어받기'), { exact: false })).toBeVisible();
    await expect(explanation(page).getByText(field('(?:실측(?:\\(P\\))?|시험 입력\\(합성\\))'), { exact: false })).toBeVisible();
    for (const label of ['관측', '해석', '미확인', '조치']) {
      const value = body.match(new RegExp('^- \\*\\*' + label + '\\*\\* (.+)$', 'm'))![1].trimEnd();
      await expect(explanation(page).locator('.r2-detail-row').filter({ has: page.getByText(label, { exact: true }) })).toHaveText(label + ' ' + value);
    }
    const commands = [...body.matchAll(/^  - `(.+)`\r?$/gm)].map(match => match[1]);
    await expect(explanation(page).locator('.r2-command')).toHaveText(commands);
    const links = [...field('근거').matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)].map(match => match[2]);
    expect(await explanation(page).locator('.b42v-evidence a').evaluateAll(elements => elements.map(link => link.getAttribute('href')))).toEqual(links);
    await explanation(page).locator('summary').click();
    await expect(explanation(page).locator('blockquote')).toHaveText(field('발표자 노트'));
    await explanation(page).getByRole('button', { name: '닫기', exact: true }).click();
  }
});

test('peer review links match each page STEP mapping', async ({ page }) => {
  const steps = [[0],[0,1,2],[0,1,2],[1,2],[3],[3],[4],[4],[5],[5],[5],[6],[7],[7],[7]];
  for (const [index,id] of [...main,...side].entries()) {
    await open(page,id);
    const links = page.locator('.b42v-peer a');
    await expect(links).toHaveText(steps[index].map(step => '동료평가 시연 STEP ' + step));
    expect(await links.evaluateAll(elements => elements.map(link => link.getAttribute('href')))).toEqual(
      steps[index].map(step => 'https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/main/docs/peer-review.md#step-' + step));
  }
});

test('glossary links resolve to term pages', async ({ page }) => {
  await open(page, '5');
  const link = page.locator('.b42v-terms a').first();
  await expect(link).toBeVisible();
  const slug = (await link.getAttribute('href'))!.split('/terms/')[1];
  await link.click();
  await expect(page).toHaveURL(new RegExp('/terms/' + slug + '$'));
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('mission page offers the B4-2 story', async ({ page }) => {
  await page.goto(address('/missions/main-M08'));
  await page.getByRole('link', { name: /미션 스토리 시작/ }).click();
  await expect(page).toHaveURL(/main-M08\/story/);
});

test('reduced motion disables autoplay but keeps step, end and reset', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await open(page, 'SQ-2');
  await expect(page.getByRole('button', { name: /재생/ }).first()).toBeDisabled();
  await expect(page.getByRole('button', { name: '한 단계' }).first()).toBeEnabled();
  await page.getByRole('button', { name: '끝으로' }).first().click();
  await expect(page.getByRole('button', { name: '초기화' }).first()).toBeEnabled();
  await context.close();
});

test('SQ-2 retains scheduling playback and results', async ({ page }) => {
  await open(page, 'SQ-2');
  await page.getByRole('button', { name: 'Round-Robin', exact: true }).click();
  await page.getByRole('button', { name: '끝으로' }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('13 · 14 · 15');
  await page.getByRole('button', { name: 'FCFS', exact: true }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('15 / 15칸');
});

test('measured graph points match evidence including missing CPU samples and duplicate log times', async ({ page }) => {
  const titles = async (chart: string, series: string, expected: string[]) => {
    const points = page.locator(`[data-chart="${chart}"] [data-series="${series}"] [data-sample] title`);
    await expect(points).toHaveCount(expected.length);
    expect(await points.allTextContents()).toEqual(expected);
    await expect(page.locator(`[data-chart="${chart}"] [data-series="${series}"] path`)).toHaveCount(0);
  };
  const rss = b42Evidence.worker256.samples.map(([t,v]) => `Worker RSS: ${t}초, ${(v / 1024).toFixed(1)} MiB`);
  const load = (name: string, samples: readonly (readonly [number,number])[]) => samples.map(([t,v]) => `${name}: ${t}초, ${v}`);
  const cpu = b42Evidence.cpu.workerCpu.flatMap(([t,v]) => v === null ? [] : [`Worker CPU (%): ${t}초, ${v}`]);
  const log = b42Evidence.deadlock.logTimes.map(t => `앱 로그 ${t}초`);
  const pid = b42Evidence.deadlock.rss.map(([t]) => `Worker 관측 ${t}초`);
  const points = async (series: string, samples: readonly (readonly [number,number])[]) => {
    // evaluateAll은 화면이 그려지기를 기다리지 않으므로 값이 같아질 때까지 다시 읽는다.
    await expect.poll(()=>page.locator(`[data-step-figure] [data-series="${series}"]`).evaluateAll(nodes=>nodes.map(node=>[Number(node.getAttribute('data-t')),Number(node.getAttribute('data-v'))]))).toEqual(samples);
  };
  await open(page,'5&step=2');
  await points('heap256',b42Evidence.heap256);
  await points('rss256',b42Evidence.sim1[2].samples);
  await open(page,'6&step=2');
  for(const run of b42Evidence.sim1) await points('rss'+run.limit,run.samples);
  await open(page,'7&step=2');
  await points('load100',b42Evidence.cpu.load);
  await points('cpu100',b42Evidence.cpu.workerCpu.flatMap(([t,v])=>v===null?[]:[[t,v] as const]));
  await open(page,'8&step=2');
  await points('load100',b42Evidence.cpu.load);
  await points('load30',b42Evidence.healthy30.load);
  await open(page,'11');
  const graphPoints=page.locator('[data-step-panel] svg circle title');
  await expect(graphPoints).toHaveCount(b42Evidence.deadlock.logTimes.length+b42Evidence.deadlock.rss.length);
  expect(await graphPoints.allTextContents()).toEqual([
    ...b42Evidence.deadlock.logTimes.map(t=>t.toFixed(3)+'초'),
    ...b42Evidence.deadlock.rss.map(([t])=>t+'초 · Worker 관측'),
  ]);
  await open(page,'11&step=5');
  await expect(graphPoints).toHaveCount(b42Evidence.deadlock.logTimes.length+b42Evidence.healthy30.load.filter(([t])=>t<=90).length);
  expect(await graphPoints.allTextContents()).toEqual([
    ...b42Evidence.deadlock.logTimes.map(t=>t.toFixed(3)+'초'),
    ...b42Evidence.healthy30.load.filter(([t])=>t<=90).map(([t,v])=>t+'초 · Current Load '+v+'%'),
  ]);
  await open(page,'12');
  await titles('summary-memory','Worker RSS',rss);
  await titles('summary-cpu','Current Load (%)',load('Current Load (%)',b42Evidence.cpu.load));
  await titles('summary-cpu','Worker CPU (%)',cpu);
  await titles('summary-lock','앱 로그',log);
  await titles('summary-lock','Worker 생존',pid);
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720]]) {
  for (const theme of ['dark', 'light']) {
    test(`PC ${width}×${height} ${theme}: frame, minimum text size and no overflow`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height });
      await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
      for (const id of [...main, ...side]) {
        await open(page, id);
        await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme', theme);
        const frame = await page.locator('.story-slide').evaluate(element => element.getBoundingClientRect().width);
        expect(frame, `${id} ${width}`).toBeLessThanOrEqual(1328);
        if (width >= 1440) expect(frame).toBe(1328);
        const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
        expect(scroll, `${id} ${width}`).toBeLessThanOrEqual(client);
        const small = await page.locator('[data-b42-visual]').evaluate(element => Array.from(element.querySelectorAll('*')).flatMap(node => {
          if (!node.getBoundingClientRect().width || !node.getBoundingClientRect().height || !Array.from(node.childNodes).some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim())) return [];
          const size = parseFloat(getComputedStyle(node).fontSize);
          const transform = node instanceof SVGGraphicsElement ? node.getScreenCTM() : null;
          const rendered = size * (transform ? Math.hypot(transform.a, transform.b) : 1);
          return rendered < 15 ? [`${node.textContent}: ${rendered.toFixed(1)}px`] : [];
        }));
        expect(small, `${id} ${width} ${theme}`).toEqual([]);
      }
    });
  }
}

test('narrow diagrams remain readable and charts stack', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page,'2');
  await expect(page.locator('.r2-program-wide')).toBeVisible();
  await page.setViewportSize({ width: 700, height: 850 });
  await expect(page.locator('.r2-program-wide')).toBeHidden();
  await expect(page.locator('.r2-program-narrow')).toBeVisible();
  for (const id of ['12']) {
    await open(page,id);
    const charts = page.locator('.r2-chart');
    const first = await charts.nth(0).boundingBox();
    const second = await charts.nth(1).boundingBox();
    expect(second!.y).toBeGreaterThan(first!.y + first!.height - 1);
  }
});

test('interactive stage address, replay and proposals', async ({page})=>{
  await open(page,'7&step=99&keep=1');
  await expect(page.locator('.b42s-position')).toHaveText('2 / 2');
  const history=await page.evaluate(()=>window.history.length);
  await expect(page.getByRole('button',{name:'재생',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'처음부터',exact:true}).click();
  await page.getByRole('button',{name:'재생',exact:true}).click();
  await expect(page.getByRole('button',{name:'일시정지',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'일시정지',exact:true}).click();
  await page.getByRole('button',{name:'이전 단계',exact:true}).click();
  await expect(page).toHaveURL(/step=1.*keep=1/);
  expect(await page.evaluate(()=>window.history.length)).toBe(history);
  for(const id of ['6','8','11']){
    await open(page,id+'&step=99');
    const button=page.getByRole('button',{name:'근본 해결 제안 보기'});
    await button.click();
    await expect(page.getByRole('button',{name:'실측 비교로 돌아가기'})).toHaveAttribute('aria-expanded','true');
    await page.getByRole('button',{name:'이전 단계',exact:true}).click();
    await expect(page.getByRole('button',{name:'실측 비교로 돌아가기'})).toHaveCount(0);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await open(page,'5');
  await expect(page.getByRole('button',{name:'재생',exact:true})).toBeDisabled();
  await expect(page.getByRole('button',{name:'처음부터',exact:true})).toBeDisabled();
  await expect(page.getByRole('button',{name:'다음 단계',exact:true})).toBeEnabled();
  await open(page,'9');
  await expect(page.getByRole('button',{name:'단계 자동 넘김',exact:true})).toBeDisabled();
});

test('record play stops at the final state and step auto advance uses the approved interval', async ({page})=>{
  await open(page,'5');
  const figure=page.locator('[data-step-figure]');
  await expect(figure).toContainText('작업 8번 뒤');
  await page.getByRole('button',{name:'재생',exact:true}).click();
  await expect(figure).toContainText('작업 1번 뒤');
  await expect(page.getByRole('button',{name:'재생',exact:true})).toBeVisible({timeout:6500});
  await expect(figure).toContainText('작업 8번 뒤');
  await open(page,'10&step=6');
  await page.getByRole('button',{name:'단계 자동 넘김',exact:true}).click();
  await expect(page.locator('.b42s-position')).toHaveText('7 / 7',{timeout:5000});
  await expect(page.getByRole('button',{name:'단계 자동 넘김',exact:true})).toBeEnabled();
});

for(const [id,count] of [[9,7],[10,7],[11,5]]) {
  test(`screen ${id} auto advance restarts from the last step and continues`,async({page})=>{
    await open(page,`${id}&step=${count}`);
    const position=page.locator('.b42s-position');
    await expect(position).toHaveText(`${count} / ${count}`);
    await page.getByRole('button',{name:'단계 자동 넘김',exact:true}).click();
    await expect(position).toHaveText(`1 / ${count}`);
    await expect(page.getByRole('button',{name:'일시정지',exact:true})).toBeVisible();
    await expect(position).toHaveText(`2 / ${count}`,{timeout:id===11?10000:5500});
    await expect(page.getByRole('button',{name:'일시정지',exact:true})).toBeVisible();
  });
}

test('enabling reduced motion during playback restores the final graph',async({page})=>{
  await open(page,'5');
  const figure=page.locator('[data-step-figure]');
  await page.getByRole('button',{name:'재생',exact:true}).click();
  await expect(figure).toContainText('작업 1번 뒤');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.getByRole('button',{name:'재생',exact:true})).toBeDisabled();
  await expect(figure).toContainText('작업 8번 뒤');
});

for(const [width,height] of [[1920,1080],[1440,900],[1280,720]]) {
  test(`all interactive steps at ${width}×${height}`,async({page})=>{
    test.setTimeout(120_000);
    await page.setViewportSize({width,height});
    for(const [id,count] of [[5,2],[6,2],[7,2],[8,2],[9,7],[10,7],[11,5]]) {
      await open(page,String(id));
      for(let i=1;i<=count;i++){
        await page.getByRole('button',{name:'단계 '+i,exact:true}).click();
        await expect(page.locator('.b42s-position')).toHaveText(i+' / '+count);
        await expect(page.locator('[data-step-figure]')).toBeVisible();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
        const small=await page.locator('.b42s-scene').evaluate(root=>Array.from(root.querySelectorAll('*')).filter(node=>getComputedStyle(node).visibility!=='hidden' && node.getBoundingClientRect().width && Array.from(node.childNodes).some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent?.trim())&&parseFloat(getComputedStyle(node).fontSize)<15).map(node=>node.textContent));
        expect(small).toEqual([]);
        if(((id===5||id===7)&&i===2)||(id===11&&i===5)) {
          const panel=await page.locator('[data-step-panel]').evaluate(node=>({height:node.getBoundingClientRect().height,content:node.scrollHeight,client:node.clientHeight}));
          expect(panel.height).toBeLessThanOrEqual(441);
          expect(panel.content).toBeLessThanOrEqual(panel.client+1);
        }
      }
    }
  });
}

test('no horizontal overflow on narrow screens (minimum operation)', async ({ page }) => {
  test.setTimeout(120_000);
  for (const [width, height] of [[1000, 720], [390, 844], [360, 800]]) {
    await page.setViewportSize({ width, height });
    for (const id of [null, ...main, ...side]) {
      await open(page, id ?? undefined);
      await page.waitForTimeout(50);
      const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(scroll, `${id ?? 'intro'} ${width}px`).toBeLessThanOrEqual(client + 1);
    }
  }
});

test('memory prerequisites stay closed initially and preserve figure position across steps', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, '5');
  const details = page.locator('.b42s-prerequisite');
  const figure = page.locator('[data-step-figure]');
  await expect(details).toHaveCount(2);
  await expect(details.nth(0).locator('summary')).toHaveText('먼저 알기 · 메모리 할당과 실제 사용');
  await expect(details.nth(1).locator('summary')).toHaveText('먼저 알기 · 메모리 단위');
  for (const detail of await details.all()) {
    await expect(detail).not.toHaveAttribute('open', '');
  }
  const documentPosition = (element: Element) => {
    const { x, y, width } = element.getBoundingClientRect();
    return { x: x + window.scrollX, y: y + window.scrollY, width };
  };
  const first = await figure.evaluate(documentPosition);
  const secondDetail = await details.nth(1).evaluate(documentPosition);
  await details.nth(0).locator('summary').click();
  await expect(details.nth(0)).toHaveAttribute('open', '');
  await expect(details.nth(0).locator('.b42s-prerequisite-body')).toBeVisible();
  const unchanged = await details.nth(1).evaluate(documentPosition);
  expect(unchanged).toEqual(secondDetail);
  await details.nth(0).locator('summary').click();
  await details.nth(1).locator('summary').click();
  await expect(details.nth(1)).toHaveAttribute('open', '');
  await expect(details.nth(1).getByRole('table')).toBeVisible();
  await details.nth(1).locator('summary').click();
  await page.getByRole('button', { name: '다음 단계', exact: true }).click();
  await expect(page.locator('.b42s-position')).toHaveText('2 / 2');
  const second = await figure.evaluate(documentPosition);
  expect(second.x).toBeCloseTo(first.x, 0);
  expect(second.y).toBeCloseTo(first.y, 0);
});

test('corrected memory and deadlock figure labels', async ({ page }) => {
  await open(page, '6&step=2');
  await expect(page.locator('[data-step-figure]')).toContainText('앱의 보호 종료');
  await open(page, '11&step=5');
  const figure = page.locator('[data-step-figure]');
  await expect(figure.getByText('futex_wait', { exact: true })).toHaveCount(2);
  await expect(figure.getByText('동기화 대기', { exact: true })).toHaveCount(2);
});
