import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { b42Evidence } from '../src/b42Story/evidenceData';
import { methodCopy, theoryCopy, evidenceCombination } from '../src/b42Story/preventionCopy';
import { methodIds, simulations, verdict } from '../src/b42Story/preventionState';
import { legacyAliases } from '../src/b42Story/navigation';
import { stepCopy } from '../src/b42Story/stepCopy';

const manuscript = readFileSync(new URL('../content/mission-stories/main-m08/story-r3-content-v0.1.md', import.meta.url), 'utf8');
const integrated = readFileSync(new URL('../content/mission-stories/main-m08/story-r4-content-v0.1.md', import.meta.url), 'utf8');
const sectionPattern = /^## (\d+)\. (.+)\r?\n([\s\S]*?)(?=^## \d+\.|(?![\s\S]))/gm;
const sections = [...[...manuscript.matchAll(sectionPattern)].filter(match => Number(match[1]) <= 8), ...integrated.matchAll(sectionPattern)];

const production = process.env.B32_PUBLIC_RELEASE === '1';
const root = production ? '/codyssey-mission-tech-glossary/' : '/';
const address = (route: string) => root + '#' + route;
const story = '/missions/main-M08/story';
const main = Array.from({ length: 13 }, (_, i) => String(i + 1));
const side = ['SQ-1', 'SQ-2', 'SQ-3'];
const open = (page: Page, id?: string) => page.goto(address(story) + (id ? '?screen=' + id.replace(/^12(?=$|&)(?!&v=2)/, '12&v=2') : ''));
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

test('bottom navigation walks 1 … 13 in manuscript order, then returns to the intro', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, '1');
  await expect(top(page).getByRole('button', { name: '← 이전' })).toBeDisabled();
  for (const [index, id] of main.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(page.locator('[data-b42-visual]')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).not.toBeEmpty();
    await expect(position(page)).toHaveText(`화면 ${index + 1} / 13`);
    await expect(bottom(page)).toContainText(`화면 ${index + 1} / 13`);
    if (index < main.length - 1) await bottom(page).getByRole('button', { name: /^다음: / }).click();
  }
  await expect(top(page).getByRole('button', { name: '다음 →' })).toBeDisabled();
  await bottom(page).getByRole('link', { name: '강의 소개로 →' }).click();
  await expect(page.locator('[data-b42-screen]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
  expect(errors).toEqual([]);
});

test('side quest is entered from 13, returns to 13, and SQ-1 goes back to 13', async ({ page }) => {
  await open(page, '13');
  await page.getByRole('link', { name: 'Side Quest 시작 →' }).click();
  for (const [index, id] of side.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(position(page)).toHaveText(`Side Quest ${index + 1} / 3`);
    await expect(page.locator('.story-flow > li[aria-current="step"]')).toHaveText('Side Quest');
    if (index < side.length - 1) await bottom(page).getByRole('button', { name: /^다음: / }).click();
  }
  await bottom(page).getByRole('link', { name: '본편 마무리로 돌아가기 →' }).click();
  await expect.poll(() => screenId(page)).toBe('13');
  await open(page, 'SQ-2');
  await top(page).getByRole('link', { name: '본편으로 돌아가기' }).click();
  await expect.poll(() => screenId(page)).toBe('13');
  await open(page, 'SQ-1');
  await bottom(page).getByRole('button', { name: /^← 이전: / }).click();
  await expect.poll(() => screenId(page)).toBe('13');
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
  // 13 has no next screen; SQ-3 does not wrap
  await open(page, '13');
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('13');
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
  await index.getByRole('button', { name: /^교착상태 화면/ }).click();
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

test('every old address resolves to a canonical query without adding history', async ({ page }) => {
  test.setTimeout(120_000);
  for (const [alias, id] of Object.entries(legacyAliases)) {
    await page.goto(address(story) + '?screen=' + alias + '&keep=1');
    await expect.poll(() => screenId(page)).toBe(id);
    const url = page.url();
    const query = new URLSearchParams(url.split('?')[1]);
    expect(query.get('screen')).toBe(id);
    expect(query.get('keep')).toBe('1');
    if (id === '12') expect(url).toContain('?screen=12&v=2');
    const historyLength = await page.evaluate(() => history.length);
    await page.reload();
    await expect.poll(() => screenId(page)).toBe(id);
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
    if (id !== '13') {
      await bottom(page).getByRole('button', { name: /^다음: / }).click();
      await expect.poll(() => screenId(page)).toBe(String(Number(id) + 1));
      await expect(page).toHaveURL(new RegExp('screen=' + (Number(id) + 1) + '(?:&|$)'));
      await page.goBack();
      await expect.poll(() => screenId(page)).toBe(id);
      expect(page.url()).toBe(url);
    }
  }
});

test('main screen and P prose exactly match the R3 and R4 manuscripts', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const id of main) {
    const [, , title, body] = sections.find(match => match[1] === id)!;
    const field = (label: string) => body.match(new RegExp('^- ' + label + ': (.+)$', 'm'))![1].trimEnd();
    await open(page, id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title.trimEnd());
    if (field('핵심 문장') === '없음') await expect(page.locator('.story-lead')).toHaveCount(0);
    else await expect(page.locator('.story-lead')).toHaveText(field('핵심 문장'));
    if (Number(id)>=5 && Number(id)<=12) await expect(page.locator('.story-caution')).toHaveCount(0);
    else await expect(page.locator('.story-caution')).toHaveText('주의 ' + field('주의'));
    await expect(page.locator('.story-next')).toContainText(field('다음 단계'));
    await expect(page.locator('.r2-explain')).toHaveText('설명해 보기 ' + field('설명해 보기'));
    if (Number(id)<5 || Number(id)>12) await expect(page.locator('[data-b42-visual] button')).toHaveCount(0);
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
  const steps = [[0],[0,1,2],[0,1,2],[1,2],[3],[3],[4],[4],[5],[5],[5],[5],[6],[7],[7],[7]];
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
  await open(page,'12&step=2');
  await expect(graphPoints).toHaveCount(b42Evidence.deadlock.logTimes.length+b42Evidence.healthy30.load.filter(([t])=>t<=90).length);
  expect(await graphPoints.allTextContents()).toEqual([
    ...b42Evidence.deadlock.logTimes.map(t=>t.toFixed(3)+'초'),
    ...b42Evidence.healthy30.load.filter(([t])=>t<=90).map(([t,v])=>t+'초 · Current Load '+v+'%'),
  ]);
  await open(page,'13');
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
  for (const id of ['13']) {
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
  for(const id of ['6','8']){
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

for(const [id,count] of [[9,7],[10,7],[11,4]]) {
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
    for(const [id,count] of [[5,2],[6,2],[7,2],[8,2],[9,7],[10,7],[11,4],[12,2]]) {
      await open(page,String(id));
      for(let i=1;i<=count;i++){
        await page.getByRole('button',{name:'단계 '+i,exact:true}).click();
        await expect(page.locator('.b42s-position')).toHaveText(i+' / '+count);
        await expect(page.locator('[data-step-figure]')).toBeVisible();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
        const small=await page.locator('[data-b42-visual]').evaluate(root=>Array.from(root.querySelectorAll('*')).filter(node=>getComputedStyle(node).visibility!=='hidden' && node.getBoundingClientRect().width && Array.from(node.childNodes).some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent?.trim())&&parseFloat(getComputedStyle(node).fontSize)<15).map(node=>node.textContent));
        expect(small).toEqual([]);
        if(((id===5||id===7)&&i===2)||(id===12&&i===2)) {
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
    for (const id of [null, ...main, ...side, '10&view=dining', '10&view=process', '12&view=prevention']) {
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
  await open(page, '12&step=2');
  const figure = page.locator('[data-step-figure]');
  await expect(figure.getByText('futex_wait', { exact: true })).toHaveCount(2);
  await expect(figure.getByText('동기화 대기', { exact: true })).toHaveCount(2);
});

test('deadlock scenes correct unknown address values, and changing the method stops playback', async ({ page }) => {
  const errors = collectErrors(page);
  const position = page.locator('.b42s-position');
  for (const [address, expected] of [['DP-1&step=abc', '1 / 7'], ['DP-1&step=-5', '1 / 7'], ['DP-2&step=99', '5 / 5'],
    ['DP-3&method=__proto__', '1 / 6'], ['DP-3&method=split&step=10', '5 / 5']]) {
    await open(page, address);
    await expect(position).toHaveText(expected);
  }
  await open(page, 'DP-3&method=recover&step=1');
  await page.getByRole('button', { name: '재생', exact: true }).click();
  await page.getByRole('button', { name: /순서 통일$/ }).click();
  await expect(page.getByRole('button', { name: '재생', exact: true })).toBeVisible();
  await page.waitForTimeout(2200);
  await expect(position).toHaveText('1 / 7');
  expect(errors).toEqual([]);
});

test('a narrow deadlock diagram scrolls with the arrow keys instead of changing the scene', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 'DP-2&step=5');
  const figure = page.locator('.b42d-figure');
  await expect(figure).toHaveAttribute('tabindex', '0');
  await figure.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => figure.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  expect(await screenId(page)).toBe('10');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(figure).not.toHaveAttribute('tabindex');
});

test('legacy deadlock and public summary addresses resolve with replacement and keep their state', async ({ page }) => {
  const errors = collectErrors(page);
  const cases = [
    ['DP-1&from=11', '9', '', '', ''],
    ['DP-1&step=2', '9', '', '', '2'],
    ['DP-1&step=3&from=9', '10', 'process', '', ''],
    ['DP-2&step=4&from=10', '10', 'dining', '', '4'],
    ['DP-3&method=order&step=3&from=11', '12', 'prevention', 'order', '3'],
    ['DP-3', '12', 'prevention', 'none', ''],
    ['11&step=5', '12', 'actual', '', '2'],
    ['12', '13', '', '', ''],
  ];
  for (const [legacy, id, view, method, step] of cases) {
    await open(page, '8');
    await page.goto(address(story) + '?screen=' + legacy);
    await expect.poll(() => screenId(page)).toBe(id);
    const query = new URLSearchParams(page.url().split('?')[1]);
    expect(query.get('screen')).toBe(id);
    expect(query.get('view') ?? '').toBe(view);
    expect(query.get('method') ?? '').toBe(method);
    expect(query.get('step') ?? '').toBe(step);
    expect(query.has('from')).toBe(false);
    expect(query.get('v') ?? '').toBe(id === '12' ? '2' : '');
    const url = page.url();
    await page.reload();
    await expect.poll(() => screenId(page)).toBe(id);
    expect(page.url()).toBe(url);
    await page.goBack();
    await expect.poll(() => screenId(page)).toBe('8');
    await page.goForward();
    await expect.poll(() => screenId(page)).toBe(id);
    expect(page.url()).toBe(url);
  }
  expect(errors).toEqual([]);
});

test('integrated index, flow and view navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '10');
  await expect(page.getByRole('button', { name: '실제 앱 로그', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.story-flow > li')).toHaveCount(6);
  await expect(page.locator('.story-flow > li[aria-current="step"]')).toHaveText('교착상태');
  const history = await page.evaluate(() => window.history.length);
  await page.getByRole('button', { name: '식사하는 철학자들', exact: true }).click();
  await expect(page).toHaveURL(/view=dining/);
  for (const [index, step] of theoryCopy.dining.steps.entries()) {
    if (index) await page.getByRole('button', { name: '다음 단계', exact: true }).click();
    await expect(page.locator('.b42s-position')).toHaveText(`${index + 1} / 5`);
    await expect(page.locator('.b42s-copy[aria-hidden="false"]')).toHaveText(step.title + theoryCopy.dining.mark + step.description);
  }
  await expect(page.getByRole('button', { name: '다음 단계', exact: true })).toBeDisabled();
  await expect(page.locator('[data-fork]')).toHaveCount(5);
  await expect(page.locator('[data-edge="hold"]')).toHaveCount(5);
  await expect(page.locator('[data-edge="wait"]')).toHaveCount(5);
  await expect(page.locator('.b42d-caution')).toHaveText('주의 ' + theoryCopy.dining.caution);
  await expect(page.locator('.b42d-caution b')).toHaveText('주의');
  await expect(page).toHaveURL(/step=5/);
  await page.reload();
  await expect(page.locator('.b42s-position')).toHaveText('5 / 5');
  await page.getByRole('button', { name: '프로세스 사이의 교착상태', exact: true }).click();
  await expect(page).toHaveURL(/view=process/);
  await expect(page.locator('.b42d-pair')).toBeVisible();
  await expect(page.locator('[data-b42-visual]')).toContainText(theoryCopy.process.description);
  await expect(page.locator('.b42d-pair')).toHaveCSS('margin-top', '20px');
  await expect(page.locator('.b42d-caution')).toHaveText('주의 ' + theoryCopy.process.caution);
  await expect(page.locator('.b42d-caution b')).toHaveText('주의');
  await page.getByRole('button', { name: '실제 앱 로그', exact: true }).click();
  await expect(page.locator('.b42s-position')).toHaveText('1 / 7');
  await page.getByRole('button', { name: '단계 7', exact: true }).click();
  await expect(page.locator('.b42s-copy[aria-hidden="false"] p')).toHaveText(stepCopy['10'][6].description);
  expect(await page.evaluate(() => window.history.length)).toBe(history);
  await top(page).getByRole('button', { name: '학습 인덱스' }).click();
  const index = page.getByRole('navigation', { name: '학습 인덱스', exact: true });
  await expect(index.getByRole('button', { name: /^교착상태 화면/ })).toBeVisible();
  await expect(index.getByText('교착상태 심화')).toHaveCount(0);
  await index.getByRole('link', { name: /^12 · / }).click();
  await expect.poll(() => screenId(page)).toBe('12');
  await expect(page).toHaveURL(/screen=12&v=2/);
  await expect(page.getByRole('button', { name: '실제 조치 결과' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.b42d-action-comparison strong')).toHaveText([theoryCopy.prevention.temporaryTitle, theoryCopy.prevention.fundamentalTitle]);
  await expect(page.locator('[data-b42-visual]')).toContainText(theoryCopy.prevention.temporary);
  await expect(page.locator('[data-b42-visual]')).toContainText(theoryCopy.prevention.fundamental);
  await expect(page.locator('.b42v-report')).toHaveAttribute('href', /issue-3-deadlock/);
  await page.getByRole('button', { name: '예방 시뮬레이션' }).click();
  await expect(page.getByRole('button', { name: '예방 없음', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/view=prevention&method=none/);
  await expect(page.locator('.b42s-position')).toHaveText('1 / 6');
  await expect(page.locator('.b42d-step-text .b42s-mark')).toHaveText(theoryCopy.prevention.mark);
  await expect(page.locator('.b42d-step-text p').first()).toHaveText(theoryCopy.prevention.description);
  const comparison = page.locator('.b42d-method-comparison');
  await expect(comparison.getByRole('heading')).toHaveText(theoryCopy.prevention.comparisonTitle);
  await expect(comparison.locator('p')).toHaveText(theoryCopy.prevention.comparisonDescription);
  await expect(comparison).toHaveCSS('margin-top', '20px');
  await expect(page.locator('.b42d-caution')).toHaveText('주의 ' + theoryCopy.prevention.caution);
  await expect(page.locator('.b42d-caution')).toHaveCSS('margin-top', '20px');
  await expect(page.locator('.b42d-caution b')).toHaveText('주의');
  await page.getByRole('button', { name: '실제 조치 결과' }).click();
  await expect(page.locator('.b42s-position')).toHaveText('1 / 2');
  await expect(bottom(page).getByRole('button', { name: /^다음: / })).toHaveText('다음: 세 가지 장애 종합 정리 →');
});

test('screen 9 integrates the two sharing steps, five race and lock steps and keeps the selected step', async ({ page }) => {
  await open(page, '9');
  const history = await page.evaluate(() => window.history.length);
  for (const [index, step] of stepCopy['9'].entries()) {
    if (index) await page.getByRole('button', { name: '다음 단계', exact: true }).click();
    await expect(page.locator('.b42s-position')).toHaveText(`${index + 1} / 7`);
    await expect(page.locator('.b42s-copy[aria-hidden="false"]')).toHaveText(step.title + step.mark + step.description);
    if (index < 2) {
      await expect(page.locator('.b42d-pair svg')).toHaveCount(2);
      await expect(page.getByRole('table')).toBeVisible();
    } else await expect(page.locator('svg[data-step-figure]')).toBeVisible();
  }
  await expect(page.getByRole('button', { name: '다음 단계', exact: true })).toBeDisabled();
  await expect(page).toHaveURL(/step=7/);
  await page.reload();
  await expect(page.locator('.b42s-position')).toHaveText('7 / 7');
  expect(await page.evaluate(() => window.history.length)).toBe(history);
});

test('switching the deadlock view stops autoplay and does not change the main screen', async ({ page }) => {
  await open(page, '10&view=dining&step=2');
  await page.getByRole('button', { name: '재생', exact: true }).click();
  await expect(page.getByRole('button', { name: '일시정지', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '실제 앱 로그', exact: true }).click();
  await expect(page.locator('.b42s-position')).toHaveText('1 / 7');
  await page.waitForTimeout(3700);
  await expect(page.locator('.b42s-position')).toHaveText('1 / 7');
  await expect.poll(() => screenId(page)).toBe('10');
  await page.getByRole('button', { name: '식사하는 철학자들', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.b42s-position')).toHaveText('1 / 5');
  await expect(page).toHaveURL(/view=dining/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('button', { name: '재생', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: '다음 단계', exact: true })).toBeEnabled();
});

test('screen 12 compares the two real runs and keeps the second step on refresh', async ({ page }) => {
  await open(page, '12');
  await expect(page.locator('.b42s-position')).toHaveText('1 / 2');
  await expect(page.locator('[data-step-figure]')).toContainText('실행 종료');
  await page.getByRole('button', { name: '다음 단계', exact: true }).click();
  await expect(page.locator('.b42s-position')).toHaveText('2 / 2');
  await expect(page.locator('[data-step-figure]')).toContainText('true 실행');
  await expect(page.locator('[data-step-figure]')).toContainText('false 실행');
  await expect(page.locator('[data-step-panel]')).toContainText('false에서도 작업 스레드는 2개였다.');
  await expect(page).toHaveURL(/screen=12&v=2&view=actual&step=2/);
  await page.reload();
  await expect(page.locator('.b42s-position')).toHaveText('2 / 2');
  await page.locator('.b42s-evidence-details summary').click();
  await expect(page.locator('.b42s-evidence-details')).toContainText('작업 스레드별 futex_wait 관측 true 81/83 · 81/83, false 0/147 · 0/146');
});

test('prevention plays every method cell by cell and displays the comparison table', async ({ page }) => {
  await open(page, '12&view=prevention');
  for (const id of methodIds) {
    await page.getByRole('button', { name: new RegExp(methodCopy[id].name + '$') }).click();
    await expect(page.locator('.b42d-step-text .b42s-mark')).toHaveText(theoryCopy.prevention.mark);
    await expect(page.locator('.b42s-position')).toHaveText(`1 / ${simulations[id].last}`);
    for (let step = 1; step <= simulations[id].last; step++) {
      if (step > 1) await page.getByRole('button', { name: '다음 칸', exact: true }).click();
      await expect(page.locator('.b42s-position')).toHaveText(`${step} / ${simulations[id].last}`);
      const figure = page.locator('.b42d-stage svg');
      for (const words of verdict(id, step)) if (words) await expect(figure).toContainText(words);
      if (verdict(id, step)[0] !== '교착상태') await expect(figure).not.toContainText('교착상태');
    }
  }
  await page.reload();
  await expect(page.getByRole('button', { name: '복구', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.b42s-position')).toHaveText('10 / 10');
  await expect(page.locator('[data-b42-visual]')).toContainText('알맞은 경우');
  const table = page.locator('.b42d-method-table');
  await expect(table).toBeVisible();
  expect(await table.locator('..').evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await expect(table.locator('tbody tr')).toHaveText([
    '독립 자원① 상호 배제500결과를 따로 만들고 나중에 합칠 수 있을 때', '일괄 확보② 점유 대기720필요한 자원이 시작할 때 정해져 있을 때',
    '회수와 롤백③ 비선점811일을 되돌리기 쉽고 충돌이 드물 때', '순서 통일④ 순환 대기720자원을 쓰는 코드 전체에 같은 순서를 정할 수 있을 때',
    '복구없음 · 발생한 뒤의 조치1051교착상태가 드물고 중단한 작업을 되돌릴 수 있을 때',
  ]);
});

test('prevention opens without a method at step 1, resets on re-entry and never autoplays', async ({ page }) => {
  const position = page.locator('.b42s-position');
  const method = (id: typeof methodIds[number]) => page.getByRole('button', { name: new RegExp(methodCopy[id].name + '$') });
  const enter = () => page.getByRole('button', { name: '예방 시뮬레이션', exact: true }).click();
  const startsAt = async (id: typeof methodIds[number]) => {
    await expect(method(id)).toHaveAttribute('aria-pressed', 'true');
    await expect(position).toHaveText(`1 / ${simulations[id].last}`);
    await expect(page.getByRole('button', { name: '재생', exact: true })).toBeVisible();
  };
  await open(page, '12');
  await enter();
  await startsAt('none');
  await page.waitForTimeout(2200);
  await startsAt('none');

  // 재생하던 중에 보기를 나갔다 돌아와도 처음 상태로 멈춰 있다.
  await method('recover').click();
  await page.getByRole('button', { name: '5칸', exact: true }).click();
  await page.getByRole('button', { name: '재생', exact: true }).click();
  await page.getByRole('button', { name: '실제 조치 결과', exact: true }).click();
  await expect(position).toHaveText('1 / 2');
  await enter();
  await startsAt('none');
  await page.waitForTimeout(2200);
  await startsAt('none');

  // 중간 칸에서 방법을 바꾸거나 처음부터를 누르면 1칸이다.
  for (const id of methodIds) {
    await page.getByRole('button', { name: '4칸', exact: true }).click();
    await method(id).click();
    await startsAt(id);
    await page.getByRole('button', { name: '4칸', exact: true }).click();
    await page.getByRole('button', { name: '처음부터', exact: true }).click();
    await startsAt(id);
  }

  // 방법과 칸을 적은 주소는 그대로 열린다.
  for (const id of methodIds) for (const prefix of ['12&view=prevention', 'DP-3']) {
    await open(page, `${prefix}&method=${id}&step=3`);
    await expect(method(id)).toHaveAttribute('aria-pressed', 'true');
    await expect(position).toHaveText(`3 / ${simulations[id].last}`);
    await expect(page).toHaveURL(new RegExp(`method=${id}&step=3`));
  }
  for (const [query, id] of [['12&view=prevention', 'none'], ['DP-3', 'none'], ['12&view=prevention&method=order', 'order']] as const) {
    await open(page, query);
    await startsAt(id);
  }
});

test('deadlock playback advances, pauses, restarts from the end and stops with reduced motion', async ({ page }) => {
  await open(page, 'DP-3&method=order&step=5');
  const position = page.locator('.b42s-position');
  await page.getByRole('button', { name: '재생', exact: true }).click();
  await expect(position).toHaveText('6 / 7', { timeout: 4000 });
  await page.getByRole('button', { name: '일시정지', exact: true }).click();
  await page.waitForTimeout(2200);
  await expect(position).toHaveText('6 / 7');
  await page.getByRole('button', { name: '재생', exact: true }).click();
  await expect(position).toHaveText('7 / 7', { timeout: 4000 });
  await page.getByRole('button', { name: '재생', exact: true }).click();
  await expect(position).toHaveText('1 / 7');
  await expect(position).toHaveText('2 / 7', { timeout: 4000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('button', { name: '재생', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: '다음 칸', exact: true })).toBeEnabled();
  // 화살표 키는 장면을 옮기고, 조작 단추 위에서는 옮기지 않는다.
  await page.getByRole('button', { name: '다음 칸', exact: true }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => screenId(page)).toBe('12');
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => screenId(page)).toBe('11');
});

for (const theme of ['dark', 'light']) test(`deadlock diagrams keep readable text inside their frame in every state (${theme})`, async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
  const states = ['9&step=1', '9&step=2', '10&view=process', ...[1, 2, 3, 4, 5].map(step => `10&view=dining&step=${step}`),
    ...methodIds.flatMap(id => Array.from({ length: simulations[id].last }, (_, i) => `12&view=prevention&method=${id}&step=${i + 1}`))];
  for (const [width, height] of [[1920,1080],[1440,900],[1280,720],[390,844]]) {
    await page.setViewportSize({ width, height });
    for (const state of states) {
      await open(page, state);
      await expect(page.locator('.b42d-figure svg').first()).toBeVisible();
      if (width >= 1280 && state.startsWith('12&view=prevention')) {
        const table = page.locator('.b42d-method-table');
        await expect(table).toBeVisible();
        expect(await table.locator('..').evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      }
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) found.push('page overflow');
        for (const svg of document.querySelectorAll<SVGSVGElement>('.b42d-figure svg')) {
          const { width, height } = svg.viewBox.baseVal, scale = svg.getScreenCTM()!.a;
          const texts = [...svg.querySelectorAll('text')].map(text => ({ words: text.textContent!, box: text.getBBox(), size: parseFloat(getComputedStyle(text).fontSize) }));
          for (const { words, box, size } of texts) {
            if (size * scale < 14.9) found.push(`small ${words} ${size * scale}`);
            if (box.x < 0 || box.y < 0 || box.x + box.width > width || box.y + box.height > height) found.push('outside ' + words);
          }
          for (const [i, a] of texts.entries()) for (const b of texts.slice(i + 1)) {
            const w = Math.min(a.box.x + a.box.width, b.box.x + b.box.width) - Math.max(a.box.x, b.box.x);
            const h = Math.min(a.box.y + a.box.height, b.box.y + b.box.height) - Math.max(a.box.y, b.box.y);
            if (w > 1 && h > 6) found.push(`overlap ${a.words} / ${b.words}`);
          }
        }
        return found;
      });
      expect(problems, `${state} ${width}`).toEqual([]);
    }
  }
});

test('screen 11 explains logs, outside monitoring and futex_wait', async ({ page }) => {
  const scene = page.locator('[data-b42-visual]');
  await open(page, '11&step=1');
  await expect(scene).toContainText('앱 로그는 프로그램이 기록하도록 정해 둔 사건이 일어날 때 남는다.');
  await open(page, '11&step=2');
  await expect(scene).toContainText('앱 밖의 관제 프로그램은 약 1초마다 기록을 이어 갔다.');
  await open(page, '11&step=3');
  await expect(scene).toContainText('정상적으로 기다릴 때도 나타나므로 이것만으로 교착상태라고 할 수 없다.');
  await open(page, '11&step=4');
  await expect(page.locator('.b42s-copy[aria-hidden="false"] p')).toHaveText(stepCopy['11'][3].description);
  for (const row of evidenceCombination.rows) for (const text of row) await expect(scene).toContainText(text);
  await expect(scene).toContainText(evidenceCombination.inference);
  await expect(scene).toContainText(evidenceCombination.limit);
  await page.locator('.b42v-terms').getByRole('link', { name: 'Futex' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Futex');
});

test('deadlock, watchdog and futex terms render their tables and links', async ({ page }) => {
  for (const [slug, heading, rows] of [['deadlock', '네 가지 필요조건과 예방 원리', 4], ['watchdog', '감시 수준의 구분', 3]] as const) {
    await page.goto(address('/terms/' + slug));
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await expect(page.locator('.rich-table tbody tr')).toHaveCount(rows);
    await expect(page.locator('.term-rich-content')).not.toContainText('|');
  }
  await page.goto(address('/terms/futex'));
  await expect(page.locator('.term-rich-content')).toContainText('먼저 온 사람부터 들어간다는 보장은 없습니다.');
  for (const slug of ['lock', 'mutex', 'thread', 'kernel', 'deadlock']) await expect(page.locator(`main a[href="#/terms/${slug}"]`).first()).toBeVisible();
});
