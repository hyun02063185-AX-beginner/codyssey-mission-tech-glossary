import { expect, test, type Locator, type Page } from '@playwright/test';

const pilotMode = process.env.B41_PILOT === '1';
const production = process.env.B32_PUBLIC_RELEASE === '1';
const preview = '/#/__preview/b41-p1';
const openScene = (page: Page, id: number) => page.goto(preview + '?scene=' + id);
const visual = (page: Page) => page.locator('[data-b41-visual]');
const lecture = (page: Page) => page.locator('[data-b41-scene]');
const navigation = (page: Page) => page.getByRole('navigation', { name: '장면 위치와 이동' });
const sceneMenu = (page: Page) => navigation(page).locator('summary');
const materials = (page: Page) => page.getByRole('navigation', { name: '미션 학습 메뉴' }).locator('summary');
const themeSelector = (page: Page) => page.getByRole('combobox', { name: '강의 화면 테마' });
const value = (page: Page, name: string) => visual(page).locator('[data-b41-value="' + name + '"]');
const autoplay = (page: Page) => page.getByRole('button', { name: '재생', exact: true });
const nextStep = (page: Page) => page.getByRole('button', { name: '한 단계', exact: true });

const titles = new Map([
  [1, '서버의 위치'], [2, '들어오는 길'], [3, '열 수 있는 폴더'], [4, 'Agent의 출발 점검'],
  [5, '살아 있다는 판정'], [6, '경고와 장애'], [8, '매분 실행'], [9, '기록 정리'],
]);
const initialValues: Record<number, string[]> = {
  1: ['command-1', 'command-2', 'command-3', 'ubuntu-version', 'structure-ports'],
  2: ['firewall', 'listener', 'tcp', 'ssh-auth', 'ssh-banner', 'root-policy'],
  3: ['membership-common', 'membership-core', 'folder-0', 'folder-1', 'folder-2'],
  4: ['boot-step-1', 'boot-step-2', 'boot-step-3', 'boot-step-4', 'boot-step-5'],
  5: ['process', 'port-owner', 'verdict', 'exit-meanings'],
  6: ['warning-item', 'agent-checks', 'warning-verdict', 'verdict-order'],
  8: ['cron-condition'],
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
    controlCenters: [...root.querySelectorAll('.b41-controls button, .b41-controls select')].map(control => {
      const { top, height } = control.getBoundingClientRect();
      return top + height / 2;
    }),
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.root).toBeLessThanOrEqual(layout.viewport);
  expect(layout.controls).toEqual([]);
  expect(Math.max(...layout.controlCenters) - Math.min(...layout.controlCenters)).toBeLessThanOrEqual(15);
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
    const text = [...root.querySelectorAll('.b41-message, .b41-source-line, .b41-note, .b41-field small, [data-b41-value]')]
      .filter(visible).map(node => ratio(getComputedStyle(node).color, background(node)));
    const controls = [...root.querySelectorAll('button, select, .b41-control, .learning-focus-nav :is(summary, a)')]
      .filter(node => visible(node) && !node.matches(':disabled')).flatMap(node => {
        const css = getComputedStyle(node);
        return parseFloat(css.borderTopWidth) > 0
          ? [Math.min(ratio(css.borderTopColor, background(node)), ratio(css.borderTopColor, background(node.parentElement)))]
          : [];
      });
    return { body: Math.min(...text), boundary: Math.min(...controls) };
  });
}

async function changeRepresentativeState(page: Page, scene: number) {
  switch (scene) {
    case 1:
      await nextStep(page).click();
      break;
    case 2:
      await page.getByRole('combobox', { name: '포트' }).selectOption('15034');
      await page.getByRole('button', { name: '중지', exact: true }).click();
      break;
    case 3:
      await page.getByRole('button', { name: 'agent-test' }).click();
      break;
    case 4:
      await page.getByRole('button', { name: '파일 경로' }).click();
      await nextStep(page).click();
      await nextStep(page).click();
      break;
    case 5:
      await page.getByRole('button', { name: '종료 후' }).click();
      break;
    case 6:
      await page.getByRole('combobox', { name: '경고 조건' }).selectOption('cpu-rounded');
      await page.getByRole('button', { name: '종료 후' }).click();
      break;
    case 8:
      await page.getByRole('combobox', { name: '사례 선택' }).selectOption('log-fail');
      for (let step = 1; step <= 4; step++) await nextStep(page).click();
      break;
    case 9:
      await page.getByRole('button', { name: '격리 시험 Machine' }).click();
      break;
  }
}

test.describe('B4-1 S2-P2 private pilot', () => {
  test.skip(!pilotMode || production, 'Use B41_PILOT=1 for the loopback preview.');

  test('keeps ten slots, activates 2 and 6 and preserves keyboard and URL navigation', async ({ page }) => {
    await page.goto(preview);
    const cards = page.getByRole('navigation', { name: 'Scene 목차' });
    await expect(cards.getByRole('listitem')).toHaveCount(10);
    await expect(cards.getByRole('link')).toHaveCount(8);
    await expect(cards.getByText('원고만 — 파일럿 범위 밖', { exact: true })).toHaveCount(2);
    await expect(cards.getByRole('link', { name: /들어오는 길/ })).toBeVisible();
    await expect(cards.getByRole('link', { name: /경고와 장애/ })).toBeVisible();
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await expect(navigation(page).getByRole('button', { name: '이전 장면' })).toBeDisabled();
    await sceneMenu(page).focus();
    await page.keyboard.press('Enter');
    await expect(navigation(page).getByRole('listitem')).toHaveCount(10);
    for (const id of [7, 10]) {
      await expect(navigation(page).getByRole('button', { name: new RegExp('^' + id + ' ·') })).toBeDisabled();
    }
    await page.keyboard.press('Escape');
    await expect(sceneMenu(page)).toBeFocused();
    await expect(navigation(page).getByRole('list')).toHaveCount(0);
    await sceneMenu(page).press('Enter');
    await navigation(page).getByRole('link', { name: '2 · 들어오는 길' }).press('Enter');
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '2');
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();
    await page.reload();
    await expect(sceneMenu(page)).toHaveText(/A막 › 2 들어오는 길/);
    await page.goBack();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await openScene(page, 6);
    await navigation(page).getByRole('link', { name: '다음 장면' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '8');
    await navigation(page).getByRole('link', { name: '이전 장면' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '6');
    for (const id of [7, 10]) {
      await openScene(page, id);
      await expect(cards).toBeVisible();
      await expect(lecture(page)).toHaveCount(0);
    }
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

  for (const [width, height] of [[1280, 720], [1000, 720], [390, 844], [360, 800]]) {
    test.describe(width + '×' + height, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 600 });

      for (const theme of ['dark', 'light']) {
        test(theme + ' keeps question, explanation and visual start on the first screen', async ({ page }, testInfo) => {
          test.setTimeout(90_000);
          await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
          for (const [id, title] of titles) {
            await openScene(page, id);
            await expect(visual(page)).toHaveAttribute('data-b41-visual', String(id));
            await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', theme);
            const question = (await lecture(page).getByRole('heading', { level: 1 }).boundingBox())!;
            const message = (await lecture(page).locator('.b41-message').boundingBox())!;
            const panel = (await visual(page).boundingBox())!;
            expect(question.y).toBeGreaterThanOrEqual(0);
            expect(question.y + question.height).toBeLessThanOrEqual(message.y);
            expect(message.y + message.height).toBeLessThanOrEqual(panel.y);
            expect(message.y + message.height).toBeLessThanOrEqual(height);
            expect(panel.y).toBeLessThan(height);

            const position = (await navigation(page).boundingBox())!;
            const buttons = await navigation(page).locator('.b41-control').evaluateAll(elements =>
              elements.map(element => { const r = element.getBoundingClientRect(); return r.top + r.height / 2; }),
            );
            expect(Math.max(...buttons) - Math.min(...buttons)).toBeLessThanOrEqual(2);
            const escape = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const titlePattern = new RegExp('(?:^|[\\s·›])' + escape + '(?=$|[\\s·›])', 'gu');
            await expect(sceneMenu(page)).toContainText(title);
            expect((await lecture(page).innerText()).match(titlePattern)).toHaveLength(1);
            const expand = navigation(page).getByRole('button', { name: '전체 구조 펼치기' });
            await expect(expand).toHaveAttribute('aria-expanded', 'false');
            if (width < 600) await expand.tap();
            else await expand.click();
            await expect(navigation(page).getByRole('button', { name: '전체 구조 접기' })).toHaveAttribute('aria-expanded', 'true');
            await expect(lecture(page).getByRole('figure', { name: '미션 전체 구조' })).toHaveCount(1);
            expect((await lecture(page).innerText()).match(titlePattern)).toHaveLength(1);
            if (id !== 1) {
              const expanded = lecture(page).locator('.b41-expanded-structure');
              await verifySources(expanded, ['ubuntu-version', 'structure-ports']);
              await verifyNoNestedBorders(expanded);
            }
            await navigation(page).getByRole('button', { name: '전체 구조 접기' }).click();

            await verifyLayout(page);
            await verifySources(visual(page), initialValues[id]);
            await verifyNoNestedBorders(visual(page));
            const contrast = await measureContrast(page);
            expect(contrast.body, 'scene ' + id + ' body contrast').toBeGreaterThanOrEqual(4.5);
            expect(contrast.boundary, 'scene ' + id + ' control contrast').toBeGreaterThanOrEqual(3);
            console.log(JSON.stringify({ scene: id, theme, viewport: [width, height], contrast,
              positionHeight: position.height, ...(width === 360 ? { priorMobileLocationHeight: 216.6 } : {}) }));
            await expect(lecture(page).locator('.b41-evidence')).not.toHaveAttribute('open', '');
            await expect(page.locator('.b41-pilot img')).toHaveCount(0);
            const capture = async (state: string) => testInfo.attach('scene-' + id + '-' + width + '-' + theme + '-' + state, {
              body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
              contentType: 'image/png',
            });
            await capture('initial');
            await changeRepresentativeState(page, id);
            await verifyLayout(page);
            await verifyNoNestedBorders(visual(page));
            await capture('changed');
          }
        });
      }
    });
  }

  test('traces the command and exercises every connection case without asserting SSH login', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openScene(page, 1);
    await expect(visual(page).locator('[aria-current=step]')).toContainText('B sshd -T');
    await nextStep(page).click();
    await expect(visual(page).locator('[aria-current=step]')).toContainText('sudo');
    await nextStep(page).click();
    await expect(visual(page).locator('[aria-current=step]')).toContainText('Mac');
    await expect(nextStep(page)).toBeDisabled();
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(visual(page).locator('[aria-current=step]')).toContainText('B sshd -T');
    const emptyBands = await visual(page).locator('.b41-acts section').evaluateAll(acts => acts.map(act => {
      const box = act.getBoundingClientRect();
      return Math.max(act.firstElementChild!.getBoundingClientRect().top - box.top,
        box.bottom - act.lastElementChild!.getBoundingClientRect().bottom);
    }));
    expect(Math.max(...emptyBands)).toBeLessThanOrEqual(8);
    await page.setViewportSize({ width: 360, height: 800 });
    await openScene(page, 2);
    const port = page.getByRole('combobox', { name: '포트' });
    const running = page.getByRole('button', { name: '실행 중' });
    const stopped = page.getByRole('button', { name: '중지', exact: true });
    for (const [number, agent, tcp, authentication] of [
      ['20022', null, '연결됨', '배너 수신까지 확인 · 로그인은 확인하지 않음(이번 실습 범위 밖)'],
      ['15034', 'running', '연결됨', '해당 없음 — SSH 포트가 아님'],
      ['15034', 'stopped', '연결 거부', '해당 없음 — SSH 포트가 아님'],
      ['15035', null, '연결 실패', '진행하지 않음 — ③에서 연결 실패'],
      ['22', null, '연결 실패', '진행하지 않음 — ③에서 연결 실패'],
    ] as const) {
      await port.selectOption(number);
      if (agent) {
        const active = agent === 'running' ? running : stopped;
        await active.click();
        await expect(active).toHaveAttribute('aria-pressed', 'true');
      } else {
        for (const button of [running, stopped]) {
          await expect(button).toBeDisabled();
          await expect(button).toHaveAttribute('aria-pressed', 'false');
          await expect(button).toHaveCSS('box-shadow', 'none');
        }
      }
      await expect(value(page, 'tcp')).toContainText(tcp);
      await expect(value(page, 'ssh-auth')).toHaveText(authentication);
      if (number === '20022') await expect(value(page, 'ssh-banner')).toContainText('배너 ≠ 로그인');
      if (number === '22') await expect(value(page, 'listener')).toHaveText('22번에서 기다리는 프로그램 없음 (SSH는 20022로 옮김)');
      await verifySources(visual(page), initialValues[2].filter(name => number === '20022' || name !== 'ssh-banner'));
    }
  });

  test('preserves folder permissions, live check values and their sources', async ({ page }) => {
    await openScene(page, 3);
    await page.getByRole('button', { name: 'agent-test', exact: true }).press('Enter');
    await expect(value(page, 'folder-0')).toContainText('읽기·쓰기');
    await expect(value(page, 'folder-1')).toContainText('거부');
    await expect(value(page, 'folder-2')).toContainText('거부');
    await verifySources(visual(page), initialValues[3]);

    await openScene(page, 5);
    await expect(value(page, 'process')).toContainText('PID 180046·180047');
    await expect(value(page, 'port-owner')).toContainText('소켓 주인 PID 180047');
    await expect(value(page, 'verdict')).toContainText('MONITOR_EXIT=0');
    await page.getByRole('button', { name: '종료 후' }).click();
    await expect(value(page, 'verdict')).toContainText('MONITOR_EXIT=1');
    await expect(visual(page)).toContainText('UFW·CPU·메모리·디스크 점검 → 장면 6');
    await verifySources(visual(page), initialValues[5]);
  });

  test('pauses and resumes boot, then shows the documented file-path failure', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 4);
    const keyPath = page.getByRole('group', { name: '키 경로(AGENT_KEY_PATH)' });
    await expect(keyPath.getByText('키 경로(AGENT_KEY_PATH)', { exact: true })).toBeVisible();
    await autoplay(page).click();
    await page.clock.runFor(900);
    await page.getByRole('button', { name: '일시정지' }).click();
    await page.clock.runFor(2400);
    await expect(visual(page).locator('[data-status="pass"]')).toHaveCount(1);
    await page.getByRole('button', { name: '재개' }).click();
    for (let passes = 2; passes <= 5; passes++) {
      await page.clock.runFor(900);
      await expect(visual(page).locator('[data-status="pass"]')).toHaveCount(passes);
    }
    await expect(value(page, 'boot-result')).toContainText('Agent READY');
    await page.getByRole('button', { name: '파일 경로', exact: true }).click();
    await nextStep(page).click();
    await nextStep(page).click();
    await expect(visual(page).locator('.b41-boot [data-status="fail"]')).toContainText('[2/5]');
    await expect(visual(page).locator('[data-status="skipped"]')).toHaveCount(3);
    await expect(value(page, 'boot-result')).toContainText('Key Path Mismatch');
    await verifySources(visual(page), [...initialValues[4], 'boot-result']);
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(visual(page).locator('[data-status="waiting"]')).toHaveCount(5);
  });

  test('keeps warning evidence separate from the agent verdict', async ({ page }) => {
    await openScene(page, 6);
    const condition = page.getByRole('combobox', { name: '경고 조건' });
    for (const [key, item, source] of [
      ['none', 'OK', '실측 S6-A·S7-B'], ['mem-equal', 'OK', '해석'], ['mem-over', 'WARNING', '해석'],
      ['cpu-rounded', 'WARNING', '해석'], ['ufw-off', 'WARNING', '회귀 기록'],
    ]) {
      await condition.selectOption(key);
      await page.getByRole('button', { name: '실행 중' }).click();
      await expect(value(page, 'warning-item')).toContainText(item);
      await expect(value(page, 'warning-verdict')).toContainText('HEALTHY · exit 0');
      await expect(value(page, 'warning-verdict')).toHaveAccessibleDescription(source);
      await page.getByRole('button', { name: '종료 후' }).click();
      await expect(value(page, 'warning-item')).toContainText(item);
      await expect(value(page, 'warning-verdict')).toContainText('UNHEALTHY · exit 1');
      await expect(value(page, 'warning-verdict')).toHaveAccessibleDescription(key === 'none' ? '실측 S6-B' : '해석');
      if (item === 'WARNING') {
        const warning = value(page, 'warning-item').locator('[data-status="warning"]');
        const failure = visual(page).locator('[data-status="fail"]').filter({ has: page.locator('[data-b41-value="warning-verdict"]') });
        await expect(warning).toHaveText('WARNING');
        const warningFill = await warning.evaluate(node => getComputedStyle(node).backgroundColor);
        await expect(failure).not.toHaveCSS('background-color', warningFill);
      }
      await verifySources(visual(page), initialValues[6]);
    }
  });

  test('shows complete cron records separately from exit status with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 4);
    await expect(autoplay(page)).toBeDisabled();
    await nextStep(page).press('Enter');
    await expect(visual(page).locator('[data-status="pass"]')).toHaveCount(1);
    await page.getByRole('button', { name: '파일 경로', exact: true }).click();
    await nextStep(page).press('Enter');
    await nextStep(page).press('Enter');
    const bootFailure = visual(page).locator('.b41-boot [data-status="fail"]');
    const failureFill = await bootFailure.evaluate(node => getComputedStyle(node).backgroundColor);
    await expect(bootFailure).toHaveCSS('outline-width', '2px');
    await openScene(page, 8);
    const choice = page.getByRole('combobox', { name: '사례 선택' });
    await expect(autoplay(page)).toHaveCount(0);
    for (const [scenario, log, exit, exitSource] of [
      ['normal', '+1줄 · PID 숫자', 'exit 0 · HEALTHY', /해석/],
      ['agent-down', '+1줄 · PID:N/A', 'exit 1 · UNHEALTHY', /해석/],
      ['early-stop', '+0줄', 'exit 2 · MONITOR_ERROR', /회귀 기록/],
      ['log-fail', '+0줄', 'Agent 정상 exit 2 · Agent 중지 exit 1 (1 우선)', /회귀 기록/],
      ['cron-miss', '+0줄', 'monitor.sh가 실행되지 않아 종료 코드 없음', /개념/],
    ] as const) {
      await choice.selectOption(scenario);
      await expect(value(page, 'cron-log')).toHaveCount(0);
      for (let step = 1; step <= 3; step++) await nextStep(page).press('Enter');
      await expect(value(page, 'cron-exit')).toHaveCount(0);
      await expect(value(page, 'cron-log')).toContainText(log);
      const activeStep = visual(page).locator('[aria-current=step]');
      await expect(activeStep).toHaveCSS('animation-name', 'none');
      if (scenario === 'early-stop') {
        await expect(activeStep).toContainText('자원 점검 전에 멈춘다');
        await expect(activeStep).toHaveCSS('background-color', failureFill);
      }
      if (scenario === 'agent-down') await expect(value(page, 'cron-log')).toHaveAccessibleDescription(/실측 S9/);
      await nextStep(page).press('Enter');
      await expect(value(page, 'cron-exit')).toHaveText(exit);
      await expect(value(page, 'cron-exit')).toHaveAccessibleDescription(exitSource);
      await expect(value(page, 'cron-no-recovery')).toContainText('/dev/null');
      if (scenario === 'agent-down' || scenario === 'early-stop' || scenario === 'log-fail') {
        await expect(activeStep).toHaveCSS('background-color', failureFill);
      }
      const expected = [...initialValues[8], 'cron-log', 'cron-exit', 'cron-no-recovery'];
      if (scenario === 'log-fail') {
        expected.push('cron-log-gap');
        await expect(value(page, 'cron-log-gap')).toContainText('알려진 한계');
        await expect(visual(page).locator('.b41-source-line')).toHaveText('출처: 시뮬레이션 · 회귀 기록 · 해석');
      }
      if (scenario === 'early-stop') {
        expected.push('cron-exit-detail');
        await expect(value(page, 'cron-exit-detail')).toContainText('10/10');
      }
      if (scenario === 'normal' || scenario === 'agent-down') {
        expected.push('cron-log-detail', 'cron-exit-detail');
        for (const time of ['18:26', '18:27', '18:28', '18:29']) expected.push('cron-record-' + time);
        await expect(visual(page).locator('.b41-cron-timeline li').first()).toHaveCSS('animation-name', 'none');
      }
      await verifySources(visual(page), expected);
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
