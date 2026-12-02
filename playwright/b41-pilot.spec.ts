import { expect, test, type Locator, type Page } from '@playwright/test';

const pilotMode = process.env.B41_PILOT === '1';
const production = process.env.B32_PUBLIC_RELEASE === '1';
const preview = '/#/__preview/b41-p1';
const openScene = (page: Page, id: number) => page.goto(preview + '?scene=' + id);
const visual = (page: Page) => page.locator('[data-b41-visual]');
const lecture = (page: Page) => page.locator('[data-b41-scene]');
const navigation = (page: Page) => page.getByRole('navigation', { name: '장면 위치와 이동' });
const position = (page: Page) => navigation(page).locator('[data-b41-position]');
const diagram = (page: Page) => visual(page).locator('.b41-diagram:visible');
const commandPlay = (page: Page) => page.getByRole('button', { name: '▶ 명령 전달 보기' });
const materials = (page: Page) => page.getByRole('navigation', { name: '미션 학습 메뉴' }).locator('summary');
const themeSelector = (page: Page) => page.getByRole('combobox', { name: '강의 화면 테마' });
const value = (page: Page, name: string) => visual(page).locator('[data-b41-value="' + name + '"]');
const autoplay = (page: Page) => page.getByRole('button', { name: '▶ 재생', exact: true });
const nextStep = (page: Page) => page.getByRole('button', { name: '한 단계', exact: true });

const titles = new Map([
  [1, '서버의 위치'], [2, '들어오는 길'], [3, '열 수 있는 폴더'], [4, 'Agent의 출발 점검'],
  [5, '살아 있다는 판정'], [6, '경고와 장애'], [7, '기록 한 줄'], [8, '매분 실행'], [9, '기록 정리'],
]);
const initialValues: Record<number, string[]> = {
  9: ['rotation-check', 'rotation-size', 'rotation-result', 'rotation-evidence'],
};

async function verifySources(panel: Locator, expected: string[]) {
  const values = await panel.evaluate(root => [...root.querySelectorAll<HTMLElement>('[data-b41-value]')].map(node => {
    const source = document.getElementById(node.getAttribute('aria-describedby') ?? '');
    return {
      name: node.dataset.b41Value!,
      checked: !!node.textContent?.trim() && !!source?.hasAttribute('data-b41-source') &&
        !!source.textContent?.trim() && root.contains(source) && source.getClientRects().length !== 0,
    };
  }));
  expect(values.map(entry => entry.name).sort()).toEqual([...expected].sort());
  expect(values.filter(entry => !entry.checked)).toEqual([]);
  const labels = (await panel.locator('.b41-source-line [data-b41-source]').allTextContents()).map(label => label.trim());
  expect(labels).toEqual([...new Set(labels)]);
  for (const label of labels) {
    expect(label).toMatch(/^(시뮬레이션|실측|시험 입력|회귀 기록|개념|설정|해석)( S\d+(?:-[A-Z])?(?:·S\d+(?:-[A-Z])?)*)?$|^설정\(monitor\.sh\)$/);
  }
}

async function verifyNoNestedBorders(panel: Locator) {
  const nested = await panel.evaluate(root => {
    const elements = [root, ...root.querySelectorAll('*')].filter(element => {
      if (!element.getClientRects().length || element.matches(
        'button, select, a, svg, svg *, .b41-relation, [data-status="fail"], [data-status="warning"]',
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
  const layout = await page.locator('.b41-pilot').evaluate(root => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    root: root.scrollWidth,
    controls: [...root.querySelectorAll('button, select, summary, a')].flatMap(control => {
      const { width, height, left, right } = control.getBoundingClientRect();
      return height > 0 && (height < 44 || width < 44 || left < 0 || right > document.documentElement.clientWidth + 1)
        ? [control.getAttribute('aria-label') ?? control.textContent?.trim()] : [];
    }),
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.root).toBeLessThanOrEqual(layout.viewport);
  expect(layout.controls).toEqual([]);
}

async function measureContrast(page: Page) {
  return page.locator('.b41-lecture').evaluate(root => {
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
    const text = [...root.querySelectorAll('.b41-message, .b41-source p, .b41-source-line, .b41-note, .b41-field small, [data-b41-value]')]
      .filter(visible).map(node => ratio(getComputedStyle(node).color, background(node)));
    const controls = [...root.querySelectorAll('button, select, .b41-nav, .b41-evidence summary, .learning-focus-nav :is(summary, a)')]
      .filter(node => visible(node) && !node.matches(':disabled')).flatMap(node => {
        const css = getComputedStyle(node);
        const parent = background(node.parentElement);
        if (parseFloat(css.borderTopWidth) > 0 && css.borderTopColor !== 'rgba(0, 0, 0, 0)') {
          return [Math.min(ratio(css.borderTopColor, background(node)), ratio(css.borderTopColor, parent))];
        }
        return node.matches('.b41-action:not(.b41-action-secondary)') ? [ratio(background(node), parent)] : [];
      });
    return { body: Math.min(...text), boundary: Math.min(...controls) };
  });
}

async function verifySvgLabels(page: Page) {
  await expect(diagram(page)).toHaveCount(1);
  const labels = await diagram(page).evaluate(node => {
    const svg = node as SVGSVGElement;
    const bounds = svg.getBoundingClientRect();
    return [...svg.querySelectorAll<SVGTextContentElement>('text, tspan')]
      .filter(label => label.textContent?.trim() && label.getClientRects().length && !label.closest('.sub'))
      .map(label => {
        const matrix = label.getScreenCTM()!;
        const rect = label.getBoundingClientRect();
        return {
          text: label.textContent!.trim(),
          size: parseFloat(getComputedStyle(label).fontSize) * Math.hypot(matrix.c, matrix.d),
          inside: rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
            rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1,
        };
      });
  });
  expect(labels.length).toBeGreaterThan(0);
  expect(labels.filter(label => label.size < 14 || !label.inside)).toEqual([]);
  return Math.min(...labels.map(label => label.size));
}

test.describe('B4-1 S3 private pilot, bundles A–C', () => {
  test.skip(!pilotMode || production, 'Use B41_PILOT=1 for the loopback preview.');

  test('keeps ten slots and preserves keyboard and URL navigation', async ({ page }) => {
    await page.goto(preview);
    const cards = page.getByRole('navigation', { name: 'Scene 목차' });
    await expect(cards.getByRole('listitem')).toHaveCount(10);
    await expect(cards.getByRole('link')).toHaveCount(9);
    await expect(cards.getByText('원고만 — 파일럿 범위 밖', { exact: true })).toHaveCount(1);
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await expect(lecture(page).getByRole('heading', { level: 1 })).not.toBeFocused();
    await expect(navigation(page).getByRole('button', { name: /이전 장면/ })).toBeDisabled();
    await expect(navigation(page).getByText('A 안전한 바탕', { exact: true })).toHaveAttribute('aria-current', 'step');
    await navigation(page).getByRole('link', { name: /다음 장면/ }).press('Enter');
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '2');
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();
    await page.reload();
    await expect(position(page)).toHaveText('장면 2 / 10 · 들어오는 길');
    await page.goBack();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await openScene(page, 6);
    for (const id of ['7', '8']) {
      await navigation(page).getByRole('link', { name: /다음 장면/ }).click();
      await expect(lecture(page)).toHaveAttribute('data-b41-scene', id);
    }
    for (const id of ['7', '6']) {
      await navigation(page).getByRole('link', { name: /이전 장면/ }).click();
      await expect(lecture(page)).toHaveAttribute('data-b41-scene', id);
    }
    await openScene(page, 10);
    await expect(cards).toBeVisible();
    await expect(lecture(page)).toHaveCount(0);
  });

  test('uses a clean Dark default and persists Light across reloads and intro', async ({ page }) => {
    await page.goto(preview);
    await expect(page.locator('[data-presentation-theme]')).toHaveCount(0);
    await openScene(page, 2);
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'dark');
    await materials(page).click();
    await expect(themeSelector(page)).toHaveValue('dark');
    await themeSelector(page).selectOption('light');
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
    await page.reload();
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
    await materials(page).click();
    await page.getByRole('link', { name: '강의 소개 보기' }).click();
    await expect(page.locator('[data-presentation-theme]')).toHaveCount(0);
    await openScene(page, 6);
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
  });

  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]]) {
    test.describe(width + '×' + height, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 600 });

      for (const theme of ['dark', 'light']) {
        test(theme + ' fits scenes 1–8, preserves readable labels and captures both states', async ({ page }, testInfo) => {
          test.setTimeout(120_000);
          await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
          for (const id of [1, 2, 3, 4, 5, 6, 7, 8]) {
            await openScene(page, id);
            await expect(visual(page)).toHaveAttribute('data-b41-visual', String(id));
            await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', theme);
            await expect(position(page)).toContainText(titles.get(id)!);
            await expect(position(page)).toBeVisible();
            await expect(lecture(page).getByRole('heading', { level: 1 })).not.toBeFocused();
            const sceneTitle = lecture(page).locator('[data-b41-title]:visible');
            await expect(sceneTitle).toHaveCount(1);
            await expect(sceneTitle).toHaveText(titles.get(id)!);
            const otherHeadings = await lecture(page).locator('h2:visible,h3:visible,h4:visible,h5:visible,h6:visible,[role="heading"]:visible').allTextContents();
            expect(otherHeadings.map(text => text.trim())).not.toContain(titles.get(id)!);
            if (id === 1 && width === 360) {
              await expect(lecture(page).locator('.b41-message code')).toHaveCSS('white-space', 'nowrap');
            }
            for (const act of ['A 안전한 바탕', 'B 실행과 판정', 'C 사람 없이 계속']) {
              await expect(navigation(page).getByText(act, { exact: true })).toBeVisible();
            }
            await expect(diagram(page)).toHaveAttribute('viewBox', new RegExp(width < 600 ? '^0 0 328 ' : '^0 0 1800 '));
            const question = (await lecture(page).getByRole('heading', { level: 1 }).boundingBox())!;
            const message = (await lecture(page).locator('.b41-message').boundingBox())!;
            const drawing = (await diagram(page).boundingBox())!;
            expect(question.y + question.height).toBeLessThanOrEqual(message.y);
            expect(message.y + message.height).toBeLessThan(drawing.y);
            expect(drawing.y).toBeLessThan(height);

            if (width <= 1279 || height <= 800) await expect(diagram(page).locator('.sub:visible')).toHaveCount(0);
            const contrast = await measureContrast(page);
            expect(contrast.body).toBeGreaterThanOrEqual(4.5);
            expect(contrast.boundary).toBeGreaterThanOrEqual(3);
            await expect(lecture(page).locator('.b41-source p')).toContainText(id === 6 ? '6강 구조도 1' : /실측/);
            await expect(lecture(page).locator('.b41-evidence')).not.toHaveAttribute('open', '');
            await expect(visual(page).getByRole('img')).toHaveAccessibleName(/.+/);
            const capture = async (state: string) => {
              await verifyLayout(page);
              await verifyNoNestedBorders(visual(page));
              const minLabel = await verifySvgLabels(page);
              console.log(JSON.stringify({ scene: id, theme, viewport: [width, height], state, minLabel }));
              await testInfo.attach('scene-' + id + '-' + width + '-' + theme + '-' + state, {
                body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
                contentType: 'image/png',
              });
            };
            await capture('initial');
            if (id === 1) {
              await page.getByRole('group', { name: '구역 보기' }).getByRole('button', { name: 'B 실행과 판정' }).click();
              await nextStep(page).click();
              await nextStep(page).click();
            } else if (id === 2) {
              await page.getByRole('button', { name: '15034', exact: true }).click();
              await page.getByRole('button', { name: '중지', exact: true }).click();
            } else if (id === 3) {
              const testAccount = page.getByRole('button', { name: 'agent-test', exact: true });
              if (width < 600) await testAccount.tap();
              else await testAccount.click();
            } else if (id === 4) {
              for (let step = 0; step < 5; step++) await nextStep(page).click();
              await capture('directory-ready');
              await page.getByRole('button', { name: /파일 — 과제 설명/ }).click();
              await nextStep(page).click();
              await nextStep(page).click();
            } else if (id === 5) {
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
            } else if (id === 6) {
              await page.getByRole('button', { name: 'CPU 20.04%', exact: true }).click();
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
            } else if (id === 7) {
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
              await expect(diagram(page).locator('[data-log-bracket]')).toHaveCount(3);
            } else {
              await page.getByRole('button', { name: 'Agent 꺼짐', exact: true }).click();
              for (let step = 0; step < 7; step++) await nextStep(page).click();
            }
            await capture('changed');
          }
        });
      }
    });
  }

  test('plays, pauses, restarts and steps through the command path', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 1);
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
    await expect(visual(page).getByRole('status')).toContainText('Mac 터미널 화면으로 돌아온다');
    await expect(nextStep(page)).toBeDisabled();
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(drawing).toHaveAttribute('data-command-step', '0');

    await commandPlay(page).click();
    await page.clock.runFor(900);
    await page.getByRole('group', { name: '구역 보기' }).getByRole('button', { name: 'B 실행과 판정' }).click();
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
    await openScene(page, 2);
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
        await expect(agentGroup).toHaveAccessibleDescription(/15034에서만/);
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
      if (port === '20022') await expect(visual(page).getByRole('status')).toContainText('로그인 성공은 아니다');
      if (reach === '1') {
        await expect(diagram(page)).toContainText('확인 안 함');
        await expect(visual(page).getByRole('status')).toContainText('방화벽 차단 판단 = 해석');
      }
    }
  });

  test('keeps nonselected accounts readable and recalculates folder access', async ({ page }) => {
    await openScene(page, 3);
    for (const [account, core] of [['agent-admin', 'rw'], ['agent-dev', 'rw'], ['agent-test', 'denied']]) {
      await page.getByRole('button', { name: account, exact: true }).press('Enter');
      await expect(diagram(page).locator('[data-account].quiet')).toHaveCount(2);
      await expect(diagram(page).locator('[data-account].quiet').first()).toHaveCSS('opacity', '1');
      for (const [index, permission] of ['rw', core, core].entries()) {
        await expect(diagram(page).locator('[data-folder="' + index + '"]')).toHaveAttribute('data-access', permission);
      }
    }
  });

  test('keeps the existing pilot renderers available', async ({ page }) => {
    for (const id of [9]) {
      await openScene(page, id);
      await expect(visual(page)).toHaveAttribute('data-b41-visual', String(id));
      await verifySources(visual(page), initialValues[id]);
    }
  });

  test('aggregates real checks and follows the two questions', async ({ page }) => {
    await openScene(page, 5);
    const verdict = visual(page).locator('[data-verdict]');
    await expect(verdict).toHaveAttribute('data-verdict', 'v3');
    await expect(diagram(page)).toContainText('PID 180046 · 180047');
    await expect(diagram(page)).toContainText('주인 PID 180047');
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
    await openScene(page, 4);
    const svg = diagram(page);
    const consoleOutput = visual(page).locator('[data-boot-console]:visible');
    const result = visual(page).getByRole('status');
    await expect(svg.locator('[data-boot-stage][data-status="waiting"]')).toHaveCount(5);
    await autoplay(page).click();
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
    await openScene(page, 6);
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
      await agent.getByRole('button', { name: '실행 중', exact: true }).click();
      await expect(result).toContainText('HEALTHY · exit 0' + resultText);
      await expect(result).toContainText(source);
      await expect(diagram(page).locator('[data-warning-metric="' + metric + '"]')).toContainText(reading);
      if (condition === 'CPU 20.04%') await expect(diagram(page).locator('[data-boundary]')).toContainText('실제 20.04% · 표시 20.0%');
      if (condition === 'MEM 10.0%') await expect(diagram(page).locator('[data-boundary]')).toContainText('→ OK');
      await agent.getByRole('button', { name: '종료 후' }).click();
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
    await openScene(page, 7);
    await expect(diagram(page)).toContainText('스크롤백에는 보이지만');
    await expect(diagram(page)).toContainText('저장 안 하면 영구 기록 아님');
    const fields = () => diagram(page).locator('[data-log-field]');
    const verifyBrackets = async () => {
      await page.evaluate(async () => { await document.fonts.ready; });
      await expect(diagram(page).locator('[data-log-bracket]')).toHaveCount(3);
      await expect.poll(() => diagram(page).evaluate(node => {
        return [...node.querySelectorAll<SVGGraphicsElement>('[data-log-field]')].map((field, index) => {
          const text = field.getBBox();
          const bracket = node.querySelector<SVGGraphicsElement>('[data-log-bracket="' + index + '"]')!.getBBox();
          return Math.abs(text.x + 1 - bracket.x) < 0.1 && Math.abs(text.width - 2 - bracket.width) < 0.1;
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

  test('pauses and restarts cron playback when the example changes', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 8);
    const step = visual(page).locator('[data-cron-step]');
    const play = page.getByRole('button', { name: '▶ 1분씩 재생' });
    await expect(step).toHaveAttribute('data-cron-step', '0');
    await play.click();
    await page.clock.runFor(900);
    await expect(step).toHaveAttribute('data-cron-step', '1');
    await page.getByRole('button', { name: /일시정지/ }).click();
    await page.clock.runFor(2000);
    await expect(step).toHaveAttribute('data-cron-step', '1');
    await page.getByRole('button', { name: /재개/ }).click();
    await page.clock.runFor(900);
    await expect(step).toHaveAttribute('data-cron-step', '2');
    await page.getByRole('button', { name: 'Agent 꺼짐', exact: true }).click();
    await page.clock.runFor(2000);
    await expect(step).toHaveAttribute('data-cron-step', '0');
    await expect(diagram(page).locator('[data-cron-minute]')).toHaveCount(0);
  });

  test('steps through six measured minutes and distinguishes all five simulations with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 4);
    await expect(autoplay(page)).toBeDisabled();
    await nextStep(page).press('Enter');
    await expect(diagram(page).locator('[data-status="pass"]')).toHaveCount(1);
    await openScene(page, 8);
    await expect(page.getByRole('button', { name: '▶ 1분씩 재생' })).toBeDisabled();

    for (const [scenario, log, exit, exitBasis, pid] of [
      ['정상', '+1줄', 'exit 0', '해석', 'PID:<Agent PID>'],
      ['Agent 꺼짐', '+1줄', 'exit 1', '설정', 'PID:N/A'],
      ['기록 전 멈춤', '+0줄', 'exit 2', '회귀 기록', null],
      ['기록 실패', '+0줄', 'exit 2', 'Agent 없으면 exit 1', null],
      ['cron 미실행', '+0줄', '반환할 종료 코드 없음', '해석', null],
    ] as const) {
      await page.getByRole('button', { name: scenario, exact: true }).click();
      const minutes = diagram(page).locator('[data-cron-minute]');
      const result = diagram(page).locator('[data-cron-result]');
      await expect(minutes).toHaveCount(0);
      await expect(result).toHaveCount(0);
      for (let step = 1; step <= 6; step++) {
        await nextStep(page).press('Enter');
        await expect(minutes).toHaveCount(step);
        await expect(minutes.last()).toContainText('PID:N/A');
        await expect(result).toHaveCount(0);
      }
      await nextStep(page).press('Enter');
      await expect(minutes).toHaveCount(6);
      await expect(result).toContainText(log);
      await expect(result).toContainText(exit);
      await expect(result).toContainText(exitBasis);
      await expect(nextStep(page)).toBeDisabled();
      const sample = visual(page).locator('[data-cron-sample]:visible');
      if (pid) {
        await expect(sample).toContainText(pid);
        await expect(sample).toContainText('CPU:…% MEM:…% DISK_USED:…%');
      } else {
        await expect(sample).toContainText('18:32 새 줄 없음');
      }
      const status = visual(page).getByRole('status');
      if (scenario === 'cron 미실행') {
        await expect(status).toContainText('monitor.log 새 줄 없음 + journal CRON … CMD 없음 — 회귀 기록(b4-1-cron §4)');
      } else {
        await expect(status).toContainText('이번 구성에서 cron은 종료 코드를 기록하지 않음');
      }
      await page.getByRole('button', { name: '초기화' }).click();
    }
  });

  test('compares rotation before and after immediately, keeping the inclusive boundary', async ({ page }) => {
    await openScene(page, 9);
    await expect(visual(page)).toContainText('does not need rotating');
    await expect(value(page, 'rotation-result')).toHaveText('아무것도 하지 않는다');
    await expect(nextStep(page)).toHaveCount(0);
    await page.getByRole('button', { name: '격리 시험 Machine' }).click();
    const size = page.getByRole('combobox', { name: '크기 확인' });
    await size.selectOption('under');
    await expect(value(page, 'rotation-result')).toHaveText('아무것도 하지 않는다');
    await size.selectOption('boundary');
    for (const label of ['순환 전', '순환 후']) {
      await expect(visual(page).getByRole('list', { name: label }).getByRole('listitem')).toHaveCount(10);
    }
    await expect(value(page, 'after-active')).toContainText('새 monitor.log · 비어 있음');
    await expect(value(page, 'archive-deleted')).toHaveText('이전 monitor.log.9 · 삭제');
    const after = (await visual(page).getByRole('list', { name: '순환 후' }).boundingBox())!;
    const deleted = (await value(page, 'archive-deleted').boundingBox())!;
    expect(deleted.y - after.y - after.height).toBeGreaterThanOrEqual(8);
    await size.selectOption('over');
    await expect(value(page, 'rotation-result')).toContainText('활성 1개 + 보관본 9개');
    const expected = [...initialValues[9], 'before-active', 'after-active', 'archive-deleted'];
    for (let index = 1; index <= 9; index++) expected.push('before-archive-' + index, 'after-archive-' + index);
    await verifySources(visual(page), expected);
    await verifyLayout(page);
    await verifyNoNestedBorders(visual(page));
  });

  test('keeps evidence URLs pinned and B3-2 available', async ({ page }) => {
    for (const id of titles.keys()) {
      await openScene(page, id);
      const evidence = lecture(page).locator('.b41-evidence');
      await evidence.locator('summary').click();
      const links = await evidence.getByRole('link').evaluateAll(elements => elements.map(link => link.getAttribute('href')));
      expect(links.length).toBeGreaterThan(0);
      expect(links.every(link => link?.includes('github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/76571114afaa03983cab33016fa9b5d047e1a6e2/'))).toBe(true);
      if (id === 8) {
        expect(links.some(link => link?.includes('docs/b4-1-monitor.md'))).toBe(true);
        expect(links.some(link => link?.includes('docs/b4-1-cron.md'))).toBe(true);
      }
    }
    await page.goto('/#/missions/main-M06/story');
    await expect(page.locator('.b32-v07')).toBeVisible();
  });
});

test('keeps the B4-1 pilot off the public mission and default routes', async ({ page }) => {
  test.skip(pilotMode, 'Run in standard development or with B32_PUBLIC_RELEASE=1 after the default build.');
  const root = production ? '/codyssey-mission-tech-glossary/' : '/';
  await page.goto(root + '#/missions/main-M07');
  const cards = page.locator('.mission-start-cards .is-unavailable');
  await expect(cards).toHaveCount(3);
  await expect(cards.getByRole('link')).toHaveCount(0);
  await page.goto(root + '#/__preview/b41-p1?scene=3');
  await expect(page.getByRole('navigation', { name: '주요 메뉴' })).toBeVisible();
  await expect(page.locator('.b41-pilot')).toHaveCount(0);
});
