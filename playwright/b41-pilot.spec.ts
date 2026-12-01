import { expect, test, type Page } from '@playwright/test';

const pilotMode = process.env.B41_PILOT === '1';
const production = process.env.B32_PUBLIC_RELEASE === '1';
const preview = '/#/__preview/b41-p1';
const openScene = (page: Page, id: number) => page.goto(preview + '?scene=' + id);
const visual = (page: Page) => page.locator('[data-b41-visual]');
const location = (page: Page) => page.locator('.b41-location');
const activeScenes = [1, 3, 4, 5, 8, 9];
const unavailableScenes = [2, 6, 7, 10];

test.describe('B4-1 private pilot', () => {
  test.skip(!pilotMode || production, 'Use B41_PILOT=1 for the loopback preview.');

  test('keeps the ten original numbers and opens only the six preview scenes', async ({ page }) => {
    await page.goto(preview);
    const cards = page.getByRole('navigation', { name: 'Scene 목차' });
    await expect(cards.getByRole('listitem')).toHaveCount(10);
    await expect(cards.getByRole('link')).toHaveCount(6);
    await expect(cards.getByText('원고만 — 파일럿 범위 밖', { exact: true })).toHaveCount(4);
    await page.getByRole('link', { name: '강의 시작하기 →' }).click();
    const picker = page.getByRole('combobox', { name: 'Scene 선택' });
    await expect(picker).toHaveValue('1');
    await expect(picker.locator('option')).toHaveCount(10);
    for (const id of unavailableScenes) {
      const option = picker.locator('option[value="' + id + '"]');
      await expect(option).toHaveAttribute('disabled', '');
      await expect(option).toContainText('원고만 — 파일럿 범위 밖');
    }
    await picker.selectOption('3');
    await expect(location(page)).toContainText('지금: A막 › 3 열 수 있는 폴더');
    await page.reload();
    await expect(picker).toHaveValue('3');
    await page.goBack();
    await expect(picker).toHaveValue('1');
    await openScene(page, 3);
    await expect(location(page)).toHaveCount(1);
    for (const id of ['4', '5']) {
      await picker.selectOption(id);
      await expect(page.locator('[data-b41-scene]')).toHaveAttribute('data-b41-scene', id);
      await expect(location(page)).toHaveCount(1);
    }
    await openScene(page, 2);
    await expect(cards).toBeVisible();
    await expect(page.locator('[data-b41-scene]')).toHaveCount(0);
  });

  for (const [width, height] of [[1280, 720], [1000, 720], [360, 800], [390, 844]]) {
    test.describe(width + '×' + height, () => {
      test.use({ viewport: { width, height }, hasTouch: width < 600 });

      test('renders every panel and control without horizontal clipping', async ({ page }, testInfo) => {
        for (const id of activeScenes) {
          await openScene(page, id);
          await expect(page.locator('[data-b41-scene]')).toHaveAttribute('data-b41-scene', String(id));
          const structure = location(page);
          if (id !== 1) {
            const expand = structure.getByRole('button', { name: '전체 구조 펼치기' });
            await expect(expand).toHaveAttribute('aria-expanded', 'false');
            await expect(structure.locator('[data-collapsed]').filter({ visible: true })).toHaveCount(2);
            if (width === 1280) {
              const question = await page.getByRole('heading', { level: 1 }).boundingBox();
              const panel = await visual(page).boundingBox();
              expect(question!.y + question!.height).toBeLessThan(height);
              expect(panel!.y).toBeLessThan(height);
            }
            // Design target "about 200px" for compact You Are Here on phones; 360px measured 216.6px with the core visual still in the first viewport (Claude UX review).
            if (width < 600) expect((await structure.boundingBox())!.height).toBeLessThanOrEqual(240);
            await expand.click();
            await expect(structure.getByRole('button', { name: '전체 구조 접기' })).toHaveAttribute('aria-expanded', 'true');
          }
          await expect(location(page).locator('[data-edge="connection"]').first()).toBeVisible();
          await expect(location(page).locator('[data-edge="observation"]').first()).toBeVisible();
          if (id !== 1) await structure.getByRole('button', { name: '전체 구조 접기' }).click();
          if (id === 1) {
            await expect(structure.getByRole('status')).toContainText('관리자 권한(sudo)');
            await structure.getByRole('button', { name: '교육장 Mac (macOS)', exact: true }).click();
            await expect(structure.getByRole('status')).toContainText('orb -m b4-lab …을 입력');
            const layer = page.getByRole('button', { name: 'OrbStack', exact: true });
            if (width < 600) await layer.tap();
            else await layer.click();
            await expect(layer).toHaveAttribute('aria-pressed', 'true');
            await expect(structure.getByRole('status')).toContainText('Ubuntu로 전달');
            await expect(structure.getByRole('status')).toContainText('개념');
          }
          if (id === 3) await page.getByRole('button', { name: 'agent-test', exact: true }).click();
          if (id === 4) {
            await page.getByRole('button', { name: '파일 경로', exact: true }).click();
            await page.getByRole('button', { name: '한 단계 이동' }).click();
            await page.getByRole('button', { name: '한 단계 이동' }).click();
          }
          if (id === 5) await page.getByRole('button', { name: '종료 후' }).click();
          if (id === 8) {
            await page.getByRole('button', { name: '18:26', exact: true }).click();
            await page.getByRole('combobox', { name: '실행 결과' }).selectOption('missing');
          }
          if (id === 9) {
            await page.getByRole('button', { name: '격리 시험 Machine' }).click();
            await page.getByRole('button', { name: '한 단계 이동' }).click();
          }

          const evidence = page.locator('.b41-evidence');
          await expect(evidence).not.toHaveAttribute('open', '');
          await evidence.locator('summary').click();
          const links = await evidence.getByRole('link').evaluateAll(elements =>
            elements.map(element => element.getAttribute('href')),
          );
          expect(links.length).toBeGreaterThan(0);
          expect(links.every(link => link?.includes('github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/76571114afaa03983cab33016fa9b5d047e1a6e2/'))).toBe(true);
          await evidence.locator('summary').click();
          await expect(page.locator('.b41-pilot img')).toHaveCount(0);

          const layout = await page.locator('.b41-pilot').evaluate(root => ({
            viewport: document.documentElement.clientWidth,
            document: document.documentElement.scrollWidth,
            root: root.scrollWidth,
            controls: [...root.querySelectorAll('button, select, summary, a')].flatMap(control => {
              const r = control.getBoundingClientRect();
              return r.height > 0 && (r.height < 44 || r.width < 44 || r.left < 0 || r.right > document.documentElement.clientWidth + 1)
                ? [control.textContent?.trim()] : [];
            }),
          }));
          expect(layout.document).toBeLessThanOrEqual(layout.viewport);
          expect(layout.root).toBeLessThanOrEqual(layout.viewport);
          expect(layout.controls).toEqual([]);
          await testInfo.attach('scene-' + id + '-' + width, {
            body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
            contentType: 'image/png',
          });
        }
      });
    });
  }

  test('replays the permission and health fixtures with explicit provenance', async ({ page }) => {
    await openScene(page, 3);
    const account = page.getByRole('button', { name: 'agent-test', exact: true });
    await account.focus();
    await page.keyboard.press('Enter');
    await expect(visual(page).locator('[data-folder-access="denied"]')).toHaveCount(2);
    await expect(visual(page).locator('[data-folder-access="rw"]')).toContainText('upload_files');
    await expect(visual(page).locator('[data-folder-access="denied"]').first()).toContainText('api_keys');
    await expect(visual(page).locator('[data-folder-access="denied"]').last()).toContainText('/var/log/agent-app');
    await expect(visual(page).getByText('실측 S3-A').first()).toBeVisible();
    await expect(visual(page).getByText('회귀 기록').first()).toBeVisible();

    await openScene(page, 5);
    await expect(visual(page)).toContainText('PID 180046·180047');
    await expect(visual(page)).toContainText('소켓 주인 PID 180047');
    await expect(visual(page)).toContainText('MONITOR_EXIT=0');
    await page.getByRole('button', { name: '종료 후' }).click();
    await expect(visual(page)).toContainText('PROCESS FAIL');
    await expect(visual(page)).toContainText('PORT FAIL');
    await expect(visual(page)).toContainText('MONITOR_EXIT=1');
    await expect(visual(page)).toContainText('기타 점검 · 장면 6에서');
  });

  test('pauses and resumes boot, then shows just the documented file-path failure', async ({ page }) => {
    await page.clock.install();
    await openScene(page, 4);
    await page.getByRole('button', { name: '재생', exact: true }).click();
    await page.clock.runFor(900);
    await page.getByRole('button', { name: '일시정지' }).click();
    await page.clock.runFor(2400);
    await expect(visual(page).locator('[data-status="pass"]')).toHaveCount(1);
    await page.getByRole('button', { name: '재개' }).click();
    for (let passes = 2; passes <= 5; passes++) {
      await page.clock.runFor(900);
      await expect(visual(page).locator('[data-status="pass"]')).toHaveCount(passes);
    }
    await expect(visual(page)).toContainText('Agent READY');
    await page.getByRole('button', { name: '파일 경로', exact: true }).click();
    await page.getByRole('button', { name: '한 단계 이동' }).click();
    await page.getByRole('button', { name: '한 단계 이동' }).click();
    await expect(visual(page).locator('[data-status="fail"]')).toHaveCount(1);
    await expect(visual(page).locator('[data-status="fail"]')).toContainText('[2/5]');
    await expect(visual(page).locator('[data-status="skipped"]')).toHaveCount(3);
    await expect(visual(page).getByText('Agent READY', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: '초기화' }).click();
    await expect(visual(page).locator('[data-status="waiting"]')).toHaveCount(5);
  });

  test('steps through cron and daily rotation with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 8);
    await expect(page.getByRole('button', { name: '재생', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: '한 단계 이동' }).click();
    const outcome = page.getByRole('combobox', { name: '실행 결과' });
    const result = visual(page).locator('.b41-result');
    await expect(result).toContainText('exit 0');
    for (const [option, lineCount] of [['missing', '+1줄'], ['early', '+0줄'], ['missed', '+0줄']]) {
      await outcome.selectOption(option);
      await expect(result).toContainText(lineCount);
      if (option === 'missing') await expect(result).toContainText('cron 성공의 증거 아님');
      if (option === 'early') await expect(result).toContainText('exit 2');
    }
    await expect(result).not.toContainText('monitor.sh');
    await expect(visual(page)).toContainText('/dev/null');

    await openScene(page, 9);
    await page.getByRole('button', { name: '한 단계 이동' }).click();
    await expect(visual(page)).toContainText('does not need rotating');
    await expect(visual(page)).toContainText('아무것도 하지 않는다');
    await page.getByRole('button', { name: '격리 시험 Machine' }).click();
    const size = page.getByRole('combobox', { name: /크기 확인/ });
    await size.selectOption('under');
    await page.getByRole('button', { name: '한 단계 이동' }).click();
    await expect(visual(page)).toContainText('아무것도 하지 않는다');
    await size.selectOption('boundary');
    await page.getByRole('button', { name: '한 단계 이동' }).click();
    const before = visual(page).getByRole('list', { name: '순환 전' });
    const after = visual(page).getByRole('list', { name: '순환 후' });
    await expect(before.getByRole('listitem')).toHaveCount(10);
    await expect(before).toContainText('9 MiB 이상');
    await expect(after.getByRole('listitem')).toHaveCount(10);
    await expect(after).toContainText('새 monitor.log');
    await expect(after).toContainText('비어 있음');
    await expect(visual(page).locator('.b41-rotation-deleted del')).toHaveText('이전 monitor.log.9');
    await expect(visual(page).locator('.b41-rotation-deleted')).toContainText('삭제');
    await expect(visual(page)).toContainText('가장 오래된 것은 지운다');
  });

  test('keeps B3-2 v0.7 available in the dedicated preview mode', async ({ page }) => {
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
