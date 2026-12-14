import { expect, test, type Page } from '@playwright/test';

const production = process.env.B32_PUBLIC_RELEASE === '1';
const root = production ? '/codyssey-mission-tech-glossary/' : '/';
const address = (route: string) => root + '#' + route;
const story = '/missions/main-M08/story';
const main = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '3-3', '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '5-3',
  '6-1', '6-2', '6-3', '6-4', '7-1', '7-2', '7-3'];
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

test('intro lists every main and side quest screen and starts at 1-1', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
  await expect(page.getByText('PC 화면에서 학습하는 것을 권장합니다')).toBeVisible();
  const contents = page.getByRole('navigation', { name: '스토리 목차' });
  for (const id of [...main, ...side]) await expect(contents.getByRole('link', { name: new RegExp('^' + id + ' · ') })).toHaveCount(1);
  await page.getByRole('link', { name: /강의 시작하기/ }).first().click();
  await expect.poll(() => screenId(page)).toBe('1-1');
  expect(errors).toEqual([]);
});

test('bottom navigation walks 1-1 … 7-3 in manuscript order, then returns to the intro', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, '1-1');
  await expect(top(page).getByRole('button', { name: '← 이전' })).toBeDisabled();
  for (const [index, id] of main.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(page.locator('[data-b42-visual]')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).not.toBeEmpty();
    await expect(position(page)).toHaveText(`화면 ${index + 1} / 21`);
    await expect(bottom(page)).toContainText(`화면 ${index + 1} / 21`);
    if (index < main.length - 1) await bottom(page).getByRole('button', { name: /^다음: / }).click();
  }
  await expect(top(page).getByRole('button', { name: '다음 →' })).toBeDisabled();
  await bottom(page).getByRole('link', { name: '강의 소개로 →' }).click();
  await expect(page.locator('[data-b42-screen]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
  expect(errors).toEqual([]);
});

test('side quest is entered from 7-3, returns to 7-3, and SQ-1 goes back to 7-3', async ({ page }) => {
  await open(page, '7-3');
  await page.getByRole('link', { name: 'Side Quest 시작 →' }).click();
  for (const [index, id] of side.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(position(page)).toHaveText(`Side Quest ${index + 1} / 3`);
    await expect(page.locator('.story-flow > li[aria-current="step"]')).toHaveText('Side Quest');
    if (index < side.length - 1) await bottom(page).getByRole('button', { name: /^다음: / }).click();
  }
  await bottom(page).getByRole('link', { name: '본편 마무리로 돌아가기 →' }).click();
  await expect.poll(() => screenId(page)).toBe('7-3');
  await open(page, 'SQ-2');
  await top(page).getByRole('link', { name: '본편으로 돌아가기' }).click();
  await expect.poll(() => screenId(page)).toBe('7-3');
  await open(page, 'SQ-1');
  await bottom(page).getByRole('button', { name: /^← 이전: / }).click();
  await expect.poll(() => screenId(page)).toBe('7-3');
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
  await open(page, '2-1');
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('2-2');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => screenId(page)).toBe('2-1');
  // outside the slide (page header area): one move, not two
  await page.locator('.learning-focus-nav').click({ position: { x: 400, y: 10 } });
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('2-2');
  // arrows on a control do not move the screen
  await open(page, '4-4');
  await page.getByRole('button', { name: '128', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('4-4');
  // 7-3 has no next screen; SQ-3 does not wrap
  await open(page, '7-3');
  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('7-3');
});

test('learning index and P open as drawers, close with Escape and restore focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '5-2');
  const trigger = top(page).getByRole('button', { name: '학습 인덱스' });
  await trigger.click();
  const index = page.getByRole('navigation', { name: '학습 인덱스', exact: true });
  await expect(index).toBeVisible();
  await expect(index.getByRole('link', { name: /^5-2 · / })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(index).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await index.getByRole('button', { name: /Deadlock/ }).click();
  await index.getByRole('link', { name: /^6-2 · / }).click();
  await expect.poll(() => screenId(page)).toBe('6-2');

  const p = top(page).getByRole('button', { name: '설명 (P)' });
  await p.click();
  await expect(explanation(page)).toBeVisible();
  for (const heading of ['화면에서 옮긴 문장 (원고 그대로)', '상세 설명', '출처와 근거 전문']) {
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

test('every screen shows the message as lead, its approved caution, and moves the rest to P with pinned evidence', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  const noCaution = new Set(['1-2', '2-1', '6-1', '7-3', 'SQ-3']);
  for (const id of [...main, ...side]) {
    await open(page, id);
    await expect(page.locator('.story-lead')).not.toBeEmpty();
    await expect(page.locator('.story-caution')).toHaveCount(noCaution.has(id) ? 0 : 1);
    await expect(page.locator('.story-next')).toContainText('다음 단계');
    await page.locator('.story-source').getByRole('button', { name: '설명 (P)' }).click();
    await expect(explanation(page)).toBeVisible();
    await expect(explanation(page).locator('.b42v-moved li').first()).toBeVisible();
    const links = await explanation(page).locator('.b42v-evidence a').evaluateAll(elements => elements.map(link => link.getAttribute('href')));
    expect(links.every(link => link?.startsWith('https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45'))).toBe(true);
    await explanation(page).getByRole('button', { name: '닫기', exact: true }).click();
  }
  await open(page, '7-3');
  await expect(page.locator('[data-b42-visual] .b42v-recap-questions li')).toHaveCount(4);
});

test('glossary links resolve to term pages', async ({ page }) => {
  await open(page, '4-1');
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
  for (const id of ['3-3', '4-4', '5-1', '6-1', '6-2', 'SQ-2']) {
    await open(page, id);
    if (id === '4-4') await page.getByRole('button', { name: '128', exact: true }).click();
    await expect(page.getByRole('button', { name: /재생/ }).first()).toBeDisabled();
    await expect(page.getByRole('button', { name: '한 단계' }).first()).toBeEnabled();
    await page.getByRole('button', { name: '끝으로' }).first().click();
    await expect(page.getByRole('button', { name: '초기화' }).first()).toBeEnabled();
  }
  await context.close();
});

test('simulations keep their rules and reach the measured end states', async ({ page }) => {
  await open(page, '4-4');
  await expect(page.locator('[data-b42-visual]')).toContainText('한도를 하나 고르세요');
  for (const [limit, seconds] of [['128', '17.467'], ['200', '23.480'], ['256', '32.709']]) {
    await page.getByRole('button', { name: limit, exact: true }).click();
    await page.getByRole('button', { name: '끝으로' }).click();
    await expect(page.locator('[data-b42-visual]')).toContainText(seconds);
  }
  await expect(page.locator('.b42v-exit')).toHaveCount(3);
  await expect(page.getByRole('button', { name: '300', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: '초기화' }).click();
  await expect(page.locator('.b42v-exit')).toHaveCount(0);

  await open(page, '6-2');
  await expect(page.locator('.b42v-lock-log li:not(.b42v-after)')).toHaveCount(0);
  await page.getByRole('button', { name: '한 단계' }).click();
  await expect(page.locator('.b42v-lock-log li:not(.b42v-after)')).toHaveCount(1);
  await expect(page.locator('.b42-conditions')).toHaveCount(0);
  await page.getByRole('button', { name: '끝으로' }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('순환 대기');
  await expect(page.locator('.b42-conditions')).toContainText('상호 배제');

  await open(page, 'SQ-2');
  await page.getByRole('button', { name: 'Round-Robin', exact: true }).click();
  await page.getByRole('button', { name: '끝으로' }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('13 · 14 · 15');
  await page.getByRole('button', { name: 'FCFS', exact: true }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('15 / 15칸');

  await open(page, '5-2');
  await expect(page.locator('.b42v-partial')).toContainText('PARTIAL');
  await open(page, '5-3');
  await expect(page.locator('.b42v-partial')).toContainText('PARTIAL');
});

test('PC frame: 1328 outer / 1280 content, no overflow at 1920, 1440 and 1280', async ({ page }) => {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    for (const id of ['3-3', '4-2', '7-1', 'SQ-1']) {
      await open(page, id);
      const frame = await page.locator('.story-slide').evaluate(element => element.getBoundingClientRect().width);
      expect(frame, `${id} ${width}`).toBeLessThanOrEqual(1328);
      if (width >= 1440) expect(frame).toBe(1328);
      const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(scroll, `${id} ${width}`).toBeLessThanOrEqual(client);
    }
  }
});

test('narrow layout switches at a content width of 1000px', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 850 });
  await open(page, '7-1');
  const contentWidth = () => page.locator('[data-b42-visual]').evaluate(element => element.getBoundingClientRect().width);
  const extra = 1100 - await contentWidth();
  await page.setViewportSize({ width: Math.ceil(999 + extra), height: 850 });
  expect(await contentWidth()).toBeLessThan(1000);
  await expect(page.locator('.b42-table-stacked')).toBeVisible();
  await page.setViewportSize({ width: Math.ceil(1001 + extra), height: 850 });
  expect(await contentWidth()).toBeGreaterThanOrEqual(1000);
  await expect(page.locator('.b42-table-wide')).toBeVisible();
});

test('no horizontal overflow on narrow screens (minimum operation)', async ({ page }) => {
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
