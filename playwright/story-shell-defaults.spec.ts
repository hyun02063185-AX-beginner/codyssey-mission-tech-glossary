import { expect, test, type Locator, type Page } from '@playwright/test';

test.skip(process.env.B32_PUBLIC_RELEASE === '1', 'The StoryShell prototype is served by the Vite development server.');

const url = '/prototypes/story-shell-defaults/';
const top = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (위)' });
const bottom = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (아래)' });
const openP = (page: Page) => top(page).getByRole('button', { name: '설명 (P)', exact: true });
const openIndex = (page: Page) => top(page).getByRole('button', { name: '학습 인덱스', exact: true });
const pPanel = (page: Page) => page.locator('.story-explanation');
const indexSlot = (page: Page) => page.locator('.story-index-slot');
const modals = (page: Page) => page.locator('.story-dock-panel:modal');
const frame = (page: Page) => page.locator('.story-dock-frame');
const slide = (page: Page) => page.locator('.story-slide');
const figure = (page: Page) => page.locator('#example-figure');

async function bounds(locator: Locator) {
  return locator.evaluate(element => {
    const { left, right, width } = element.getBoundingClientRect();
    return { left, right, width };
  });
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflowing = await page.locator('html, .story-slide, .story-dock-panel[open], .story-index-rail, .story-index-scroll, .story-explanation-body')
    .evaluateAll(elements => elements.filter(element => element.getClientRects().length && element.scrollWidth > element.clientWidth)
      .map(element => `${element.tagName} ${element.className}: ${element.scrollWidth} > ${element.clientWidth}`));
  expect(overflowing).toEqual([]);
}

async function expectMinimumFont(area: Locator) {
  const smallText = await area.evaluate(root => [...root.querySelectorAll('*')]
    .filter(element => element.getClientRects().length && getComputedStyle(element).visibility === 'visible' &&
      [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
    .map(element => ({ text: element.textContent, size: parseFloat(getComputedStyle(element).fontSize) }))
    .filter(item => item.size < 15));
  expect(smallText).toEqual([]);
}

function contrast(foreground: string, background: string) {
  function luminance(color: string) {
    const values = color.match(/[\d.]+/g)?.slice(0, 3).map(value => Number(value) / 255);
    if (!values || values.length !== 3) throw new Error(`Expected a computed RGB color, got ${color}`);
    const [r, g, b] = values.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const colors = [luminance(foreground), luminance(background)];
  return (Math.max(...colors) + 0.05) / (Math.min(...colors) + 0.05);
}

const sizes = { result: 26, key: 21, 'code-key': 20, sub: 17, evidence: 16, meta: 15 };
for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720]]) {
  for (const theme of ['dark', 'light']) {
    test(`${width}×${height} ${theme}: 역할 글자, 대비, 패널과 가로 넘침`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`${url}?scene=1&theme=${theme}`);
      const surface = page.locator('.prototype-presentation');
      await expect(surface).toHaveAttribute('data-presentation-theme', theme);
      const presentationColors = await surface.evaluate(element => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, ink: getComputedStyle(element.querySelector('.mission-story-shell')!).color };
      });
      const header = page.getByRole('banner');
      await expect(header).toHaveCSS('background-color', presentationColors.background);
      await expect(header).toHaveCSS('color', presentationColors.ink);
      await expect(slide(page).getByRole('heading', { level: 1 })).toHaveCSS('font-size', '34px');
      await expect(slide(page).locator('.story-lead')).toHaveCSS('font-size', '18px');
      await expect(slide(page).locator('.story-source')).toHaveCSS('font-size', '15px');
      for (const [role, size] of Object.entries(sizes)) {
        for (const label of await slide(page).locator(`.story-role-${role}`).all()) {
          await expect(label).toHaveCSS('font-size', `${size}px`);
        }
        await expect(slide(page).locator(`.story-role-${role}`).first()).toBeVisible();
      }
      await expect(slide(page).locator('.story-role-code-key').first()).toHaveCSS('font-family', /monospace/);
      const flow = slide(page).getByRole('list', { name: '강의 흐름' });
      await expect(flow).toHaveCSS('font-size', '16px');
      await expect(flow).toHaveCSS('flex-wrap', 'wrap');
      await expect(flow.locator('[aria-current="step"]')).toHaveText('관찰');
      await expect(flow.locator('[aria-current="step"]')).toHaveCSS('font-weight', '750');
      await expect(flow.getByRole('link', { name: '비교' })).toHaveCSS('min-height', '44px');
      await expect(flow).not.toContainText(/\d/);
      const flowLink = flow.getByRole('link', { name: '정리' });
      await expect(flowLink).toHaveCSS('text-decoration-line', 'none');
      await page.mouse.move(0, 0);
      const restBorder = await flowLink.evaluate(element => getComputedStyle(element).borderTopColor);
      await flowLink.hover();
      await expect(flowLink).not.toHaveCSS('border-top-color', restBorder);
      await page.mouse.move(0, 0);
      await expect(flowLink).toHaveCSS('border-top-color', restBorder);
      await page.keyboard.press('Shift+Tab');
      await expect(flowLink).toBeFocused();
      await expect(flowLink).toHaveCSS('outline-style', 'solid');
      const caution = slide(page).locator('.story-caution');
      await expect(caution).toHaveCSS('font-size', '18px');
      await expect(caution).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(caution).toHaveCSS('border-top-width', '0px');
      const cautionLabel = caution.getByText('주의', { exact: true });
      await expect(cautionLabel).toHaveCSS('font-weight', '750');
      const warningColor = await cautionLabel.evaluate(element => getComputedStyle(element).color);
      const surfaceColor = await surface.evaluate(element => getComputedStyle(element).backgroundColor);
      expect(contrast(warningColor, surfaceColor)).toBeGreaterThanOrEqual(4.5);
      await expectMinimumFont(slide(page));
      await expectNoHorizontalOverflow(page);

      await openP(page).click();
      await expect(pPanel(page)).toBeVisible();
      const panelColors = await pPanel(page).evaluate(element => {
        const style = getComputedStyle(element);
        return { ink: style.color, surface: style.backgroundColor, token: style.getPropertyValue('--story-ink').trim() };
      });
      const rgb = panelColors.ink.match(/\d+/g)?.map(value => Number(value).toString(16).padStart(2, '0')).join('');
      expect(panelColors.token).toBe(`#${rgb}`);
      expect(contrast(panelColors.ink, panelColors.surface)).toBeGreaterThanOrEqual(4.5);
      const headings = pPanel(page).locator('.story-explanation-body :is(h2, h3, h4)');
      await expect(headings).toHaveCount(3);
      for (const heading of await headings.all()) {
        await expect(heading).toHaveCSS('color', panelColors.ink);
        await expect(heading).toHaveCSS('margin-top', '8px');
      }
      await expectMinimumFont(pPanel(page));
      await expectNoHorizontalOverflow(page);
      if (width === 1920) {
        await openIndex(page).click();
        const rail = indexSlot(page).getByRole('navigation', { name: '학습 인덱스 레일' });
        await expect(rail).toBeVisible();
        await expectMinimumFont(rail);
        await expectNoHorizontalOverflow(page);
        await rail.getByRole('button', { name: '학습 인덱스 펼치기' }).click();
      } else {
        await modals(page).getByRole('button', { name: '학습 인덱스로 전환' }).click();
      }
      const panel = indexSlot(page).getByRole('navigation', { name: '학습 인덱스', exact: true });
      await expect(panel).toBeVisible();
      await panel.getByRole('button', { name: '모두 펼치기' }).click();
      await expect(panel.locator('.story-index-scene-content:visible')).toHaveCount(3);
      await expectMinimumFont(panel);
      await expectNoHorizontalOverflow(page);
    });
  }
}

type Mode = 'dock' | 'drawer' | 'rail' | null;
async function expectModes(page: Page, p: Mode, index: Mode) {
  if (p) await expect(pPanel(page)).toHaveAttribute('data-story-p', p);
  else await expect(pPanel(page)).not.toHaveAttribute('data-story-p', /.+/);
  if (index) await expect(indexSlot(page)).toHaveAttribute('data-story-index', index);
  else await expect(indexSlot(page)).not.toHaveAttribute('data-story-index', /.+/);
  await expect(modals(page)).toHaveCount(p === 'drawer' || index === 'drawer' ? 1 : 0);
  await expect(pPanel(page)).toHaveCount(1);
  await expect(indexSlot(page).locator('dialog[open]')).toHaveCount(index === 'dock' || index === 'drawer' ? 1 : 0);
}

async function setFrameWidth(page: Page, width: number) {
  const viewport = page.viewportSize()!;
  const gutter = viewport.width - (await bounds(frame(page))).width;
  await page.setViewportSize({ width: width + gutter, height: viewport.height });
  await expect.poll(async () => (await bounds(frame(page))).width).toBe(width);
}

type PanelPair = readonly [p: Mode, index: Mode];
const boundaries: readonly [width: number, p: Mode, index: Mode, pFirst: PanelPair, indexFirst: PanelPair][] = [
  [1567, 'drawer', 'drawer', [null, 'drawer'], ['drawer', null]],
  [1568, 'drawer', 'dock', [null, 'dock'], ['drawer', 'dock']],
  [1569, 'drawer', 'dock', [null, 'dock'], ['drawer', 'dock']],
  [1719, 'drawer', 'dock', [null, 'dock'], ['drawer', 'dock']],
  [1720, 'dock', 'dock', ['dock', 'drawer'], ['dock', 'drawer']],
  [1721, 'dock', 'dock', ['dock', 'drawer'], ['dock', 'drawer']],
  [1775, 'dock', 'dock', ['dock', 'drawer'], ['dock', 'drawer']],
  [1776, 'dock', 'dock', ['dock', 'rail'], ['dock', 'rail']],
  [1777, 'dock', 'dock', ['dock', 'rail'], ['dock', 'rail']],
  [2007, 'dock', 'dock', ['dock', 'rail'], ['dock', 'rail']],
  [2008, 'dock', 'dock', ['dock', 'dock'], ['dock', 'dock']],
  [2009, 'dock', 'dock', ['dock', 'dock'], ['dock', 'dock']],
];

async function expectDockGeometry(page: Page, p: Mode, index: Mode) {
  const pageFrame = await bounds(frame(page));
  const scene = await slide(page).evaluate(element => {
    const { left, right, width } = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      width,
      contentLeft: left + parseFloat(style.paddingLeft),
      contentRight: right - parseFloat(style.paddingRight),
      minimumGap: parseFloat(style.getPropertyValue('--story-gap')),
    };
  });
  const occupied = (p === 'dock' ? 440 : 0) + (index === 'dock' ? 288 : index === 'rail' ? 56 : 0);
  const contentWidth = scene.contentRight - scene.contentLeft;
  expect(contentWidth).toBe(Math.min(1328, pageFrame.width - occupied) - 48);
  expect(contentWidth).toBeGreaterThanOrEqual(1232);
  if (occupied > 0) expect(scene.width).toBeGreaterThanOrEqual(1280);
  expect(scene.minimumGap).toBe(12);
  if (p === 'dock') expect((await bounds(pPanel(page))).left - scene.contentRight).toBeGreaterThanOrEqual(scene.minimumGap);
  if (index === 'dock' || index === 'rail') {
    const panel = index === 'dock' ? indexSlot(page).locator('.story-index-dialog') : indexSlot(page).locator('.story-index-rail');
    expect(scene.contentLeft - (await bounds(panel)).right).toBeGreaterThanOrEqual(scene.minimumGap);
  }
}

for (const [width, p, index, pFirst, indexFirst] of boundaries) {
  test(`프레임 ${width}px: P · 인덱스 단독과 두 열림 순서`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(url);
    await setFrameWidth(page, width);
    await openP(page).click();
    await expectModes(page, p, null);
    await expectDockGeometry(page, p, null);
    if (p === 'drawer') await modals(page).getByRole('button', { name: '학습 인덱스로 전환' }).click();
    else await openIndex(page).click();
    await expectModes(page, ...pFirst);
    await expectDockGeometry(page, ...pFirst);
    await expectNoHorizontalOverflow(page);

    await page.goto(url);
    await expect.poll(async () => (await bounds(frame(page))).width).toBe(width);
    await openIndex(page).click();
    await expectModes(page, null, index);
    await expectDockGeometry(page, null, index);
    if (index === 'drawer') await modals(page).getByRole('button', { name: '설명 (P)로 전환' }).click();
    else await openP(page).click();
    await expectModes(page, ...indexFirst);
    await expectDockGeometry(page, ...indexFirst);
    await expectNoHorizontalOverflow(page);
  });
}

test('1920px에서 P와 인덱스 단독 및 P+레일의 내용 폭은 1280px이다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(url);
  await openIndex(page).click();
  await expectModes(page, null, 'dock');
  await expectDockGeometry(page, null, 'dock');
  expect((await bounds(figure(page))).width).toBe(1280);
  await indexSlot(page).getByRole('button', { name: '닫기' }).click();
  await openP(page).click();
  await expectModes(page, 'dock', null);
  await expectDockGeometry(page, 'dock', null);
  expect((await bounds(figure(page))).width).toBe(1280);
  await openIndex(page).click();
  await expectModes(page, 'dock', 'rail');
  await expectDockGeometry(page, 'dock', 'rail');
  expect((await bounds(figure(page))).width).toBe(1280);
  const scene = await bounds(slide(page));
  const railOpener = indexSlot(page).getByRole('button', { name: '학습 인덱스 펼치기' });
  await railOpener.click();
  await expect(modals(page)).toHaveCount(1);
  expect(await bounds(slide(page))).toEqual(scene);
  await page.keyboard.press('Escape');
  await expect(railOpener).toBeFocused();
  expect(await bounds(slide(page))).toEqual(scene);
});

test('서랍 전환, Esc와 닫기 버튼은 배경과 연 버튼을 복원한다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(url);
  const scene = await bounds(slide(page));
  const opener = bottom(page).getByRole('button', { name: '설명 보기 (P)' });
  await opener.click();
  await expectModes(page, 'drawer', null);
  const pHeading = pPanel(page).getByRole('heading', { name: '장면 설명' });
  await expect(pHeading).toBeFocused();
  await expect(pHeading).toHaveCSS('outline-style', 'none');
  await openIndex(page).evaluate(button => (button as HTMLElement).focus());
  await expect(openIndex(page)).not.toBeFocused();
  await modals(page).getByRole('button', { name: '학습 인덱스로 전환' }).click();
  await expectModes(page, null, 'drawer');
  const indexHeading = modals(page).getByRole('heading', { name: '학습 인덱스' });
  await expect(indexHeading).toBeFocused();
  await expect(indexHeading).toHaveCSS('outline-style', 'none');
  expect(await bounds(slide(page))).toEqual(scene);
  await page.keyboard.press('Escape');
  await expectModes(page, null, null);
  await expect(opener).toBeFocused();
  await openIndex(page).click();
  await expectModes(page, null, 'drawer');
  await modals(page).getByRole('button', { name: '닫기' }).click();
  await expectModes(page, null, null);
  await expect(openIndex(page)).toBeFocused();
});

test('resize 왕복에서 열린 패널과 포커스가 dock · 레일 · 서랍 사이를 이동한다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(url);
  await setFrameWidth(page, 2008);
  await openP(page).click();
  await openIndex(page).click();
  await expectModes(page, 'dock', 'dock');
  const scene = await bounds(slide(page));
  for (const [width, index] of [[1776, 'rail'], [1775, 'drawer'], [1776, 'rail'], [2008, 'dock']] as const) {
    await setFrameWidth(page, width);
    await expectModes(page, 'dock', index);
    await expectDockGeometry(page, 'dock', index);
  }
  expect(await bounds(slide(page))).toEqual(scene);
  await setFrameWidth(page, 1280);
  await expectModes(page, null, 'drawer');
  await expect(modals(page).getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
  await setFrameWidth(page, 2008);
  await expectModes(page, null, 'dock');
  await expect(indexSlot(page).getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
});

test('출처의 짧은 P 버튼은 줄 배치와 이웃 링크를 보존하는 44×44 실제 누름 영역을 갖는다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(url);
  const source = slide(page).locator('.story-source');
  const button = source.getByRole('button', { name: 'P', exact: true });
  await button.scrollIntoViewIfNeeded();
  const hitArea = await source.evaluate(element => {
    const p = element.querySelector('button')!;
    const link = element.querySelector('a')!;
    const box = p.getBoundingClientRect();
    const adjacent = link.getBoundingClientRect();
    const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const offsets = [-21.75, 0, 21.75];
    return {
      center,
      visibleWidth: box.width,
      visibleHeight: box.height,
      hits: offsets.flatMap(dx => offsets.map(dy => document.elementFromPoint(center.x + dx, center.y + dy) === p)),
      linkIsClickable: document.elementFromPoint(adjacent.x + 1, adjacent.y + adjacent.height / 2) === link,
      linkGap: adjacent.x - (center.x + 22),
    };
  });
  expect(hitArea.visibleWidth).toBeLessThan(44);
  expect(hitArea.visibleHeight).toBeLessThan(44);
  expect(hitArea.hits).toEqual(Array(9).fill(true));
  expect(hitArea.linkIsClickable).toBe(true);
  expect(hitArea.linkGap).toBeGreaterThanOrEqual(0);
  const layout = () => source.evaluate(element => [element, ...element.children]
    .map(child => child.getBoundingClientRect().toJSON()));
  const originalLayout = await layout();
  const override = await page.addStyleTag({ content: '.story-source > button::after { display: none; }' });
  expect(await layout()).toEqual(originalLayout);
  await override.evaluate(node => node.parentNode?.removeChild(node));
  await page.mouse.click(hitArea.center.x - 20, hitArea.center.y + 20);
  await expectModes(page, 'drawer', null);
  await modals(page).getByRole('button', { name: '닫기' }).click();
  await expect(button).toBeFocused();
});

test('장면을 옮기면 P가 닫히고 질문에 포커스가 간다. 마지막 아래에는 끝 링크가 있다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${url}?scene=2&theme=light`);
  const initialHeading = slide(page).getByRole('heading', { level: 1, name: '어느 표본이 더 긴가요?' });
  await expect(initialHeading).toBeFocused();
  await expect(initialHeading).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('Tab');
  const sourceButton = slide(page).getByRole('button', { name: 'P', exact: true });
  await expect(sourceButton).toBeFocused();
  await expect(sourceButton).toHaveCSS('outline-style', 'solid');
  await expect(sourceButton).toHaveCSS('outline-width', '3px');
  const nextButton = bottom(page).getByRole('button', { name: '다음: 정리 →', exact: true });
  const buttonStyle = (element: Element) => {
    const style = getComputedStyle(element);
    const properties = ['background-color', 'color', 'border-top-color', 'border-top-style', 'border-top-width',
      'border-top-left-radius', 'padding-block-start', 'padding-inline-start', 'font-size'];
    return properties.map(property => style.getPropertyValue(property));
  };
  const nextStyle = await nextButton.evaluate(buttonStyle);
  await openP(page).click();
  await expectModes(page, 'dock', null);
  await top(page).getByRole('button', { name: '다음 →' }).click();
  await expect(page).toHaveURL(/\?scene=3&theme=light$/);
  await expectModes(page, null, null);
  const finalHeading = slide(page).getByRole('heading', { level: 1, name: '비교한 결과를 어떻게 기록하나요?' });
  await expect(finalHeading).toBeFocused();
  await expect(finalHeading).toHaveCSS('outline-style', 'none');
  await expect(top(page).getByRole('button', { name: '다음 →' })).toBeDisabled();
  await expect(bottom(page).getByRole('button', { name: /다음/ })).toHaveCount(0);
  const action = bottom(page).getByRole('link', { name: '강의 소개로 →' });
  await expect(action).toHaveAttribute('href', `${url}?view=intro&theme=light`);
  expect(await action.evaluate(buttonStyle)).toEqual(nextStyle);
  await expect(action).toHaveCSS('min-height', '44px');
  await expect(action).toHaveCSS('text-decoration-line', 'none');
  await action.click();
  await expect(page).toHaveURL(/\?view=intro&theme=light$/);
  await expect(page.getByText('이 미션 스토리는 PC 화면에서 학습하는 것을 권장합니다.', { exact: true })).toHaveCount(1);
});

for (const [width, height] of [[1000, 720], [390, 844], [360, 800]]) {
  test(`${width}×${height}에서 가로 넘침 없이 서랍과 장면 이동이 동작한다`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await expectNoHorizontalOverflow(page);
    await openIndex(page).click();
    await expectModes(page, null, 'drawer');
    await expectNoHorizontalOverflow(page);
    await modals(page).getByRole('button', { name: '설명 (P)로 전환' }).click();
    await expectModes(page, 'drawer', null);
    await expectNoHorizontalOverflow(page);
    await page.keyboard.press('Escape');
    await expect(openIndex(page)).toBeFocused();
    await top(page).getByRole('button', { name: '다음 →' }).click();
    await expect(slide(page).getByRole('heading', { level: 1, name: '어느 표본이 더 긴가요?' })).toBeFocused();
    await expectNoHorizontalOverflow(page);
  });
}
