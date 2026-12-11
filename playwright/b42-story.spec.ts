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
const bottom = (page: Page) => page.getByRole('navigation', { name: '하단 화면 이동' });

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
  const contents = page.getByRole('navigation', { name: '스토리 목차' });
  for (const id of [...main, ...side]) await expect(contents.getByRole('link', { name: new RegExp('^' + id + ' · ') })).toHaveCount(1);
  await page.getByRole('link', { name: /강의 시작하기/ }).first().click();
  await expect.poll(() => screenId(page)).toBe('1-1');
  expect(errors).toEqual([]);
});

test('bottom navigation walks 1-1 … 7-3 in manuscript order, then returns to the intro', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, '1-1');
  for (const [index, id] of main.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(page.locator('[data-b42-visual]')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).not.toBeEmpty();
    await expect(page.locator('.b42-location')).toContainText(`화면 ${index + 1} / 21`);
    if (index < main.length - 1) await bottom(page).getByRole('link', { name: '다음 화면' }).click();
  }
  await bottom(page).getByRole('link', { name: '강의 소개로' }).click();
  await expect(page.locator('[data-b42-screen]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
  expect(errors).toEqual([]);
});

test('side quest is entered from 7-3 and returns to 7-3', async ({ page }) => {
  await open(page, '7-3');
  await page.getByRole('link', { name: 'Side Quest 시작 →' }).click();
  for (const [index, id] of side.entries()) {
    await expect.poll(() => screenId(page)).toBe(id);
    await expect(page.locator('.b42-location')).toContainText(`Side Quest ${index + 1} / 3`);
    if (index < side.length - 1) await bottom(page).getByRole('link', { name: '다음 화면' }).click();
  }
  await bottom(page).getByRole('link', { name: '본편 마무리로 돌아가기' }).click();
  await expect.poll(() => screenId(page)).toBe('7-3');
  await open(page, 'SQ-2');
  await page.locator('.b42-location').getByRole('link', { name: '본편으로 돌아가기' }).click();
  await expect.poll(() => screenId(page)).toBe('7-3');
});

test('direct URLs open each screen; unknown screens fall back to the intro', async ({ page }) => {
  for (const id of ['4-4', 'SQ-3', '6-2']) {
    await open(page, id);
    await expect.poll(() => screenId(page)).toBe(id);
  }
  await open(page, '9-9');
  await expect(page.locator('[data-b42-screen]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('B4-2');
});

test('keyboard arrows move between screens and focus the question', async ({ page }) => {
  await open(page, '2-1');
  await page.locator('body').click({ position: { x: 5, y: 400 } });
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('2-2');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => screenId(page)).toBe('2-1');
  // arrows on a control do not move the screen
  await open(page, '4-4');
  await page.getByRole('button', { name: '128', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => screenId(page)).toBe('4-4');
});

test('contents dialog and instructor notes open, close with Escape and restore focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '5-2');
  const toc = page.getByRole('button', { name: '목차' });
  await toc.click();
  const dialog = page.getByRole('dialog', { name: '목차' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /^5-2 · / })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(toc).toBeFocused();
  await toc.click();
  await dialog.getByRole('link', { name: /^6-2 · / }).click();
  await expect.poll(() => screenId(page)).toBe('6-2');
  const notes = page.locator('.b42-desktop-tools').getByRole('button', { name: /발표자 노트/ });
  await notes.click();
  const drawer = page.getByRole('dialog', { name: '발표자 노트' });
  await expect(drawer).toBeVisible();
  await expect(drawer).not.toBeEmpty();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(notes).toBeFocused();
});

test('glossary links resolve to term pages', async ({ page }) => {
  await open(page, '4-1');
  const link = page.locator('.b42-terms a').first();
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

test('simulations reach the measured end states', async ({ page }) => {
  await open(page, '4-4');
  for (const [limit, seconds] of [['128', '17.467'], ['200', '23.480'], ['256', '32.709']]) {
    await page.getByRole('button', { name: limit, exact: true }).click();
    await page.getByRole('button', { name: '끝으로' }).click();
    await expect(page.locator('[data-b42-visual]')).toContainText(seconds);
  }
  await expect(page.getByRole('button', { name: '300', exact: true })).toBeDisabled();
  await open(page, '6-2');
  await page.getByRole('button', { name: '끝으로' }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('순환 대기');
  await open(page, 'SQ-2');
  await page.getByRole('button', { name: 'Round-Robin', exact: true }).click();
  await page.getByRole('button', { name: '끝으로' }).click();
  await expect(page.locator('[data-b42-visual]')).toContainText('13 · 14 · 15');
});

test('no horizontal overflow on phones and a compact top bar', async ({ page }) => {
  for (const [width, height] of [[390, 844], [360, 800]]) {
    await page.setViewportSize({ width, height });
    for (const id of [null, ...main, ...side]) {
      await open(page, id ?? undefined);
      await page.waitForTimeout(50);
      const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(scroll, `${id ?? 'intro'} ${width}px`).toBeLessThanOrEqual(client + 1);
      if (id) expect((await page.locator('.b42-location').boundingBox())!.height, `${id} top bar`).toBeLessThanOrEqual(64);
    }
  }
});
