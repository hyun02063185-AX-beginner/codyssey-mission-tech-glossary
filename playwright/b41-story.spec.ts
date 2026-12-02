import { expect, test, type Locator, type Page } from '@playwright/test';

const production = process.env.B32_PUBLIC_RELEASE === '1';
const root = production ? '/codyssey-mission-tech-glossary/' : '/';
const address = (route: string) => root + '#' + route;
const mission = '/missions/main-M07';
const story = mission + '/story';
const openScene = (page: Page, id: number) => page.goto(address(story) + '?scene=' + id);
const visual = (page: Page) => page.locator('[data-b41-visual]');
const lecture = (page: Page) => page.locator('[data-b41-scene]');
const navigation = (page: Page) => page.getByRole('navigation', { name: '장면 위치와 이동' });
const position = (page: Page) => navigation(page).locator('[data-b41-position]');
const diagram = (page: Page) => visual(page).locator('.b41-diagram:not(.b41-aux):visible');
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
    const text = [...root.querySelectorAll('.b41-message, .b41-source p, .b41-supplement, .b41-next')]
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

async function verifySvgLabels(page: Page, minimum = 14) {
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
  expect(labels.filter(label => label.size < minimum || !label.inside)).toEqual([]);
  return Math.min(...labels.map(label => label.size));
}

test.describe('B4-1 story behavior and visual regression', () => {
  test.skip(production, 'The full scene behavior and viewport/theme matrix runs on the standard dev server. The public build runs the route smoke tests.');

  test('shows the S5 outline and preserves keyboard and URL navigation', async ({ page }) => {
    await page.goto(address(story));
    const cards = page.getByRole('navigation', { name: 'Scene 목차' });
    await expect(cards.getByRole('listitem')).toHaveCount(13);
    await expect(cards.getByRole('link')).toHaveCount(13);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Linux 서버 운영 환경 구축과 자동 점검');
    await expect(page.getByText('Notion 미션 문서 정리 기준, 과제 원문 전체는 확인하지 못함')).toBeVisible();
    const introLists = page.locator('.b41-orientation > ol');
    await expect(introLists.nth(0).getByRole('listitem')).toHaveCount(13);
    await expect(introLists.nth(1).getByRole('listitem')).toHaveCount(4);
    const columns = cards.getByRole('heading', { level: 3 });
    await expect(columns).toHaveCount(5);
    await expect(columns.last()).toHaveText('전체 정리');
    await expect(page.locator('.b41-orientation > p')).toHaveCount(3);
    expect(await columns.evaluateAll(nodes => [...new Set(nodes.map(node => node.getBoundingClientRect().top))])).toHaveLength(1);
    for (const [index, link] of (await cards.getByRole('link').all()).entries()) {
      await expect(link).toHaveAttribute('href', '#' + story + '?scene=' + (index + 1));
    }
    await expect(cards.getByText('원고만 — 파일럿 범위 밖', { exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '1');
    await expect(lecture(page).getByRole('heading', { level: 1 })).not.toBeFocused();
    await expect(navigation(page).getByRole('button', { name: /이전 장면/ })).toBeDisabled();
    await expect(navigation(page).getByText('A 환경 구축', { exact: true })).toHaveAttribute('aria-current', 'step');
    await navigation(page).getByRole('link', { name: /다음 장면/ }).press('Enter');
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '2');
    await expect(lecture(page).getByRole('heading', { level: 1 })).toBeFocused();
    await page.reload();
    await expect(position(page)).toHaveText('STEP 1 · 장면 2 / 13 · SSH 원격 접속 환경 구성');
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
    await openScene(page, 12);
    await navigation(page).getByRole('link', { name: /다음 장면/ }).click();
    await expect(position(page)).toHaveText('전체 정리 · 장면 13 / 13');
    await navigation(page).getByRole('link', { name: '강의 소개로 →' }).click();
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
    await materials(page).click();
    await page.getByRole('link', { name: '강의 소개 보기' }).click();
    await expect(page.locator('[data-presentation-theme]')).toHaveCount(0);
    await openScene(page, 9);
    await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', 'light');
  });

  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]]) {
    test.describe(width + '×' + height, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 600 });

      for (const theme of ['dark', 'light']) {
        test(theme + ' fits scenes 1–13 and preserves readable labels in each available state', async ({ page }, testInfo) => {
          test.setTimeout(120_000);
          await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
          for (const id of titles.keys()) {
            await openScene(page, id);
            await expect(visual(page)).toHaveAttribute('data-b41-visual', String(id));
            await expect(page.locator('[data-presentation-theme]')).toHaveAttribute('data-presentation-theme', theme);
            const heading = lecture(page).getByRole('heading', { level: 1 });
            await expect(heading).toHaveText(titles.get(id)!);
            await expect(heading).not.toBeFocused();
            await expect(position(page)).toHaveText(id === 13 ? '전체 정리 · 장면 13 / 13' : `STEP ${id - 1} · 장면 ${id} / 13 · ${titles.get(id)}`);
            for (const part of parts) {
              await expect(navigation(page).getByText(part, { exact: true })).toBeVisible();
            }
            const active = navigation(page).locator('[aria-current="step"]');
            if (id === 13) await expect(active).toHaveCount(0);
            else await expect(active).toHaveText(parts[id <= 5 ? 0 : id <= 7 ? 1 : id <= 10 ? 2 : 3]);
            await expect(lecture(page).locator('.b41-supplement')).toHaveCount([3, 4, 5, 6, 7, 8, 10, 11, 12].includes(id) ? 1 : 0);
            await expect(lecture(page).locator('.b41-next')).toHaveCount(id === 13 ? 0 : 1);
            await expect(diagram(page)).toHaveAttribute('viewBox', new RegExp(width < 600 ? '^0 0 328 ' : '^0 0 1800 '));
            if (staticScenes.includes(id)) await expect(visual(page).getByRole('button')).toHaveCount(0);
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
            await expect(lecture(page).locator('.b41-source p')).toContainText(id === 9 ? '6강 구조도 1' : id === 6 ? '4강 §1~§7' : id === 13 ? '1강 시각자료' : /실측/);
            await expect(lecture(page).locator('.b41-evidence')).not.toHaveAttribute('open', '');
            const images = visual(page).getByRole('img');
            await expect(images).toHaveCount(id === 7 ? 2 : 1);
            for (const image of await images.all()) await expect(image).toHaveAccessibleName(/.+/);
            const capture = async (state: string) => {
              await verifyLayout(page);
              await verifyNoNestedBorders(visual(page));
              const minLabel = await verifySvgLabels(page, id === 8 && width === 1920 ? 18 : 14);
              console.log(JSON.stringify({ scene: id, theme, viewport: [width, height], state, minLabel }));
              await testInfo.attach('scene-' + id + '-' + width + '-' + theme + '-' + state, {
                body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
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
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
            } else if (id === 10) {
              await page.getByRole('button', { name: '종료 후', exact: true }).click();
              await expect(diagram(page).locator('[data-log-bracket]')).toHaveCount(3);
            } else if (id === 11) {
              await page.getByRole('button', { name: '정상', exact: true }).click();
              for (let step = 0; step < 7; step++) await nextStep(page).click();
            } else if (id === 12) {
              await page.getByRole('button', { name: '격리 시험 Machine' }).click();
            } else if (id === 13) {
              await page.getByRole('button', { name: '③', exact: true }).click();
            }
            if (!staticScenes.includes(id)) await capture('changed');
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
    await openScene(page, 10);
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
    await openScene(page, 11);
    const step = visual(page).locator('[data-cron-step]');
    const play = page.getByRole('button', { name: '▶ 1분씩 재생' });
    await expect(step).toHaveAttribute('data-cron-step', '7');
    await expect(diagram(page).locator('[data-cron-minute]')).toHaveCount(6);
    await expect(diagram(page).locator('[data-cron-result]')).toContainText('exit 1');
    for (const time of ['18:29:02', '18:30:02', '18:31:03']) {
      await expect(visual(page).getByText(new RegExp('2026-11-18 ' + time)).filter({ visible: true })).toHaveCount(1);
    }
    const sample = visual(page).locator('[data-cron-sample]:visible');
    await expect(sample).toContainText('18:32');
    await expect(sample).toContainText('PID:N/A');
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
    await page.getByRole('button', { name: '정상', exact: true }).click();
    await page.clock.runFor(2000);
    await expect(step).toHaveAttribute('data-cron-step', '0');
    await expect(diagram(page).locator('[data-cron-minute]')).toHaveCount(0);
  });

  test('steps through six measured minutes and distinguishes all five simulations with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 7);
    await expect(autoplay(page)).toBeDisabled();
    await expect(diagram(page).locator('[data-boot-outcome]')).toHaveAttribute('data-boot-outcome', 'ready');
    await page.getByRole('button', { name: '초기화' }).click();
    await nextStep(page).press('Enter');
    await expect(diagram(page).locator('[data-status="pass"]')).toHaveCount(1);
    await openScene(page, 11);
    await expect(page.getByRole('button', { name: '▶ 1분씩 재생' })).toBeDisabled();
    await expect(diagram(page).locator('[data-cron-minute]')).toHaveCount(6);
    await expect(diagram(page).locator('[data-cron-result]')).toContainText('exit 1');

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

  test('shows operating evidence and compares only the isolated inclusive rotation boundary', async ({ page }) => {
    await openScene(page, 12);
    const area = visual(page);
    const operation = area.locator('[data-rotation-operation]:visible');
    const comparison = area.locator('[data-rotation-comparison]:visible');
    const under = page.getByRole('button', { name: '9 MiB 미만', exact: true });
    const boundary = page.getByRole('button', { name: '9 MiB 이상', exact: true });
    await expect(diagram(page)).toContainText('173,897 B');
    await expect(operation).toContainText('logrotate -d');
    await expect(operation).toContainText('log does not need rotating');
    await expect(comparison).toHaveCount(0);
    await expect(under).toBeDisabled();
    await expect(boundary).toBeDisabled();

    await page.getByRole('button', { name: '격리 시험 Machine' }).click();
    await expect(operation).toHaveCount(0);
    await expect(diagram(page)).toContainText('타이머가 아닌 직접 실행');
    for (const [button, bytes, rotates] of [[under, '9,437,183 B', false], [boundary, '9,437,184 B', true]] as const) {
      await button.click();
      await expect(area.getByRole('status')).toContainText(bytes);
      await expect(comparison.locator('[data-rotation-before]')).toHaveCount(10);
      await expect(comparison.locator('[data-rotation-after]')).toHaveCount(10);
      await expect(comparison.locator('[data-rotation-deleted]')).toHaveCount(rotates ? 1 : 0);
      await expect(comparison.locator('[data-rotation-after="0"]')).toContainText(rotates ? '0 B' : 'monitor.log');
    }
    await page.getByRole('button', { name: '운영 환경 b4-lab' }).click();
    await expect(comparison).toHaveCount(0);
    await expect(operation).toBeVisible();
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
      for (const key of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(first[key] - last[key]), key + ' at ' + width).toBeLessThan(1);
      }
      const topics = visual(page).locator('[data-recap-topic]');
      expect((await topics.first().boundingBox())!.y).toBeGreaterThanOrEqual(last.y + last.height);
      expect(await topics.evaluateAll(nodes => new Set(nodes.map(node => node.getBoundingClientRect().left)).size))
        .toBe(width >= 1000 ? 4 : 1);
    }
  });

  test('keeps the SSH and port-owner labels inside their cards without overlap', async ({ page }) => {
    for (const width of [1920, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [scene, count] of [[2, 2], [8, 1]]) {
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
          return overflows || overlaps ? [card.getAttribute('data-text-card')] : [];
        }));
        expect(problems).toEqual([]);
      }
    }
  });

  test('keeps evidence URLs pinned and B3-2 available', async ({ page }) => {
    for (const id of titles.keys()) {
      await openScene(page, id);
      const evidence = lecture(page).locator('.b41-evidence');
      await evidence.locator('summary').click();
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
    await navigation(page).getByRole('link', { name: /다음 장면/ }).click();
    await expect(lecture(page)).toHaveAttribute('data-b41-scene', '2');
    await navigation(page).getByRole('link', { name: /이전 장면/ }).click();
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
    await navigation(page).getByRole('link', { name: '강의 소개로 →' }).click();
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
    await expect(page.locator('.b41-pilot')).toHaveCount(0);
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
