import { expect, test, type Page } from '@playwright/test';

test.skip(process.env.B32_V07 !== '1', 'Run with B32_V07=1.');
const story = '/#/missions/main-M06/story';
const lab = '/#/missions/main-M06/lab';
const capture = process.env.B32_V07_QA_OUTPUT;
const requests = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page, context, baseURL }) => {
  const blocked: string[] = [];
  requests.set(page, blocked);
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL || url.protocol === 'data:' || url.protocol === 'blob:') await route.continue();
    else { blocked.push(url.origin); await route.abort(); }
  });
});
test.afterEach(({ page }) => { expect(requests.get(page)).toEqual([]); });

const slide = (page: Page) => page.locator('.v07-slide');
const visual = (page: Page) => slide(page).locator('[data-v07-visual]');
const next = (page: Page) => slide(page).getByRole('button', { name: /^다음/ });
const open = (page: Page) => slide(page).getByRole('button', { name: '설명 보기 (P)' });
const position = (page: Page) => slide(page).locator('[data-v07-progress]');
async function standAlone(page: Page) {
  await expect(visual(page)).toHaveCount(1);
  await expect(slide(page).locator('[role=tablist]')).toHaveCount(0);
  await expect(visual(page).getByRole('group', { name: /도식 보기 선택|도식 단계 이동/ })).toHaveCount(0);
  await expect(visual(page).getByRole('button', { name: /이전 단계|다음 단계/ })).toHaveCount(0);
  await expect(slide(page).getByRole('heading', { level: 1 })).not.toBeEmpty();
}

const paths = {
  all: { name: '전체', units: 'intro git-ask git-result context prompt request-json params temperature max-tokens api-request http-response response-extract validate-exit human-judgment', counts: [14, 2, 9] },
  git: { name: 'Git', units: 'git-ask diff-hunk git-result context request-json human-judgment', counts: [6, 1, 4] },
  python: { name: 'Python', units: 'cli-entry capture git-result context request-json params api-request http-response response-extract validate-exit', counts: [10, 1, 6] },
  ai: { name: '외부 AI', units: 'prompt request-json api-request temperature max-tokens http-response response-extract human-judgment', counts: [8, 1, 3] },
} as const;

for (const [lens, { name, units, counts }] of Object.entries(paths)) {
  test(`${name} 관점의 질문·목록·시작과 전체 Main 순서`, async ({ page }) => {
    await page.goto(story);
    const defaultQuestion = await page.getByRole('region', { name: '선택한 관점' }).getByRole('heading').textContent();
    await page.getByRole('radio', { name, exact: true }).check();
    if (lens !== 'all') await expect(page.getByRole('region', { name: '선택한 관점' }).getByRole('heading')).not.toHaveText(defaultQuestion!);
    for (const [index, list] of ['Main Quest', 'Side Quest', 'Practice Lab'].entries()) {
      await expect(page.getByRole('region', { name: list + ' 목록' }).getByRole('listitem')).toHaveCount(counts[index]);
    }
    const ids = units.split(' ');
    const headings = new Set<string>();
    await page.getByRole('link', { name: /^시작:/ }).click();
    for (const [i, id] of ids.entries()) {
      await expect(page.locator('.v07-deck')).toHaveAttribute('data-slide', id);
      await expect(position(page)).toHaveText(`Main ${i + 1} / ${ids.length}`);
      await standAlone(page);
      headings.add((await slide(page).getByRole('heading', { level: 1 }).textContent())!);
      if (i + 1 < ids.length) await next(page).click();
    }
    expect(headings.size).toBe(ids.length);
    await expect(next(page)).toBeDisabled();
    await page.reload();
    await expect(page.locator('.v07-story')).toHaveAttribute('data-lens', lens);
    await page.goBack();
    await expect(page.locator('.v07-deck')).toHaveAttribute('data-slide', ids.at(-2)!);
  });
}

for (const [quest, count] of [['stage', 4], ['rest', 5]] as const) {
  test(`${quest} 탐구 내부 ${count}단계와 단일 시각화`, async ({ page }) => {
    await page.goto(story + `?side=${quest}-1`);
    for (let i = 1; i <= count; i++) {
      await expect(page.locator('.v07-deck')).toHaveAttribute('data-slide', `${quest}-${i}`);
      await standAlone(page);
      if (i < count) await next(page).click();
    }
    await expect(next(page)).toBeDisabled();
    await expect(page.getByRole('link', { name: '미션 연결 단위로' })).toBeVisible();
  });
}

test('같은 단위의 관점 질문과 인덱스가 다르고 키보드로 이동한다', async ({ page }) => {
  await page.goto(story + '?unit=git-result&lens=git');
  const prior = await slide(page).getByRole('heading', { level: 1 }).textContent();
  await page.goto(story + '?unit=git-result&lens=python');
  await expect(slide(page).getByRole('heading', { level: 1 })).not.toHaveText(prior!);
  await page.getByRole('button', { name: /학습 인덱스/ }).click();
  const index = page.getByRole('navigation', { name: '학습 인덱스', exact: true });
  await expect(index.getByRole('link', { name: /현재 화면/ })).toHaveAttribute('aria-current', 'page');
  await expect(index.getByRole('link', { name: 'Lab 04', exact: true })).toBeVisible();
  await expect(index.getByRole('link', { name: 'Lab 03', exact: true })).toHaveCount(0);
  await index.getByRole('button', { name: '닫기' }).click();
  await slide(page).getByRole('heading', { level: 1 }).focus();
  await page.keyboard.press('PageDown');
  await expect(page.locator('.v07-deck')).toHaveAttribute('data-slide', 'context');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.v07-deck')).toHaveAttribute('data-slide', 'git-result');
});

test('색과 상관없이 현재 동작을 방향·구획·노드로 구분한다', async ({ page }) => {
  for (const [id, dir] of [['git-result', 'git-python'], ['api-request', 'python-ai'], ['response-extract', 'ai-python'], ['http-response', 'ai-python']]) {
    await page.goto(story + '?unit=' + id);
    await expect(page.locator(`.v07-where [data-direction="${dir}"]`)).toHaveAttribute('data-active', 'true');
    await expect(page.locator(`.v07-where [data-direction="${dir}"]`)).not.toHaveAttribute('marker-start');
  }
  await page.goto(story + '?unit=validate-exit');
  await expect(page.locator('.v07-where .v07-divisions [data-active]')).toHaveText('검증');
  await page.goto(story + '?unit=human-judgment');
  await expect(page.locator('.v07-where [data-node="draft"]')).toHaveAttribute('data-active', 'true');
});

test('Side에서 Lab·용어·Side·Main으로 돌아와도 Git 관점과 출발점이 유지된다', async ({ page }) => {
  await page.goto(story + '?unit=git-ask&lens=git');
  await open(page).click();
  await page.getByRole('link', { name: /Side Quest A/ }).click();
  await next(page).click();
  await next(page).click();
  await expect(page).toHaveURL(/side=stage-3&lens=git&ret=git-ask$/);
  await open(page).click();
  await page.getByRole('link', { name: 'Lab 03', exact: true }).click();
  await page.getByRole('link', { name: '실행 기록 보기' }).click();
  await expect(page).toHaveURL(/lab\/03\?lens=git&from=stage-3&ret=git-ask#results$/);
  await page.getByRole('link', { name: 'git-diff', exact: true }).first().click();
  await page.getByRole('link', { name: /B3-2 Lab의 이전 화면/ }).click();
  await expect(page).toHaveURL(/lens=git&from=stage-3&ret=git-ask#results$/);
  await page.getByRole('link', { name: /stage-3 화면으로 돌아가기/ }).click();
  await expect(page).toHaveURL(/side=stage-3&lens=git&ret=git-ask&from-lab=03$/);
  await page.getByRole('link', { name: /화면으로 돌아가기/ }).click();
  await expect(page).toHaveURL(/unit=git-ask&lens=git$/);
});

test('Main과 Lab 목차의 결과 행, 준비 Lab의 관점', async ({ page }) => {
  await page.goto(story + '?unit=request-json&lens=ai');
  await open(page).click();
  await page.getByRole('link', { name: 'Lab 06', exact: true }).click();
  await expect(page).toHaveURL(/lens=ai&from=request-json$/);
  await page.getByRole('link', { name: /request-json 화면으로 돌아가기/ }).click();
  await expect(page).toHaveURL(/lens=ai&from-lab=06$/);
  await page.goto(lab + '/06?lens=ai');
  await page.getByRole('link', { name: '연습 저장소 준비' }).click();
  await expect(page).toHaveURL(/lab\/01\?lens=ai$/);
  await expect(page.getByText('이 관점의 Practice 목록 밖 Lab')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Lab 둘러보기' }).getByRole('link')).toHaveCount(1);
  await page.goto(lab + '?lens=git#결과-0');
  await page.locator('[id="결과-0"]').locator('a[href*="b32-lab"]').first().click();
  await page.getByRole('link', { name: /B3-2 Lab의 이전 화면/ }).click();
  await expect(page).toHaveURL(new RegExp('lens=git#(?:결과|%EA%B2%B0%EA%B3%BC)-0$'));
});

test('직접 연 탐구와 주소 복구에서 관점을 유지하거나 명시적으로 복구한다', async ({ page }) => {
  await page.goto(story + '?side=rest-5&lens=git');
  await expect(slide(page).locator('.v07-slide-title').getByText('직접 연 탐구')).toBeVisible();
  await expect(page.getByRole('link', { name: '미션 연결 단위로' })).toHaveCount(0);
  await page.goto(story + '?unit=cli-entry&lens=git');
  await expect(page).toHaveURL(/unit=cli-entry&lens=python$/);
  await expect(page.getByText(/Python 관점으로 열었습니다/)).toBeVisible();
  for (const [before, after] of [['?path=main&step=M10', '?unit=api-request'], ['?path=side&step=SQ03-4', '?side=rest-3'],
    ['?path=side&step=SQ05-2', ''], ['?scene=4&screen=6', '?unit=http-response'], ['?axis=git', '?lens=git']]) {
    await page.goto(story + before);
    await expect(page).toHaveURL(new URL(story + after, page.url()).href);
    await expect(page.getByRole('button', { name: '안내 닫기' })).toBeVisible();
  }
});

test('검증 시나리오와 설명·인덱스 상태가 서로 간섭하지 않는다', async ({ page }) => {
  await page.goto(story + '?unit=validate-exit');
  const title = await slide(page).getByRole('heading', { level: 1 }).textContent();
  await visual(page).getByRole('button', { name: /① 200/ }).click();
  await visual(page).getByRole('button', { name: /② 200/ }).click();
  await expect(visual(page).locator('[data-visual-result]')).toContainText('종료 코드 1');
  await visual(page).getByRole('button', { name: /③ 400/ }).click();
  await expect(page).toHaveURL(/unit=validate-exit$/);
  await expect(slide(page).getByRole('heading', { level: 1 })).toHaveText(title!);
  await expect(position(page)).toHaveText('Main 13 / 14');
  await page.keyboard.press('p');
  await expect(page.getByRole('region', { name: /검증·후처리/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(open(page)).toBeFocused();
  await page.getByRole('button', { name: /학습 인덱스/ }).click();
  await page.getByRole('navigation', { name: '학습 인덱스', exact: true }).getByRole('button', { name: '닫기' }).click();
  await expect(visual(page).getByRole('button', { name: /③ 400/ })).toHaveAttribute('aria-pressed', 'true');
  await next(page).click();
  await slide(page).getByRole('button', { name: /^← 이전/ }).click();
  await expect(visual(page).getByRole('button', { name: /② 200/ })).toHaveAttribute('aria-pressed', 'true');
});

test('CRUD 조건 선택은 같은 화면에서 PATCH·삭제·연속 삭제를 재현한다', async ({ page }) => {
  await page.goto(story + '?side=rest-3&lens=ai');
  await visual(page).getByRole('button', { name: 'PATCH', exact: true }).click();
  await visual(page).getByRole('button', { name: '가상 요청 보내기' }).click();
  await expect(visual(page).locator('[data-visual-result]')).toContainText('200 OK');
  await expect(visual(page).locator('[data-visual-result]')).toContainText('CRUD · 고치기');
  await visual(page).getByRole('button', { name: 'DELETE', exact: true }).click();
  const send = visual(page).getByRole('button', { name: '가상 요청 보내기' });
  await send.click();
  await expect(visual(page).locator('[data-visual-result]')).toContainText('204 No Content');
  await visual(page).getByText(/요청 JSON · 응답 헤더와 본문/).click();
  await expect(visual(page).getByLabel('응답 본문')).toHaveText('(본문 없음)');
  await send.click();
  await expect(visual(page).locator('[data-visual-result]')).toContainText('404 Not Found');
  await expect(page).toHaveURL(/side=rest-3&lens=ai$/);
  await expect(position(page)).toContainText('3 / 5');
});

test('모바일 인덱스 drawer의 초점·Esc 복귀와 라디오 키보드 탐색', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(story);
  const overall = page.getByRole('radio', { name: '전체', exact: true });
  await overall.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Git', exact: true })).toBeChecked();
  await page.getByRole('link', { name: /^시작:/ }).click();
  const trigger = page.getByRole('button', { name: '학습 인덱스', exact: true });
  await trigger.click();
  const drawer = page.getByRole('dialog', { name: '학습 인덱스' });
  await expect(drawer.getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const [width, height] of [[1280, 720], [1440, 900], [390, 844], [360, 740]]) {
  for (const theme of ['dark', 'light']) {
    test(`${width}×${height} ${theme} 발표 높이 및 가로 넘침`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(value => localStorage.setItem('codyssey-presentation-theme', value), theme);
      for (const query of ['', '?unit=git-result&lens=python', '?unit=validate-exit', '?side=rest-3&lens=ai']) {
        await page.goto(story + query);
        await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme', theme);
        if (query.includes('rest-3')) {
          await visual(page).getByRole('button', { name: 'PATCH', exact: true }).click();
          await visual(page).getByRole('button', { name: '가상 요청 보내기' }).click();
        }
        if (query) {
          const box = await page.locator(width >= 1000 ? '.v07-where' : '.v07-where .v07-graph').boundingBox();
          expect(box!.height).toBeLessThanOrEqual(width >= 1000 ? 96 : 64);
          if (width === 1280) {
            const figure = (await visual(page).boundingBox())!;
            const visible = Math.max(0, Math.min(height, figure.y + figure.height) - Math.max(0, figure.y));
            expect(visible / figure.height).toBeGreaterThanOrEqual(0.6);
            if (query.includes('validate-exit') || query.includes('rest-3')) {
              const result = (await visual(page).locator('[data-visual-result]').boundingBox())!;
              expect(result.y + result.height).toBeLessThanOrEqual(height);
            }
          }
          if (width === 1440) {
            const navigation = (await slide(page).getByRole('navigation', { name: '슬라이드 탐색' }).boundingBox())!;
            test.info().annotations.push({ type: 'presentation-bottom', description: `${query}: ${Math.round(navigation.y + navigation.height)}px` });
          }
        }
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        if (capture) await page.screenshot({ path: `${capture}/${width}-${theme}-${query.match(/(?:unit|side)=([^&]+)/)?.[1] ?? 'hub'}.png` });
      }
    });
  }
}
