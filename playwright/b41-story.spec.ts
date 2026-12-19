import { expect, test, type Locator, type Page } from '@playwright/test';

const production = process.env.B32_PUBLIC_RELEASE === '1';
const root = production ? '/codyssey-mission-tech-glossary/' : '/';
const address = (route: string) => root + '#' + route;
const mission = '/missions/main-M07';
const story = mission + '/story';
const openScene = (page: Page, id: number) => page.goto(address(story) + '?scene=' + id);
const visual = (page: Page) => page.locator('[data-b41-visual]');
const lecture = (page: Page) => page.locator('[data-b41-scene]');
const navigation = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (위)' });
const bottomNavigation = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (아래)' });
const explanation = (page: Page) => page.locator('#story-explanation');
const indexPanel = (page: Page) => page.locator('#story-index-dialog');
const flow = (page: Page) => lecture(page).locator('.story-flow');
const slide = (page: Page) => lecture(page).locator('.story-slide');
const sourceButton = (page: Page) => lecture(page).locator('.story-source > button');
const position = (page: Page) => navigation(page).locator('[data-b41-position]');
const diagram = (page: Page) => visual(page).locator('[data-story-diagram]:visible, .b41v-svg:not(.b41v-aux, [data-story-diagram] *):visible');
const commandPlay = (page: Page) => page.getByRole('button', { name: '▶ 명령 전달 보기' });
const materials = (page: Page) => page.getByRole('navigation', { name: '미션 학습 메뉴' }).locator('summary');
const themeSelector = (page: Page) => page.getByRole('combobox', { name: '강의 화면 테마' });
const autoplay = (page: Page) => page.getByRole('button', { name: '▶ 재생', exact: true });
const nextStep = (page: Page) => page.getByRole('button', { name: '한 단계', exact: true });

const titles = new Map([
  [1, 'Linux 서버 준비'], [2, 'SSH 원격 접속 환경 구성'], [3, '방화벽 설정'],
  [4, '사용자와 그룹 구성'], [5, '디렉터리 접근 권한 설정'],
  [6, '환경변수를 이용한 프로그램 실행 환경 설정'], [7, '제공 Agent 실행과 시작 점검'],
  [8, 'Bash 점검 스크립트 monitor.sh 작성'], [9, '장애와 경고 판정'],
  [10, '점검 결과 기록'], [11, 'cron을 이용한 자동 점검'],
  [12, 'logrotate를 이용한 로그 관리'], [13, '완성된 서버 운영 환경'],
]);
const parts = ['A 환경 구축', 'B 실행', 'C 모니터링 개발', 'D 자동화'];
const staticScenes = [2, 4, 6];

async function verifyNoNestedBorders(panel: Locator) {
  const nested = await panel.evaluate(root => {
    const elements = [root, ...root.querySelectorAll('*')].filter(element => {
      if (!element.getClientRects().length || element.matches(
        'button, select, a, svg, svg *, [data-status="fail"], [data-status="warning"]',
      )) return false;
      const style = getComputedStyle(element);
      return ['Top', 'Right', 'Bottom', 'Left'].filter(side => {
        const width = style.getPropertyValue('border-' + side.toLowerCase() + '-width');
        const line = style.getPropertyValue('border-' + side.toLowerCase() + '-style');
        const color = style.getPropertyValue('border-' + side.toLowerCase() + '-color');
        return parseFloat(width) > 0 && !['none', 'hidden'].includes(line) &&
          !['transparent', 'rgba(0, 0, 0, 0)'].includes(color);
      }).length > 1;
    });
    return elements.flatMap(element => elements.filter(parent => parent !== element && parent.contains(element))
      .map(parent => [parent.className, element.className]));
  });
  expect(nested).toEqual([]);
}

async function verifyLayout(page: Page) {
  const layout = await page.locator('.b41v-intro, .b41v-story').evaluate(root => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    root: root.scrollWidth,
    controls: [...root.querySelectorAll('.story-top-nav button, .story-top-nav a, .story-bottom-nav button, .story-bottom-nav a, .b41v-controls button, .b41v-recap-links a')].flatMap(control => {
      const { width, height, left, right } = control.getBoundingClientRect();
      return height > 0 && (height < 43.9 || width < 43.9 || left < 0 || right > document.documentElement.clientWidth + 1)
        ? [control.getAttribute('aria-label') ?? control.textContent?.trim()] : [];
    }),
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.root).toBeLessThanOrEqual(layout.viewport);
  expect(layout.controls).toEqual([]);
}

async function measureContrast(page: Page) {
  return page.locator('.b41v-story').evaluate(root => {
    const visible = (element: Element) => element.getClientRects().length > 0;
    function luminance(color: string) {
      const [r, g, b] = (color.match(/[\d.]+/g) ?? []).map(Number).map(channel => {
        const v = channel / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return r * .2126 + g * .7152 + b * .0722;
    }
    function ratio(foreground: string, background: string) {
      const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (lighter + .05) / (darker + .05);
    }
    function background(element: Element | null): string {
      for (let node = element; node; node = node.parentElement) {
        const color = getComputedStyle(node).backgroundColor;
        if (color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') return color;
      }
      throw new Error('Background is unresolved');
    }
    const text = [...root.querySelectorAll('.story-lead, .story-source, .story-caution, .story-next, .b41v-recap h2, .b41v-recap h3')]
      .filter(visible).map(node => ratio(getComputedStyle(node).color, background(node)));
    const controls = [...root.querySelectorAll('button, .story-bottom-nav > a, .b41v-nav')]
      .filter(node => visible(node) && !node.matches(':disabled')).flatMap(node => {
        const css = getComputedStyle(node);
        const parent = background(node.parentElement);
        if (parseFloat(css.borderTopWidth) > 0 && css.borderTopColor !== 'rgba(0, 0, 0, 0)') {
          if (node.matches('.b41v-seg button[aria-pressed="true"]')) return [];
          return [Math.min(ratio(css.borderTopColor, background(node)), ratio(css.borderTopColor, parent))];
        }
        return node.matches('.b41v-action:not(.b41v-action-secondary)') ? [ratio(background(node), parent)] : [];
      });
    return { body: Math.min(...text), boundary: Math.min(...controls) };
  });
}

async function verifyRoleSizes(page: Page) {
  const violations = await page.locator('.b41v-story').evaluate(root => {
    const svgRoles = [['.u-result', 26], ['.u-key', 21], ['.u-code-key', 20], ['.u-sub', 17], ['.u-evidence', 16], ['.u-meta', 15]] as const;
    const roles = [
      ['h1', 34], ['.story-lead, .story-caution, .story-next', 18],
      ['.story-role-result', 26], ['.story-role-key', 21], ['.story-role-code-key', 20], ['.story-role-sub', 17],
      ['.story-role-evidence', 16], ['.story-role-meta, .story-source', 15],
      ['.story-output', 18], ['.story-top-nav button, .story-bottom-nav button, .b41v-controls button', 16],
    ] as const;
    const containers = root.querySelectorAll('.story-slide, .story-dock-panel[open], .story-index-rail');
    const findings: { text: string; size: number; minimum: number }[] = [];
    for (const container of containers) {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const label = node.parentElement;
        if (!label || !node.textContent?.trim() || label.closest('.b41v-sr-only')) continue;
        range.selectNodeContents(node);
        if (!range.getClientRects().length) continue;
        const font = parseFloat(getComputedStyle(label).fontSize);
        const svg = label instanceof SVGGraphicsElement ? label : null;
        const matrix = svg?.getScreenCTM();
        const size = font * (matrix ? Math.hypot(matrix.c, matrix.d) : 1);
        const minimum = svg
          ? svgRoles.find(([selector]) => label.closest(selector))?.[1] ?? 15
          : roles.find(([selector]) => label.matches(selector))?.[1] ?? 15;
        if (size + 0.01 < minimum) findings.push({ text: node.textContent.trim(), size, minimum });
      }
    }
    return findings;
  });
  expect(violations).toEqual([]);
}

async function verifySvgBounds(page: Page) {
  const violations = await visual(page).locator('.b41v-svg:visible').evaluateAll(svgs => svgs.flatMap(svg => {
    const bounds = svg.getBoundingClientRect();
    return Array.from(svg.querySelectorAll('text, tspan')).flatMap(label => {
      const rect = label.getBoundingClientRect();
      return label.textContent?.trim() && label.getClientRects().length && (
        rect.left < bounds.left - 1 || rect.right > bounds.right + 1 ||
        rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1
      ) ? [label.textContent.trim()] : [];
    });
  }));
  expect(violations).toEqual([]);
}

test.describe('B4-1 story behavior and visual regression', () => {
  test.skip(production, 'The full scene behavior and viewport/theme matrix runs on the standard dev server. The public build runs the route smoke tests.');

  test('shows the S5 outline and preserves keyboard and URL navigation', async ({ page }) => {
    await page.goto(address(story));
    const cards = page.getByRole('navigation', { name: 'Scene 목차' });
    await expect(cards.getByRole('listitem')).toHaveCount(13);
    await expect(cards.getByRole('link')).toHaveCount(13);
    await expect(page.getByText('이 미션 스토리는 PC 화면에서 학습하는 것을 권장합니다.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Linux 서버 운영 환경 구축과 자동 점검');
    await expect(page.getByText('기존 요구사항 정합성 문서와 수행 내역서 기준, 과제 원문 전체는 확인하지 못함')).toBeVisible();
    const introLists = page.locator('.b41v-orientation > ol');
    await expect(introLists.nth(0).getByRole('listitem')).toHaveCount(13);
    await expect(introLists.nth(1).getByRole('listitem')).toHaveCount(4);
    const columns = cards.getByRole('heading', { level: 3 });
    await expect(columns).toHaveCount(5);
    await expect(columns.last()).toHaveText('전체 정리');
    await expect(page.locator('.b41v-orientation > p')).toHaveCount(3);
    expect(await columns.evaluateAll(nodes => [...new Set(nodes.map(node => node.getBoundingClientRect().top))])).toHaveLength(1);
    for (const [index, link] of (await cards.getByRole('link').all()).entries()) {
      await expect(link).toHaveAttribute('href', '#' + story + '?scene=' + (index + 1));
    }
    await expect(cards.getByText('원고만 — 파일럿 범위 밖', { exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();
    await expect(navigation(page).getByRole('button', { name: '← 이전' })).toBeDisabled();
    await expect(flow(page).getByText('A 환경 구축', { exact: true })).toHaveAttribute('aria-current', 'step');
    await page.keyboard.press('ArrowRight');
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '2');
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();
    await page.reload();
    await expect(position(page)).toHaveText('장면 2 / 13');
    await page.goBack();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await page.goForward();
    await expect(position(page)).toHaveText('장면 2 / 13');
    await page.keyboard.press('ArrowLeft');
    await expect(position(page)).toHaveText('장면 1 / 13');
    await openScene(page, 6);
    for (const id of ['7', '8']) {
      await navigation(page).getByRole('button', { name: '다음 →' }).click();
      await expect(lecture(page)).toHaveAttribute('data-b41-scene', id);
    }
    for (const id of ['7', '6']) {
      await navigation(page).getByRole('button', { name: '← 이전' }).click();
      await expect(lecture(page)).toHaveAttribute('data-b41-scene', id);
    }
    await openScene(page, 12);
    await navigation(page).getByRole('button', { name: '다음 →' }).click();
    await expect(position(page)).toHaveText('장면 13 / 13');
    await bottomNavigation(page).getByRole('link', { name: '강의 소개로 →' }).click();
    await expect(cards).toBeVisible();
    await expect(lecture(page)).toHaveCount(0);
  });

  test('uses a clean Dark default and persists Light across reloads and intro', async ({ page }) => {
    await page.goto(address(story));
    await expect(page.locator('[data-presentation-theme]')).toHaveCount(0);
    await openScene(page, 3);
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'dark');
    await materials(page).click();
    await expect(themeSelector(page)).toHaveValue('dark');
    await themeSelector(page).selectOption('light');
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
    await page.reload();
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
    await navigation(page).getByRole('link', { name: '강의 소개 보기' }).click();
    await expect(page.locator('[data-presentation-theme]')).toHaveCount(0);
    await openScene(page, 9);
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
  });

  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]]) {
    test.describe(width + '×' + height, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 600 });
      const desktop = width >= 1280;

      for (const theme of ['dark', 'light']) {
        test(theme + ' fits scenes 1–13 in default, changed and panel states', async ({ page }, testInfo) => {
          test.setTimeout(180_000);
          await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
          for (const id of titles.keys()) {
            await openScene(page, id);
            // This matrix starts each scene unpinned. The O12 persistence test uses its own session.
            const wasPinned = await page.evaluate(() => {
              const key = 'b41-story-learning-index';
              if (sessionStorage.getItem(key) !== 'open') return false;
              sessionStorage.removeItem(key);
              return true;
            });
            if (wasPinned) await page.reload();
            await expect(visual(page)).toHaveAttribute('data-b41-visual', String(id));
            await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', theme);
            const heading = lecture(page).getByRole('heading', { level: 1 });
            await expect(heading).toHaveText(titles.get(id)!);
            await expect(heading).toBeFocused();
            await expect(position(page)).toHaveText(`장면 ${id} / 13`);
            for (const part of [...parts, '전체 정리']) {
              await expect(flow(page).getByText(part, { exact: true })).toBeVisible();
            }
            await expect(flow(page).locator('[aria-current="step"]')).toHaveText(
              id === 13 ? '전체 정리' : parts[id <= 5 ? 0 : id <= 7 ? 1 : id <= 10 ? 2 : 3]);
            await expect(lecture(page).locator('.story-caution'))
              .toHaveCount([2, 3, 4, 6, 7, 8, 10, 12].includes(id) ? 1 : 0);
            await expect(lecture(page).locator('.story-next')).toHaveCount(id === 13 ? 0 : 1);
            const contentWidth = await slide(page).evaluate(element => parseFloat(getComputedStyle(element).width) -
              parseFloat(getComputedStyle(element).paddingLeft) - parseFloat(getComputedStyle(element).paddingRight));
            expect(contentWidth >= 1000).toBe(desktop);
            if (!desktop && ![6, 11, 12].includes(id)) {
              await expect(visual(page).locator('.b41v-svg:visible').first()).toHaveAttribute('viewBox', /^0 0 328 /);
            } else {
              if (desktop && ![6, 7, 11, 12].includes(id)) await expect(visual(page).locator('.b41v-svg:visible').first()).toHaveAttribute('viewBox', /^0 0 1280 /);
              await expect(visual(page).locator('.b41v-narrow:visible')).toHaveCount(0);
            }
            if (staticScenes.includes(id)) await expect(visual(page).getByRole('button')).toHaveCount(0);
            const question = (await heading.boundingBox())!;
            const message = (await lecture(page).locator('.story-lead').boundingBox())!;
            const drawing = (await visual(page).boundingBox())!;
            expect(question.y + question.height).toBeLessThanOrEqual(message.y);
            expect(message.y + message.height).toBeLessThan(drawing.y);
            if (desktop) expect(drawing.y).toBeLessThan(height);

            const contrast = await measureContrast(page);
            expect(contrast.body).toBeGreaterThanOrEqual(4.5);
            expect(contrast.boundary).toBeGreaterThanOrEqual(3);
            await expect(sourceButton(page)).toBeVisible();
            await expect(explanation(page)).not.toBeVisible();
            await expect(indexPanel(page)).not.toBeVisible();
            const indexTrigger = navigation(page).getByRole('button', { name: '학습 인덱스', exact: true });
            await expect(indexTrigger).toHaveAttribute('aria-expanded', 'false');
            for (const image of await visual(page).getByRole('img').all()) await expect(image).toHaveAccessibleName(/.+/);
            // Full-page capture overrides the device size; with P and the rail both open the shared dock
            // re-measures under that override and closes P, so that state is captured at viewport size.
            const capture = async (state: string, fullPage = true) => {
              await page.evaluate(() => document.fonts.ready.then(() => true));
              await verifyLayout(page);
              await verifyNoNestedBorders(visual(page));
              if (desktop) {
                await verifyRoleSizes(page);
                await verifySvgBounds(page);
              }
              await testInfo.attach('scene-' + id + '-' + width + '-' + theme + '-' + state, {
                body: await page.screenshot({ fullPage, animations: 'disabled' }),
                contentType: 'image/png',
              });
            };
            await capture('initial');
            if (id === 1) {
              await page.getByRole('group', { name: '파트 보기' }).getByRole('button', { name: 'B 실행' }).click();
              await nextStep(page).click();
              await nextStep(page).click();
            } else if (id === 3) {
              await page.getByRole('button', { name: '15034', exact: true }).click();
              await page.getByRole('button', { name: '중지', exact: true }).click();
            } else if (id === 5) {
              const testAccount = page.getByRole('button', { name: 'agent-test', exact: true });
              if (width < 600) await testAccount.tap();
              else await testAccount.click();
            } else if (id === 7) {
              await page.getByRole('button', { name: /파일 — 과제 설명/ }).click();
              await nextStep(page).click();
              await nextStep(page).click();
            } else if (id === 8) {
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
            } else if (id === 9) {
              await page.getByRole('button', { name: 'CPU 20.04%', exact: true }).click();
              await page.getByRole('button', { name: 'Agent 종료로 장애 감지 시험', exact: true }).click();
            } else if (id === 10) {
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
              await expect(diagram(page).locator('[data-log-bracket]')).toHaveCount(3);
            } else if (id === 11) {
              await visual(page).getByText('기록이 남지 않는 경우 · 보조 시험', { exact: true }).click();
              await page.getByRole('button', { name: '기록 실패', exact: true }).click();
            } else if (id === 12) {
              await page.getByRole('button', { name: '운영 환경 b4-lab' }).click();
            } else if (id === 13) {
              await page.getByRole('button', { name: '③', exact: true }).click();
            }
            if (!staticScenes.includes(id)) await capture('changed');

            await indexTrigger.click();
            await expect(indexPanel(page)).toBeVisible();
            await expect(indexPanel(page).locator('[aria-current="page"]')).toContainText(titles.get(id)!);
            await capture('index');
            if (await indexPanel(page).evaluate(element => element.matches(':modal'))) {
              await indexPanel(page).getByRole('button', { name: '설명 (P)로 전환' }).click();
              await expect(indexPanel(page)).not.toBeVisible();
              await expect(explanation(page)).toBeVisible();
              await capture('p');
              await explanation(page).getByRole('button', { name: '닫기', exact: true }).click();
            } else {
              const indexSlot = page.locator('#story-index');
              const rail = page.getByRole('navigation', { name: '학습 인덱스 레일' });
              const closeIndex = indexPanel(page).getByRole('button', { name: '닫기', exact: true });
              const closeP = explanation(page).getByRole('button', { name: '닫기', exact: true });

              await expect(indexSlot).toHaveAttribute('data-story-index', 'dock');
              await closeIndex.click();
              await expect(indexPanel(page)).not.toBeVisible();
              await expect(indexTrigger).toHaveAttribute('aria-expanded', 'false');

              await navigation(page).getByRole('button', { name: '설명 (P)', exact: true }).click();
              await expect(explanation(page)).toHaveAttribute('data-story-p', 'dock');
              await expect(explanation(page)).toBeVisible();
              await capture('p');
              await indexTrigger.click();
              await expect(indexSlot).toHaveAttribute('data-story-index', 'rail');
              await expect(indexTrigger).toHaveAttribute('aria-expanded', 'true');
              await expect(rail).toBeVisible();
              await expect(indexPanel(page)).not.toBeVisible();
              await expect(explanation(page)).toBeVisible();
              await capture('p-index', false);

              // Closing P restores the still-open index from rail to dock.
              await closeP.click();
              await expect(explanation(page)).not.toBeVisible();
              await expect(indexSlot).toHaveAttribute('data-story-index', 'dock');
              await expect(indexPanel(page)).toBeVisible();
              await closeIndex.click();
            }
            await expect(explanation(page)).not.toBeVisible();
            await expect(indexPanel(page)).not.toBeVisible();
            await expect(indexTrigger).toHaveAttribute('aria-expanded', 'false');
          }
        });
      }
    });
  }

  test('plays, pauses, restarts and steps through the command path', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 1);
    const views = page.getByRole('group', { name: '파트 보기' });
    await expect(views.getByRole('button')).toHaveCount(5);
    await expect(diagram(page).locator('[data-server-step].later')).toHaveCount(11);
    for (const part of parts) {
      await views.getByRole('button', { name: part, exact: true }).click();
      await expect(diagram(page).locator('[data-zone-active="true"]')).toHaveAttribute('data-zone', part[0]);
    }
    await views.getByRole('button', { name: '전체', exact: true }).click();
    await expect(diagram(page).locator('[data-zone-active="true"]')).toHaveCount(4);
    const drawing = visual(page).locator('[data-command-step]');
    await expect(drawing).toHaveAttribute('data-command-step', '0');
    await commandPlay(page).click();
    await page.clock.runFor(900);
    await expect(visual(page).getByRole('status')).toContainText('터미널에서 명령을 입력');
    await page.getByRole('button', { name: /일시정지/ }).click();
    await page.clock.runFor(1800);
    await expect(drawing).toHaveAttribute('data-command-step', '1');
    await page.getByRole('button', { name: /재개/ }).click();
    await page.clock.runFor(900);
    await expect(visual(page).getByRole('status')).toContainText('sudo');
    await page.clock.runFor(900);
    await expect(visual(page).getByRole('status')).toContainText('Mac 터미널 화면으로 돌아옵니다.');
    await expect(nextStep(page)).toBeDisabled();
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(drawing).toHaveAttribute('data-command-step', '0');

    await commandPlay(page).click();
    await page.clock.runFor(900);
    await page.getByRole('group', { name: '파트 보기' }).getByRole('button', { name: 'B 실행' }).click();
    await page.clock.runFor(1800);
    await expect(drawing).toHaveAttribute('data-command-step', '0');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(commandPlay(page)).toBeDisabled();
    await nextStep(page).press('Enter');
    await page.clock.runFor(2400);
    await expect(drawing).toHaveAttribute('data-command-step', '1');
  });

  test('exercises all connection cases with evidence and no SSH login result', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await openScene(page, 3);
    const agentGroup = page.getByRole('group', { name: 'Agent 상태' });
    const running = agentGroup.getByRole('button', { name: '실행 중' });
    const stopped = agentGroup.getByRole('button', { name: '중지' });
    for (const [port, agent, tcp, reach, basis] of [
      ['20022', null, '연결됨', '4', '실측 S1·S2'],
      ['15034', 'running', '연결됨', '3', '회귀 기록'],
      ['15034', 'stopped', '연결 거부', '2', '회귀 기록'],
      ['15035', null, '연결 실패', '1', '실측 S2'],
      ['22', null, '연결 실패', '1', '실측 S2'],
    ] as const) {
      await page.getByRole('button', { name: port, exact: true }).press('Enter');
      if (agent) {
        const active = agent === 'running' ? running : stopped;
        await active.click();
        await expect(active).toHaveAttribute('aria-pressed', 'true');
      } else {
        await expect(agentGroup).toHaveAccessibleDescription(/STEP 6 이후.*15034번 포트에만/);
        for (const button of [running, stopped]) {
          await expect(button).toBeDisabled();
          await expect(button).toHaveAttribute('aria-pressed', 'false');
        }
      }
      await expect(visual(page).locator('[data-reach]')).toHaveAttribute('data-reach', reach);
      await expect(diagram(page)).toContainText(tcp);
      await expect(diagram(page)).toContainText(basis);
      await expect(diagram(page).getByText('시험 안 함', { exact: true })).toHaveCount(2);
      await expect(diagram(page).getByText('OpenSSH_9.6p1', { exact: false })).toHaveCount(port === '20022' ? 1 : 0);
      if (port === '20022') await expect(visual(page).getByRole('status')).toContainText('로그인 성공을 뜻하지는 않습니다.');
      if (reach === '1') {
        await expect(diagram(page)).toContainText('확인 안 함');
        await expect(visual(page).getByRole('status')).toContainText('방화벽 차단 판단 = 해석');
      }
    }
  });

  test('connects the provided Agent, installed files, file permissions and execution environment', async ({ page }) => {
    await page.goto(address(story));
    await expect(page.locator('.b41v-intro-flow')).toContainText('교육기관 제공');
    await expect(page.locator('.b41v-intro-flow')).toContainText('monitor.sh 직접 개발');
    await expect(page.locator('.b41v-intro-verify')).toContainText('구축 완료 이후');
    await expect(page.getByRole('link', { name: '수행 내역서 ↗' })).toHaveAttribute('href', /b4-1-final-evidence\.md$/);
    await openScene(page, 4);
    const rights = visual(page).getByRole('region', { name: 'monitor.sh 파일 권한' });
    await expect(rights.getByRole('row').nth(1)).toContainText('agent-dev');
    await expect(rights.getByRole('row').nth(1).getByRole('cell')).toHaveText(['✓ 가능', '✓ 가능', '✓ 가능']);
    await expect(rights.getByRole('row').nth(2).getByRole('cell')).toHaveText(['✓ 가능', '✕ 불가', '✓ 가능']);
    await expect(rights.getByRole('row').nth(3).getByRole('cell')).toHaveText(['✕ 불가', '✕ 불가', '✕ 불가']);
    await openScene(page, 5);
    const tree = visual(page).getByRole('region', { name: 'Ubuntu 설치 환경의 파일 배치' });
    for (const label of ['agent-app-linux-x86', 'monitor.sh', 'upload_files/', 'api_keys/', 'secret.key', '/etc/default/agent-app', 'agent_app.log', 'monitor.log']) {
      await expect(tree.getByText(label, { exact: true })).toBeVisible();
    }
    await openScene(page, 6);
    await expect(visual(page).locator('.b41v-env-file')).toContainText('AGENT_KEY_PATH');
    await expect(visual(page).locator('.b41v-env-file')).toContainText('/opt/agent-app/api_keys');
    await expect(visual(page).locator('.b41v-env-branches')).toContainText('환경변수 상속');
    await expect(visual(page).locator('.b41v-env-branches')).toContainText('설정 파일 직접 읽기');
    await openScene(page, 7);
    await expect(visual(page).locator('.b41v-lifetime')).toContainText('시작 점검 1회');
    await expect(visual(page).locator('.b41v-lifetime')).toContainText('종료할 때까지');
    await openScene(page, 8);
    await expect(visual(page).locator('.b41v-lifetime-compare')).toContainText('한 차례 점검 → 기록 → 종료');
    const order = visual(page).locator('.b41v-execution-order li');
    await expect(order.nth(5)).toHaveText('기록');
    await expect(order.nth(6)).toHaveText('최종 판정·종료 코드');
    await openScene(page, 10);
    const examples = visual(page).locator('.b41v-record-samples');
    await expect(examples).toContainText('PID:336754');
    await expect(examples).toContainText('PID:N/A');
    await expect(visual(page).locator('.b41v-record-compare')).toContainText('이해용 예시');
  });

  test('keeps nonselected accounts readable and recalculates folder access', async ({ page }) => {
    await openScene(page, 5);
    for (const [account, core] of [['agent-admin', 'rw'], ['agent-dev', 'rw'], ['agent-test', 'denied']]) {
      await page.getByRole('button', { name: account, exact: true }).press('Enter');
      await expect(diagram(page).locator('[data-account].quiet')).toHaveCount(2);
      await expect(diagram(page).locator('[data-account].quiet').first()).toHaveCSS('opacity', '1');
      for (const [index, permission] of ['rw', core, core].entries()) {
        await expect(diagram(page).locator('[data-folder="' + index + '"]')).toHaveAttribute('data-access', permission);
      }
    }
  });

  test('aggregates real checks and follows the two questions', async ({ page }) => {
    await openScene(page, 8);
    const verdict = visual(page).locator('[data-verdict]');
    await expect(verdict).toHaveAttribute('data-verdict', 'v3');
    await expect(diagram(page)).toContainText('PID 180046 · 180047');
    await expect(diagram(page)).toContainText('포트 사용 프로세스 PID 180047');
    await expect(visual(page).getByRole('status')).toContainText('HEALTHY · exit 0 · 실측 S6-A');
    await expect(diagram(page)).toContainText('fail=0 pending=0 error=0');
    await page.getByRole('button', { name: '종료 후' }).click();
    await expect(verdict).toHaveAttribute('data-verdict', 'v1');
    await expect(diagram(page)).toContainText('찾은 PID 없음');
    await expect(diagram(page)).toContainText('15034 LISTEN 없음');
    await expect(visual(page).getByRole('status')).toContainText('UNHEALTHY · exit 1 · 실측 S6-B');
    await expect(diagram(page)).toContainText('fail=2 pending=0 error=0');
    await expect(diagram(page)).toContainText('MONITOR_ERROR');
  });

  test('pauses and resumes boot and reveals a failure only at step two', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 7);
    const svg = diagram(page);
    const consoleOutput = visual(page).locator('[data-boot-console]:visible');
    const result = visual(page).getByRole('status');
    await expect(svg.locator('[data-boot-stage][data-status="pass"]')).toHaveCount(5);
    await expect(result).toContainText('Agent READY · 0.0.0.0:15034 LISTEN');
    await expect(consoleOutput).toContainText('Checking User Account');
    await expect(consoleOutput).toContainText('All Boot Checks Passed!');
    await autoplay(page).click();
    await expect(visual(page).locator('[data-boot-step]')).toHaveAttribute('data-boot-step', '0');
    await page.clock.runFor(900);
    await page.getByRole('button', { name: /일시정지/ }).click();
    await page.clock.runFor(2400);
    await expect(svg.locator('[data-status="pass"]')).toHaveCount(1);
    await expect(result).not.toContainText('Agent READY');
    await page.getByRole('button', { name: /재개/ }).click();
    for (let passes = 2; passes <= 5; passes++) {
      await page.clock.runFor(900);
      await expect(svg.locator('[data-status="pass"]')).toHaveCount(passes);
      if (passes < 5) await expect(result).not.toContainText('Agent READY');
    }
    await expect(result).toContainText('Agent READY · 0.0.0.0:15034 LISTEN');
    await page.getByRole('button', { name: /파일 — 과제 설명/ }).click();
    await expect(consoleOutput).toContainText('대기');
    await expect(consoleOutput).not.toContainText('Key Path Mismatch');
    await nextStep(page).click();
    await expect(consoleOutput).toContainText('Checking User Account');
    await expect(consoleOutput).not.toContainText(/FAIL|Key Path Mismatch/);
    await nextStep(page).click();
    await expect(svg.locator('[data-status="fail"]')).toHaveAttribute('data-boot-stage', '2');
    await expect(svg.locator('[data-status="skipped"]')).toHaveCount(3);
    await expect(result).toContainText('READY·LISTEN에 도달 못 함');
    await expect(consoleOutput).toContainText('Key Path Mismatch');
    await expect(nextStep(page)).toBeDisabled();
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(svg.locator('[data-status="waiting"]')).toHaveCount(5);
  });

  test('keeps measured resources, trial inputs and combination evidence distinct', async ({ page }) => {
    await openScene(page, 9);
    const result = diagram(page).locator('[data-warning-result]');
    const agent = page.getByRole('group', { name: 'Agent 상태' });
    for (const [condition, resultText, source, metric, reading] of [
      ['기준 이내', '', '실측 S6-A', 'cpu', '4.2% (실측 S6-A)'],
      ['MEM 10.0%', '', '해석', 'memory', '10.0% (시험 입력 S7-C)'],
      ['MEM 11.0%', ' + WARNING', '해석', 'memory', '11.0% (시험 입력 S7-C)'],
      ['CPU 20.04%', ' + WARNING', '해석', 'cpu', '20.0% (시험 입력 S7-D)'],
      ['UFW 꺼짐', ' + WARNING', '회귀 기록', 'firewall', 'inactive (회귀 기록)'],
    ]) {
      await page.getByRole('button', { name: condition, exact: true }).click();
      await agent.getByRole('button', { name: '정상 실행 상태', exact: true }).click();
      await expect(result).toContainText('HEALTHY · exit 0' + resultText);
      await expect(result).toContainText(source);
      await expect(diagram(page).locator('[data-warning-metric="' + metric + '"]')).toContainText(reading);
      if (condition === 'CPU 20.04%') await expect(diagram(page).locator('[data-boundary]')).toContainText('실제 20.04% · 표시 20.0%');
      if (condition === 'MEM 10.0%') await expect(diagram(page).locator('[data-boundary]')).toContainText('→ OK');
      await agent.getByRole('button', { name: 'Agent 종료로 장애 감지 시험' }).click();
      await expect(result).toContainText('UNHEALTHY · exit 1' + resultText);
      await expect(result).toContainText(condition === '기준 이내' ? '실측 S6-B' : '해석');
      await expect(diagram(page).locator('[data-warning-metric="disk"]')).toContainText('0.2% (실측 S6-B)');
      if (condition === '기준 이내') {
        await expect(diagram(page).locator('[data-warning-metric="cpu"]')).toContainText('0.0% (실측 S6-B)');
        await expect(diagram(page).locator('[data-warning-metric="memory"]')).toContainText('3.3% (실측 S6-B)');
      }
    }
  });

  test('shows two measured console excerpts and draws brackets to the current log text', async ({ page }) => {
    await openScene(page, 10);
    await expect(diagram(page)).toContainText('스크롤백에는 보이지만');
    await expect(diagram(page)).toContainText('저장 안 하면 영구 기록 아님');
    const fields = () => diagram(page).locator('[data-log-field]');
    const verifyBrackets = async () => {
      await page.evaluate(async () => { await document.fonts.ready; });
      await expect(diagram(page).locator('[data-log-bracket]')).toHaveCount(3);
      await expect.poll(() => diagram(page).evaluate(node => {
        return [...node.querySelectorAll('[data-log-field]')].map((field, index) => {
          const bracket = node.querySelector('[data-log-bracket="' + index + '"]')!;
          if (field instanceof SVGGraphicsElement && bracket instanceof SVGGraphicsElement) {
            const fieldBox = field.getBBox();
            const bracketBox = bracket.getBBox();
            return Math.abs(fieldBox.x + 1 - bracketBox.x) < 0.1 &&
              Math.abs(fieldBox.width - 2 - bracketBox.width) < 0.1;
          }
          const fieldBox = field.getBoundingClientRect();
          const bracketBox = bracket.getBoundingClientRect();
          return Math.abs(fieldBox.left - bracketBox.left) < 1 && fieldBox.right <= bracketBox.right + 1 &&
            bracketBox.top >= fieldBox.bottom - 2 && getComputedStyle(bracket).borderTopStyle === 'solid';
        });
      })).toEqual([true, true, true]);
    };
    for (const [agent, basis, time, pid, resource, exit, cpu] of [
      ['실행 중', 'S6-A', '[2026-11-18 16:20:45]', 'PID:180047', 'CPU:4.2% MEM:4.0% DISK_USED:0.2%', 0, '4.2%'],
      ['종료 후', 'S6-B', '[2026-11-18 16:25:33]', 'PID:N/A', 'CPU:0.0% MEM:3.3% DISK_USED:0.2%', 1, '0.0%'],
    ] as const) {
      await page.getByRole('button', { name: agent, exact: true }).click();
      await expect(fields()).toHaveText([time, pid, resource]);
      await expect(diagram(page).locator('[data-console-excerpt]')).toContainText('CPU usage=' + cpu);
      await expect(visual(page).getByRole('status')).toContainText('실측 ' + basis);
      await expect(diagram(page)).toContainText('MONITOR_EXIT=' + exit);
      await verifyBrackets();
    }
    for (const width of [390, 360, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(fields().nth(1)).toHaveText('PID:N/A');
      await verifyBrackets();
    }
  });

  test('shows the complete cron timeline before playback and highlights each minute', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 11);
    const step = visual(page).locator('[data-cron-step]');
    const timeline = visual(page).locator('.b41v-cron-table');
    const play = page.getByRole('button', { name: '▶ 1분씩 재생' });
    await expect(step).toHaveAttribute('data-cron-step', '4');
    await expect(timeline.locator('[data-cron-row="4"]')).toHaveText(['PID:숫자+1줄', 'PID:숫자+1줄', 'PID:N/A+1줄', 'PID:N/A+1줄']);
    await expect(timeline.locator('[data-cron-row="3"]')).toHaveText(['정상 · exit 0', '정상 · exit 0', '장애 · exit 1', '장애 · exit 1']);
    await expect(visual(page)).toContainText('총 4줄 누적');
    await play.click();
    await expect(step).toHaveAttribute('data-cron-step', '0');
    await page.clock.runFor(900);
    await expect(step).toHaveAttribute('data-cron-step', '1');
    await page.getByRole('button', { name: /일시정지/ }).click();
    await page.clock.runFor(2000);
    await expect(step).toHaveAttribute('data-cron-step', '1');
    await page.getByRole('button', { name: /재개/ }).click();
    await page.clock.runFor(900);
    await expect(step).toHaveAttribute('data-cron-step', '2');
    await expect(timeline.locator('[data-cron-row="4"]')).toHaveCount(4);
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(step).toHaveAttribute('data-cron-step', '0');
  });

  test('distinguishes cron simulation, measured logs and the three exceptional cases with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 7);
    await expect(autoplay(page)).toBeDisabled();
    await expect(diagram(page).locator('[data-boot-outcome]')).toHaveAttribute('data-boot-outcome', 'ready');
    await page.getByRole('button', { name: '초기화' }).click();
    await nextStep(page).press('Enter');
    await expect(diagram(page).locator('[data-status="pass"]')).toHaveCount(1);
    await openScene(page, 11);
    await expect(page.getByRole('button', { name: '▶ 1분씩 재생' })).toBeDisabled();
    await expect(visual(page)).toContainText('이해용 예시');
    await expect(visual(page)).toContainText('이번 구성에서 cron은 종료 코드를 기록하지 않음');
    await visual(page).getByText('실제 검증 기록 · S9 (18:26~18:31)', { exact: true }).click();
    for (const time of ['18:29:02', '18:30:02', '18:31:03']) {
      await expect(visual(page).getByText(new RegExp('2026-11-18 ' + time))).toContainText('PID:N/A');
    }
    await visual(page).getByText('기록이 남지 않는 경우 · 보조 시험', { exact: true }).click();
    for (const [scenario, exit, basis] of [
      ['기록 전 멈춤', 'exit 2', '회귀 기록'],
      ['기록 실패', 'exit 2', 'Agent가 없으면 exit 1'],
      ['cron 미실행', '반환할 종료 코드 없음', '해석'],
    ] as const) {
      await page.getByRole('button', { name: scenario, exact: true }).click();
      const result = visual(page).locator('[data-cron-result]');
      await expect(result).toContainText('+0줄');
      await expect(result).toContainText(exit);
      await expect(result).toContainText(basis);
    }
    await expect(visual(page).locator('[data-cron-result]')).toContainText('journal CRON … CMD 없음');
    await page.getByRole('button', { name: '초기화' }).click();
    await nextStep(page).press('Enter');
    await expect(visual(page).locator('[data-cron-step]')).toHaveAttribute('data-cron-step', '1');
  });

  test('fills archives from an empty log and deletes the oldest batch on the tenth rotation', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 12);
    const fill = visual(page).locator('[data-rotation-fill]:visible');
    const stepButton = page.getByRole('button', { name: '한 단계', exact: true });
    await expect(fill).toHaveAttribute('data-fill-step', '0');
    await expect(fill.locator('[data-fill-batch]')).toHaveCount(1);
    await expect(fill.locator('[data-fill-files]')).toHaveText('1개');
    await stepButton.click();
    await expect(fill.locator('[data-fill-slot="0"]')).toHaveAttribute('data-filled', 'true');
    await stepButton.click();
    await expect(fill.locator('[data-fill-slot="1"]')).toHaveAttribute('data-fill-batch', '1');
    await expect(fill.locator('[data-fill-slot="0"]')).toHaveAttribute('data-fill-batch', '2');
    await page.getByRole('button', { name: '▶ 재개' }).click();
    for (let step = 3; step <= 18; step++) {
      await page.clock.runFor(900);
      await expect(fill).toHaveAttribute('data-fill-step', String(step));
    }
    await expect(fill.locator('[data-fill-files]')).toHaveText('10개');
    await expect(fill.locator('[data-fill-deleted]')).toHaveCount(0);
    for (let step = 19; step <= 20; step++) {
      await page.clock.runFor(900);
      await expect(fill).toHaveAttribute('data-fill-step', String(step));
    }
    await expect(fill.locator('[data-fill-deleted]')).toHaveAttribute('data-fill-deleted', '1');
    await expect(fill.locator('[data-fill-slot="9"]')).toHaveAttribute('data-fill-batch', '2');
    await expect(fill.locator('[data-fill-files]')).toHaveText('10개');
    await expect(stepButton).toBeDisabled();
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(fill).toHaveAttribute('data-fill-step', '0');
  });

  test('shows file movements and the inclusive rotation boundary, with separate operating evidence', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 12);
    const area = visual(page);
    const operation = area.locator('[data-rotation-operation]:visible');
    const comparison = area.locator('[data-rotation-comparison]:visible');
    const under = page.getByRole('button', { name: '9 MiB 미만', exact: true });
    const boundary = page.getByRole('button', { name: '9 MiB 이상', exact: true });
    await expect(area.locator('[data-rotation-fill]:visible')).toBeVisible();
    await expect(under).toBeDisabled();
    await page.getByRole('button', { name: '한 번 순환', exact: true }).click();
    await expect(comparison).toBeVisible();
    await expect(diagram(page)).toContainText('타이머가 아닌 직접 실행');
    for (const [button, bytes, rotates] of [[under, '9,437,183 B', false], [boundary, '9,437,184 B', true]] as const) {
      await button.click();
      await expect(area.getByRole('status')).toContainText(bytes);
      await expect(comparison.locator('[data-rotation-before]')).toHaveCount(10);
      await expect(comparison.locator('[data-rotation-after]')).toHaveCount(10);
      await expect(comparison.locator('[data-rotation-deleted]')).toHaveCount(rotates ? 1 : 0);
      await expect(comparison.locator('[data-rotation-after="0"]')).toContainText(rotates ? '0 B' : 'monitor.log');
      for (let index = 0; index < 9; index++) {
        const pair = comparison.locator('.b41v-rotation-pair').nth(index);
        await expect(pair.locator('[data-rotation-after]')).toHaveAttribute('data-rotation-after', String(rotates ? index + 1 : index));
      }
    }
    await page.getByRole('button', { name: '▶ 순환 재생' }).click();
    await page.clock.runFor(900);
    await expect(comparison.locator('.b41v-rotation-pair[data-moving="true"] [data-rotation-before]')).toHaveAttribute('data-rotation-before', '9');
    await page.clock.runFor(900);
    await expect(comparison.locator('.b41v-rotation-pair[data-moving="true"] [data-rotation-before]')).toHaveAttribute('data-rotation-before', '8');
    await page.getByRole('button', { name: '운영 환경 b4-lab' }).click();
    await expect(comparison).toHaveCount(0);
    await expect(operation).toBeVisible();
    await expect(operation).toContainText('173,897 B');
    await expect(operation).toContainText('logrotate -d');
    await expect(operation).toContainText('log does not need rotating');
    await expect(under).toBeDisabled();
    await expect(boundary).toBeDisabled();
  });

  test('highlights the four recap choices and links each prompt to its scenes', async ({ page }) => {
    await openScene(page, 13);
    const graph = diagram(page);
    await expect(graph.locator('[data-server-step].carry')).toHaveCount(11);
    await expect(graph.locator('[data-server-step] .tick')).toHaveCount(11);
    await expect(graph.locator('[data-highlighted]')).toHaveCount(0);
    const topics = [
      ['①', [2, 3, 4, 5]], ['②', [6, 7]], ['③', [8, 9, 10]], ['④', [11, 12]],
    ] as const;
    for (const [index, [mark, sceneIds]] of topics.entries()) {
      await page.getByRole('button', { name: mark, exact: true }).click();
      await expect(graph.locator('[data-highlighted]')).toHaveCount(sceneIds.length);
      expect(await graph.locator('[data-highlighted]').evaluateAll(nodes => nodes.map(node => Number(node.getAttribute('data-server-step')))))
        .toEqual(sceneIds.map(id => id - 1));
      const topic = visual(page).locator('[data-recap-topic="' + (index + 1) + '"]');
      await expect(topic.getByRole('heading')).toBeVisible();
      await expect(topic.getByRole('link')).toHaveCount(sceneIds.length);
      for (const id of sceneIds) {
        await expect(topic.getByRole('link', { name: '← 장면 ' + id, exact: true })).toHaveAttribute('href', '#' + story + '?scene=' + id);
      }
    }
    await page.getByRole('button', { name: '전체', exact: true }).click();
    await expect(graph.locator('[data-highlighted]')).toHaveCount(0);
    await visual(page).getByRole('link', { name: '← 장면 7', exact: true }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '7');
  });

  test('shares the STEP coordinates between the first and last scenes', async ({ page }) => {
    const viewports = [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800], [390, 844, true]] as const;
    for (const [width, height, reduced] of viewports) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const slots = () => diagram(page).locator('[data-server-step] > rect').evaluateAll(rects =>
        rects.map(rect => ['x', 'y', 'width', 'height'].map(key => rect.getAttribute(key))));
      await openScene(page, 1);
      await expect(diagram(page).locator('[data-server-step].later')).toHaveCount(11);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const before = await slots();
      const first = (await diagram(page).boundingBox())!;
      await openScene(page, 13);
      await expect(diagram(page).locator('[data-server-step].carry')).toHaveCount(11);
      expect(await slots()).toEqual(before);
      const last = (await diagram(page).boundingBox())!;
      for (const key of ['width', 'height'] as const) {
        expect(Math.abs(first[key] - last[key]), key + ' at ' + width).toBeLessThan(1);
      }
      const topics = visual(page).locator('[data-recap-topic]');
      expect((await topics.first().boundingBox())!.y).toBeGreaterThanOrEqual(last.y + last.height);
      expect(await topics.evaluateAll(nodes => new Set(nodes.map(node => node.getBoundingClientRect().left)).size))
        .toBe(width >= 1280 ? 4 : width >= 1000 ? 2 : 1);
    }
  });

  test('keeps the SSH and port-owner labels inside their cards without overlap', async ({ page }) => {
    for (const width of [1920, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [scene, count] of [[2, 3], [8, 1]]) {
        await openScene(page, scene);
        const cards = diagram(page).locator('[data-text-card]');
        await expect(cards).toHaveCount(count);
        await page.evaluate(() => document.fonts.ready.then(() => true));
        const problems = await cards.evaluateAll(nodes => nodes.flatMap(card => {
          const bounds = card.querySelector('rect')!.getBoundingClientRect();
          const labels = Array.from(card.querySelectorAll('text')).map(text => text.getBoundingClientRect());
          const overflows = labels.some(label => label.left < bounds.left || label.right > bounds.right ||
            label.top < bounds.top || label.bottom > bounds.bottom);
          const overlaps = labels.some((label, index) => labels.slice(index + 1).some(other =>
            Math.min(label.right, other.right) - Math.max(label.left, other.left) > 1 &&
            Math.min(label.bottom, other.bottom) - Math.max(label.top, other.top) > 1));
          const needsBottomClearance = card.matches('[data-text-card="default-port"], [data-text-card="ordinary-account"]');
          const rect = card.querySelector<SVGGraphicsElement>('rect')!.getBBox();
          const bottom = Math.max(...Array.from(card.querySelectorAll<SVGGraphicsElement>('text'), text => {
            const box = text.getBBox();
            return box.y + box.height;
          }));
          const tooClose = needsBottomClearance && rect.y + rect.height - bottom < 8;
          return overflows || overlaps || tooClose ? [card.getAttribute('data-text-card')] : [];
        }));
        expect(problems).toEqual([]);
      }
    }
  });

  test('closes P and focuses the heading when moving from the index or story controls', async ({ page }) => {
    await page.setViewportSize({ width: 2304, height: 1080 });
    await openScene(page, 8);
    const p = navigation(page).getByRole('button', { name: '설명 (P)', exact: true });
    await p.click();
    await expect(explanation(page).getByText('교육생이 직접 작성하는 스크립트', { exact: true })).toHaveJSProperty('tagName', 'B');
    await expect(explanation(page).getByRole('heading', { level: 2 })).toBeFocused();
    await navigation(page).getByRole('button', { name: '학습 인덱스', exact: true }).click();
    await expect(indexPanel(page)).toBeVisible();
    await expect(explanation(page)).toBeVisible();
    await indexPanel(page).getByRole('link', { name: 'STEP 8 · 장애와 경고 판정' }).click();
    await expect(page).toHaveURL(address(story) + '?scene=9');
    await expect(explanation(page)).not.toBeVisible();
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();

    await p.click();
    await bottomNavigation(page).getByRole('button', { name: /점검 결과 기록/ }).click();
    await expect(page).toHaveURL(address(story) + '?scene=10');
    await expect(explanation(page)).not.toBeVisible();
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();
  });

  test('persists the pinned index only in the current tab session', async ({ page, context }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openScene(page, 5);
    const trigger = navigation(page).getByRole('button', { name: '학습 인덱스', exact: true });
    await trigger.click();
    await expect(indexPanel(page)).toBeVisible();
    const key = 'b41-story-learning-index';
    expect(await page.evaluate(storageKey => ({
      local: localStorage.getItem(storageKey), session: sessionStorage.getItem(storageKey),
    }), key)).toEqual({ local: null, session: 'open' });
    await page.reload();
    await expect(indexPanel(page)).toBeVisible();
    await navigation(page).getByRole('button', { name: '다음 →' }).click();
    await expect(indexPanel(page)).toBeVisible();
    await expect(indexPanel(page).locator('[aria-current="page"]')).toHaveText('STEP 5 · 환경변수를 이용한 프로그램 실행 환경 설정');

    const newTab = await context.newPage();
    try {
      await newTab.setViewportSize({ width: 1920, height: 1080 });
      await openScene(newTab, 5);
      await expect(indexPanel(newTab)).not.toBeVisible();
      expect(await newTab.evaluate(storageKey => sessionStorage.getItem(storageKey), key)).toBeNull();
    } finally {
      await newTab.close();
    }

    await indexPanel(page).getByRole('button', { name: '닫기', exact: true }).click();
    await page.reload();
    await expect(indexPanel(page)).not.toBeVisible();
  });

  test('keeps a 44px square hit area on the source P button when the line wraps beside a link', async ({ page }) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await openScene(page, 6);
      const button = sourceButton(page);
      await button.evaluate(element => {
        const source = element.parentElement!;
        const adjacent = document.createElement('a');
        adjacent.href = '#';
        adjacent.textContent = '인접 출처';
        adjacent.dataset.testSourceNeighbor = '';
        source.insertBefore(adjacent, element);
        source.style.maxWidth = '16rem';
        source.scrollIntoView({ block: 'center' });
      });
      const hit = await button.evaluate(element => {
        const rect = element.getBoundingClientRect();
        const adjacent = element.parentElement!.querySelector('a[data-test-source-neighbor]')!;
        const linkRect = adjacent.getBoundingClientRect();
        const x = rect.x + rect.width / 2;
        const y = rect.y + rect.height / 2;
        const offsets = [-21, 0, 21];
        const points = offsets.flatMap(horizontal => offsets.map(vertical => [x + horizontal, y + vertical]));
        const hits = points.map(([px, py]) => {
          const neighboring = px >= linkRect.left && px <= linkRect.right && py >= linkRect.top && py <= linkRect.bottom;
          return document.elementFromPoint(px, py) === (neighboring ? adjacent : element);
        });
        const pseudo = getComputedStyle(element, '::after');
        return {
          hits, x, y, measuredWidth: parseFloat(pseudo.width), measuredHeight: parseFloat(pseudo.height),
          neighborWorks: document.elementFromPoint(linkRect.x + linkRect.width / 2, linkRect.y + linkRect.height / 2) === adjacent,
          wrapped: element.parentElement!.getBoundingClientRect().height > rect.height * 2,
        };
      });
      expect(hit.measuredWidth).toBeGreaterThanOrEqual(44);
      expect(hit.measuredHeight).toBeGreaterThanOrEqual(44);
      expect(hit.hits.every(Boolean)).toBe(true);
      expect(hit.neighborWorks).toBe(true);
      expect(hit.wrapped).toBe(true);
      await page.mouse.click(hit.x, hit.y + 21);
      await expect(explanation(page)).toBeVisible();
      await explanation(page).getByRole('button', { name: '닫기', exact: true }).click();
      await button.evaluate(element => {
        const source = element.parentElement!;
        source.querySelector('[data-test-source-neighbor]')?.remove();
        source.style.removeProperty('max-width');
      });
    }
  });

  test('switches the SVG at a content width of 1000px', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 850 });
    await openScene(page, 5);
    const contentWidth = () => visual(page).evaluate(element => element.getBoundingClientRect().width);
    const extraWidth = 1100 - await contentWidth();
    await page.setViewportSize({ width: Math.ceil(999 + extraWidth), height: 850 });
    expect(await contentWidth()).toBeLessThan(1000);
    await expect(diagram(page)).toHaveAttribute('viewBox', /^0 0 328 /);
    await page.setViewportSize({ width: Math.ceil(1000 + extraWidth), height: 850 });
    expect(await contentWidth()).toBeGreaterThanOrEqual(1000);
    await expect(diagram(page)).toHaveAttribute('viewBox', /^0 0 1280 /);
  });

  test('does not inherit B4-2 styling after the B4-2 lazy chunk is loaded', async ({ page, context }) => {
    const afterB42 = await context.newPage();
    try {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await afterB42.setViewportSize({ width, height: 900 });
        // A real B4-2 lecture screen (not the intro) so B4-2 lecture CSS is loaded before B4-1 renders.
        await afterB42.goto(address('/missions/main-M08/story') + '?screen=4-4');
        await expect(afterB42.locator('.b42v-story [data-b42-visual="4-4"]')).toBeVisible();
        for (const id of [5, 7, 9]) {
          await openScene(page, id);
          await openScene(afterB42, id);
          await page.evaluate(() => document.fonts.ready.then(() => true));
          await afterB42.evaluate(() => document.fonts.ready.then(() => true));
          const image = (target: Page) => visual(target).screenshot({ animations: 'disabled' });
          expect(await image(afterB42)).toEqual(await image(page));
        }
      }
    } finally {
      await afterB42.close();
    }
  });

  test('keeps evidence URLs pinned and B3-2 available', async ({ page }) => {
    for (const id of titles.keys()) {
      await openScene(page, id);
      const evidence = explanation(page);
      await sourceButton(page).click();
      await expect(evidence.getByRole('heading', { name: '출처와 근거 전문' })).toBeVisible();
      const links = await evidence.getByRole('link').evaluateAll(elements => elements.map(link => link.getAttribute('href')));
      expect(links.length).toBeGreaterThan(0);
      expect(links.every(link => link?.includes('github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/76571114afaa03983cab33016fa9b5d047e1a6e2/'))).toBe(true);
      if (id === 12) {
        expect(links.some(link => link?.includes('docs/b4-1-log-rotation.md#L186-L203'))).toBe(true);
      }
      if (id === 11) {
        expect(links.some(link => link?.includes('docs/b4-1-monitor.md'))).toBe(true);
        expect(links.some(link => link?.includes('docs/b4-1-cron.md'))).toBe(true);
      }
    }
    await page.goto('/#/missions/main-M06/story');
    await expect(page.locator('.b32-v07')).toBeVisible();
  });
});

test.describe('B4-1 public route', () => {
  const retiredTerms = /pilot|파일럿|__preview|b41-p1/i;
  const introHeading = 'B4-1 — Linux 서버 운영 환경 구축과 자동 점검';

  test('follows the mission and lecture links, keeps scene bookmarks and remembers Light', async ({ page }) => {
    await page.goto(address('/missions'));
    const card = page.locator('[data-mission="main-m07"]');
    await expect(card.locator('.mission-material-badges')).toHaveText('미션 스토리개념지도'); // C3: concept map added
    await card.getByRole('link', { name: '미션 살펴보기 →' }).click();
    await expect(page).toHaveURL(address(mission));
    const detail = page.locator('.mission-learning-page');
    await expect(detail.locator('.mission-learning-question')).toContainText('관리자가 계속 지켜보지 않아도, Linux 서버는 어떻게 안전하게 실행되고 스스로 상태를 점검해 기록할까?');
    const storyCard = detail.locator('[data-material="story"]');
    await expect(storyCard.getByRole('heading')).toHaveText('Linux 서버 운영 환경 구축과 자동 점검');
    // C3: the concept map is now provided; the guide is still unavailable.
    const conceptCard = detail.locator('[data-material="concepts"]');
    await expect(conceptCard.getByRole('heading')).toHaveText('서버 운영 기술의 역할과 관계');
    await expect(conceptCard.getByRole('link')).toHaveAttribute('href', '#/missions/main-M07/story/concepts');
    for (const [kind, title] of [['guide', '학습가이드']]) {
      const unavailable = detail.locator(`[data-material="${kind}"]`);
      await expect(unavailable.getByRole('heading')).toHaveText(title);
      await expect(unavailable.getByText('준비 중 · 미제공')).toBeVisible();
      await expect(unavailable.getByRole('link')).toHaveCount(0);
    }
    await expect(detail).not.toContainText(retiredTerms, { useInnerText: true });
    const storyLink = storyCard.getByRole('link', { name: '미션 스토리 시작 →' });
    await expect(storyLink).toHaveAttribute('href', '#' + story);
    await storyLink.click();
    const intro = page.getByRole('heading', { name: introHeading, level: 1 });
    await expect(page).toHaveURL(address(story));
    await expect(intro).toBeVisible();
    await expect(page.locator('body')).not.toContainText(retiredTerms, { useInnerText: true });
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    await expect(page).toHaveURL(address(story) + '?scene=1');
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    const surface = page.locator('[data-presentation-theme]');
    await expect(surface).toHaveAttribute('data-presentation-theme', 'dark');
    await expect(page.locator('body')).not.toContainText(retiredTerms, { useInnerText: true });
    await navigation(page).getByRole('button', { name: '다음 →' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '2');
    await navigation(page).getByRole('button', { name: '← 이전' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');

    await openScene(page, 7);
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '7');
    await materials(page).click();
    await expect(themeSelector(page)).toHaveValue('dark');
    await themeSelector(page).selectOption('light');
    await expect(surface).toHaveAttribute('data-presentation-theme', 'light');
    await page.reload();
    await expect(page).toHaveURL(address(story) + '?scene=7');
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '7');
    await expect(surface).toHaveAttribute('data-presentation-theme', 'light');

    await openScene(page, 13);
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '13');
    await bottomNavigation(page).getByRole('link', { name: '강의 소개로 →' }).click();
    await expect(page).toHaveURL(address(story));
    await expect(intro).toBeVisible();
    const back = page.getByRole('link', { name: /B4-1 미션 소개로 돌아가기/ });
    await expect(back).toHaveText('← 미션');
    await back.click();
    await expect(page).toHaveURL(address(mission));
    await expect(storyLink).toBeVisible();
    await page.getByRole('link', { name: '← 미션 학습', exact: true }).click();
    await expect(page).toHaveURL(address('/missions'));
    await expect(card).toBeVisible();
  });

  test('returns from a concept-linked glossary entry to the map and original story scene', async ({ page }) => {
    const mapAddress = story + '/concepts?scene=2';
    await page.goto(address('/terms/ssh?b41-map=scene%3D2'));
    const returnBar = page.getByRole('navigation', { name: 'B4-1 학습으로 복귀' });
    await expect(returnBar.getByRole('link', { name: /B4-1 개념지도로 돌아가기/ })).toHaveAttribute('href', '#' + mapAddress);
    await returnBar.getByRole('link', { name: /스토리의 이전 화면으로 돌아가기/ }).click();
    await expect(page).toHaveURL(address(story) + '?scene=2');
    await expect(lecture(page).getByRole('heading', { level: 1 })).toHaveText(titles.get(2)!);

    await page.goto(address('/terms/ssh?b41-map=scene%3D2'));
    await returnBar.getByRole('link', { name: /B4-1 개념지도로 돌아가기/ }).click();
    await expect(page).toHaveURL(address(mapAddress));
  });

  test('opens the intro and first scene at 390×844 without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(address(story));
    await expect(page.getByRole('heading', { name: introHeading, level: 1 })).toBeVisible();
    const horizontalOverflow = () => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
    await page.evaluate(() => document.fonts.ready.then(() => true));
    expect(await horizontalOverflow()).toBe(0);
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await expect(visual(page)).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    expect(await horizontalOverflow()).toBe(0);
  });

  test('returns the missing-page notice for the retired URL and keeps existing story URLs', async ({ page }) => {
    await page.goto(address('/__preview/b41-p1?scene=3'));
    await expect(page.getByText('존재하지 않는 페이지입니다.', { exact: true })).toBeVisible();
    await expect(page.locator('.b41v-intro, .b41v-story')).toHaveCount(0);
    for (const [route, content] of [
      ['/missions/main-M03/story', '.b21-service-page .mission-story-overview'],
      ['/missions/main-M05/story-map', '.mission-story-overview'],
      ['/missions/main-M06/story', '.b32-v07.v07-hub'],
      ['/missions/main-M11/story', '.b61-story-overview'],
    ]) {
      await page.goto(address(route));
      await expect(page.locator(content)).toBeVisible();
    }
  });
});
