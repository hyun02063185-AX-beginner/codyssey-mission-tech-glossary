import { expect, test, type Page } from '@playwright/test';

test.skip(process.env.B32_PUBLIC_RELEASE !== '1', 'Run with B32_PUBLIC_RELEASE=1 against the public dist.');
const mount = '/codyssey-mission-tech-glossary/';
const mission = '/missions/main-M06';
const story = mission + '/story';
const lab = mission + '/lab';
const address = (route: string) => mount + '#' + route;
const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page, context, baseURL }) => {
  const unexpected: string[] = [];
  errors.set(page, unexpected);
  page.on('pageerror', error => unexpected.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) unexpected.push(`${response.status()} ${response.url()}`);
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.protocol === 'data:' || url.protocol === 'blob:' || url.origin === baseURL && url.pathname.startsWith(mount)) {
      return route.continue();
    }
    unexpected.push(url.origin + url.pathname);
    return route.abort();
  });
});

test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });

test('공개 미션 목록과 상세의 기존 링크가 Pages 경로에서 v0.8로 연결된다', async ({ page }) => {
  await page.goto(address('/missions'));
  const script = page.locator('script[type="module"][src]');
  const src = await script.evaluate((node: HTMLScriptElement) => new URL(node.src).pathname);
  expect(src).toMatch(/^\/codyssey-mission-tech-glossary\/assets\/index-[\w-]+\.js$/);
  await expect(page.locator('.mission-course .mission-card')).toHaveCount(16);
  const missionLink = page.locator('[data-mission="main-m06"] .mission-card-actions a');
  await expect(missionLink).toHaveAttribute('href', '#' + mission);
  await missionLink.click();
  const storyLink = page.locator('[data-material="story"] a');
  await expect(storyLink).toHaveAttribute('href', '#' + story);
  await storyLink.click();
  await expect(page.locator('.b32-v08.v07-hub')).toBeVisible();
  await page.reload();
  await expect(page.locator('.b32-v08.v07-hub')).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(mount);
  await page.goBack();
  await expect(storyLink).toBeVisible();
  await page.goto(address(story + '/flow-preview'));
  await expect(page.getByText('존재하지 않는 페이지입니다.')).toBeVisible();
});

test('기존 주소가 v0.8 위치로 정규화되고 HashRouter가 북마크와 복귀를 유지한다', async ({ page }) => {
  for (const [from, to] of [
    ['?scene=1&screen=2', '?unit=intro'],
    ['?scene=3', '?unit=cli-entry&lens=python'],
    ['?path=main&step=M10', '?unit=api-request'],
    ['?path=side&step=SQ03-4', '?side=rest-sim'],
  ]) {
    await page.goto(address(story + from));
    await expect(page).toHaveURL(new URL(address(story + to), page.url()).href);
    await expect(page.locator('[data-v07-visual]')).toHaveCount(1);
  }
  await page.goto(address('/terms/git-diff?b32-story=scene%3D2%26screen%3D2'));
  await page.getByRole('link', { name: /B3-2 학습으로 돌아가기/ }).click();
  await expect(page).toHaveURL(new URL(address(story + '?unit=git-ask'), page.url()).href);
});

test('Git 관점 신규 상세 URL의 용어 연결·직접 새로고침·복귀', async ({ page }) => {
  const unit = address(story + '?unit=git-ask&lens=git');
  await page.goto(unit);
  await page.getByRole('button', { name: '설명 보기 (P)' }).click();
  await page.locator('.v07-explanation').getByRole('link', { name: 'git-diff', exact: true }).click();
  await expect(page).toHaveURL(/#\/terms\/git-diff\?b32-story=/);
  await page.reload();
  await expect(page.locator('main article h1')).toBeVisible();
  await page.getByRole('link', { name: /B3-2 학습으로 돌아가기/ }).click();
  await expect(page).toHaveURL(new URL(unit, page.url()).href);
  await expect(page.locator('.v07-story')).toHaveAttribute('data-lens', 'git');
});

test('Practice 목차 및 Lab 9개 직접 진입과 결과 SVG·앵커 동작', async ({ page }) => {
  await page.goto(address(lab));
  await expect(page.locator('.b32-lab-index > li')).toHaveCount(9);
  for (const id of ['01', '02', '03', '04', '05', '06', '07', '08', '09']) {
    await page.goto(address(lab + '/' + id + '?lens=git#results'));
    await expect(page.locator('.v07-lab-heading')).toHaveAttribute('data-lens', 'git');
    await expect(page.locator('details#results')).toHaveAttribute('open', '');
    if (id === '02') await expect(page.locator('[data-figure^="f5-result-v03-"] svg')).toBeVisible();
  }
});

test('v0.8 처리 흐름과 보존된 데스크톱·모바일 diff SVG가 공개 빌드에서 표시된다', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    const layout = width === 1280 ? 'desktop' : 'mobile';
    await page.goto(address(story + '?unit=intro'));
    await expect(page.locator('.story-layout--pc [data-v07-visual="flow:overview"] .loop')).toBeVisible();
    await expect(page.locator('.story-layout--pc .flow')).toHaveCount(0);
    await page.goto(address(story + '?unit=diff-hunk&lens=git'));
    await expect(page.locator('.story-layout--pc [data-slide="diff-hunk"]')).toBeVisible();
    await expect(page.locator('[data-figure="f3-diff-v03-' + layout + '.svg"] svg')).toBeVisible();
  }
});

test('다른 미션과 개념지도는 공개 진입과 화면을 유지한다', async ({ page }) => {
  for (const [id, route, content] of [
    ['01', 'story', '.mission-story-overview'],
    ['03', 'story', '.b21-service-page .mission-story-overview'],
    ['05', 'story-map', '.mission-story-overview'],
    ['11', 'story', '.b61-story-overview'],
  ]) {
    const detail = '/missions/main-M' + id;
    await page.goto(address(detail));
    const link = page.locator('[data-material="story"] a');
    await expect(link).toHaveAttribute('href', `#${detail}/${route}`);
    await link.click();
    await expect(page.locator(content)).toBeVisible();
    await expect(page.locator('.b32-v08.v07-hub')).toHaveCount(0);
  }
  await page.goto(address('/missions/main-M03/story/concepts'));
  await expect(page.locator('.b21ce-svg')).toBeVisible();
  await page.goto(address('/missions/main-M05/story-map/concepts'));
  await expect(page.locator('.map-canvas')).toBeVisible();
  await page.goto(address('/maps/network-web-protocol?mission=main-m05'));
  await expect(page.locator('.map-canvas')).toBeVisible();
});

test('용어사전과 웹툰 정식 경로에서 본문과 이미지가 로드된다', async ({ page }) => {
  await page.goto(address('/terms/git-diff'));
  await expect(page.locator('main article h1')).toBeVisible();
  await expect(page.getByRole('link', { name: /B3-2 학습으로 돌아가기/ })).toHaveCount(0);
  await page.goto(address('/webtoons'));
  await page.locator('.webtoon-episode-card').first().click();
  const image = page.locator('.webtoon-full-art img');
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
});
