import { expect, test, type Page } from '@playwright/test';

test.skip(process.env.B32_V08 !== '1', 'Run with B32_V08=1.');

const storyPath = '/missions/main-M06/story';
const mapPath = `${storyPath}/concepts`;
const gitOrigin = 'unit=git-result&lens=git';
const sideOrigin = 'side=stage-3&lens=git&ret=git-ask';
const labOrigin = 'unit=git-result&lens=git&from-lab=05';
const storyParam = (query: string) => `story=${encodeURIComponent(query)}`;
const mapNode = (page: Page, id: string) => page.locator(`[data-map-node="${id}"]`);
const panel = (page: Page) => page.locator('[data-detail-panel="open"]');
const menu = (page: Page) => page.getByRole('navigation', { name: '미션 학습 메뉴' });
const mapReturn = (page: Page) => page.getByRole('navigation', { name: 'B3-2 개념지도 복귀' });

async function openMap(page: Page, query = '') {
  await page.goto(`/#${mapPath}${query ? `?${query}` : ''}`);
  await expect(mapNode(page, 'N01')).toBeVisible();
}

async function expectHash(page: Page, hash: string) {
  await expect.poll(() => new URL(page.url()).hash).toBe(`#${hash}`);
}

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
}

test('mission introduction opens the 30-node map without errors or horizontal overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/#/missions/main-M06');
  const mapLink = page.locator('[data-material=concepts] a');
  await expect(mapLink).toHaveAttribute('href', `#${mapPath}`);
  await mapLink.click();
  await expect(page.locator('[data-map-node]:visible')).toHaveCount(30);
  await expect(panel(page)).toHaveCount(0);
  await expectNoOverflow(page);
  expect(errors).toEqual([]);
});

test('node selection opens the panel and preserves every node’s map coordinates', async ({ page }) => {
  await openMap(page);
  // The camera may zoom or pan as the panel opens. Compare coordinates in the SVG.
  const positions = () => page.locator('[data-map-node]').evaluateAll(nodes =>
    Object.fromEntries(nodes.map(node => [node.getAttribute('data-map-node'), node.getAttribute('transform')])));
  const before = await positions();

  await mapNode(page, 'N13').click();
  await expectHash(page, `${mapPath}?node=N13`);
  await expect(panel(page).getByRole('heading', { name: 'subprocess', exact: true })).toBeVisible();
  expect(await positions()).toEqual(before);
});

for (const { node, relation, label } of [
  { node: 'N11', relation: 'R07', label: 'returncode로 전달' },
  { node: 'N20', relation: 'R29', label: '형식을 검사' },
]) {
  test(`selects relation ${relation} from a node detail panel`, async ({ page }) => {
    await openMap(page, `node=${node}`);
    await panel(page).locator(`[data-panel-relation="${relation}"]`).click();
    await expectHash(page, `${mapPath}?rel=${relation}`);
    await expect(panel(page).getByRole('heading', { name: label, exact: true })).toBeVisible();
    await expect(page.locator(`[data-relation="${relation}"]`)).toHaveClass(/is-highlighted/);
  });
}

test('direct links open the specified comparison and extension cards', async ({ page }) => {
  await openMap(page, 'node=N25&detail=C04');
  await expect(panel(page).locator('[data-contrast="C04"][open]')).toBeVisible();
  await openMap(page, 'node=N26&detail=E03');
  await expect(panel(page).locator('[data-extension="E03"][open]')).toBeVisible();
});

for (const [width, height] of [[390, 844], [360, 800]]) {
  test(`mobile ${width}px offers reading size and both endpoints in the bottom panel`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openMap(page);
    await expect(page.getByRole('button', { name: '읽기 크기', exact: true })).toBeVisible();
    await expect(panel(page)).toHaveCount(0);
    await expectNoOverflow(page);

    await openMap(page, 'rel=R29');
    await expect(panel(page)).toBeVisible();
    const canvasBox = await page.locator('.map-canvas-shell').boundingBox();
    const panelBox = await panel(page).boundingBox();
    expect(panelBox!.y).toBeGreaterThanOrEqual(canvasBox!.y + canvasBox!.height - 1);
    await expectNoOverflow(page);

    const endpoints = panel(page).locator('.cm-endpoints');
    await expect(endpoints.getByRole('button')).toHaveCount(2);
    for (const [label, id] of [['출력 검증', 'N20'], ['생성 초안', 'N30']]) {
      await endpoints.getByRole('button', { name: label, exact: true }).click();
      await expect(mapNode(page, id)).toHaveAttribute('aria-pressed', 'true');
      await expectHash(page, `${mapPath}?node=${id}`);
      await page.goBack();
      await expectHash(page, `${mapPath}?rel=R29`);
    }
  });
}

for (const { name, query, screen } of [
  { name: 'Git lens unit', query: gitOrigin, screen: '.v07-story[data-lens="git"]' },
  { name: 'Side Quest return unit', query: sideOrigin, screen: '.v07-story[data-lens="git"]' },
  { name: 'Lab entry', query: labOrigin, screen: '.v07-story[data-lens="git"]' },
  { name: 'Git lens hub', query: 'lens=git', screen: '.v07-hub[data-lens="git"]' },
  { name: 'default hub', query: '', screen: '.v07-hub[data-lens="all"]' },
]) {
  test(`learning materials round-trip from the ${name}`, async ({ page }) => {
    const story = query ? `${storyPath}?${query}` : storyPath;
    const destination = query ? `${mapPath}?${storyParam(query)}` : mapPath;
    await page.goto(`/#${story}`);
    await expect(page.locator(screen)).toBeVisible();
    await menu(page).getByText('학습자료', { exact: true }).click();
    const mapLink = menu(page).getByRole('link', { name: '개념지도', exact: true });
    await expect(mapLink).toHaveAttribute('href', `#${destination}`);
    await mapLink.click();
    await expectHash(page, destination);

    await mapNode(page, 'N13').click();
    await expect(panel(page)).toBeVisible();
    if (query) await expectHash(page, `${mapPath}?node=N13&${storyParam(query)}`);
    await menu(page).getByText('학습자료', { exact: true }).click();
    await menu(page).getByRole('link', { name: '미션 스토리', exact: true }).click();
    await expectHash(page, story);
    await expect(page.locator(screen)).toBeVisible();
  });
}

test('the glossary returns to the same map selection, open card and Story origin', async ({ page }) => {
  const state = `node=N25&${storyParam(gitOrigin)}&detail=C04`;
  const map = `${mapPath}?${state}`;
  const term = `/terms/http-status-code?${new URLSearchParams({ 'b32-map': state })}`;
  const story = `${storyPath}?${gitOrigin}`;
  const termLink = panel(page).locator('a.cm-term-link[href^="#/terms/http-status-code?"]');

  await openMap(page, state);
  await termLink.click();
  await expectHash(page, term);
  const back = mapReturn(page).getByRole('link', { name: '← B3-2 개념지도로 돌아가기' });
  await expect(back).toHaveAttribute('href', `#${map}`);
  await back.click();
  await expectHash(page, map);
  await expect(mapNode(page, 'N25')).toHaveAttribute('aria-pressed', 'true');
  await expect(panel(page).locator('[data-contrast="C04"][open]')).toBeVisible();

  await termLink.click();
  await mapReturn(page).getByRole('link', { name: '스토리의 이전 화면으로 돌아가기' }).click();
  await expectHash(page, story);
  await expect(page.locator('.v07-story[data-lens="git"]')).toBeVisible();
});

test('valid b32-story and b32-map keys show both independent return sections', async ({ page }) => {
  const search = new URLSearchParams({ 'b32-story': sideOrigin, 'b32-map': `node=N01&${storyParam(gitOrigin)}` });
  await page.goto(`/#/terms/git?${search}`);
  const storyReturn = page.getByRole('navigation', { name: 'B3-2 학습 복귀', exact: true });
  await expect(storyReturn.getByRole('link')).toHaveAttribute('href', `#${storyPath}?${sideOrigin}`);
  await expect(mapReturn(page).getByRole('link')).toHaveCount(2);
  await expect(mapReturn(page).getByRole('link', { name: '스토리의 이전 화면으로 돌아가기' }))
    .toHaveAttribute('href', `#${storyPath}?${gitOrigin}`);
});

test('drops external Story origins and rejects duplicate map return keys', async ({ page }) => {
  await openMap(page, 'node=N25&story=https%3A%2F%2Fevil.example');
  await expectHash(page, `${mapPath}?node=N25`);
  await menu(page).getByText('학습자료', { exact: true }).click();
  await expect(menu(page).getByRole('link', { name: '미션 스토리', exact: true })).toHaveAttribute('href', `#${storyPath}`);
  await menu(page).getByText('학습자료', { exact: true }).click();
  await panel(page).locator('a[href^="#/terms/http-status-code?"]').click();
  await expect(mapReturn(page).getByRole('link')).toHaveCount(1);

  const duplicate = 'b32-map=node%3DN25&b32-map=node%3DN25';
  await page.goto(`/#/terms/http-status-code?${duplicate}`);
  await expect(mapReturn(page)).toHaveCount(0);
});

test('reload preserves the selection and browser Back restores the previous state', async ({ page }) => {
  await openMap(page);
  await mapNode(page, 'N01').click();
  await expectHash(page, `${mapPath}?node=N01`);
  await page.reload();
  await expect(mapNode(page, 'N01')).toHaveAttribute('aria-pressed', 'true');
  await expect(panel(page)).toBeVisible();

  // Selection pushes a history entry in the existing engine.
  await page.goBack();
  await expectHash(page, mapPath);
  await expect(mapNode(page, 'N01')).toHaveAttribute('aria-pressed', 'false');
  await expect(panel(page)).toHaveCount(0);
});
