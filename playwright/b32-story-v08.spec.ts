import { expect, test, type Page } from '@playwright/test';

const otherEditions = ['B32_V07', 'B32_V06', 'B32_V05', 'B32_V04', 'B32_V02', 'B32_REVIEW', 'B32_PUBLIC_RELEASE'];
test.skip(otherEditions.some(name => process.env[name] === '1'), 'Run against the default dev server or with B32_V08=1.');

const mission = '/missions/main-M06';
const story = mission + '/story';
const map = story + '/concepts';
const deck = (page: Page) => page.locator('.b32-v08 .v07-deck');
const visual = (page: Page) => deck(page).locator('main [data-v07-visual]');
const flow = (page: Page) => deck(page).locator('.flow');
const explain = (page: Page) => deck(page).locator('.v07-explanation');
const menu = (page: Page) => page.getByRole('navigation', { name: '미션 학습 메뉴' });

async function hashIs(page: Page, path: string) {
  await expect.poll(() => new URL(page.url()).hash).toBe('#' + path);
}

async function openUnit(page: Page, unit: string) {
  await page.goto('/#' + story + '?unit=' + unit);
  await expect(deck(page)).toHaveAttribute('data-slide', unit);
}

const main = [
  ['intro', 'user', ''], ['git-ask', 'git', '묻기'], ['git-result', 'git', '결과'], ['context', 'context', ''],
  ['prompt', 'request', '규칙'], ['request-json', 'request', '본문'], ['api-request', 'request', '전송'],
  ['temperature', 'inside', ''], ['max-tokens', 'inside', ''], ['http-response', 'response', '판정'],
  ['response-extract', 'response', '꺼내기'], ['validate-exit', 'verify', ''], ['human-judgment', 'judge', ''],
];

test('전체 관점 13장면을 흐름 띠와 키보드 이동으로 순서대로 학습한다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#' + story);
  await expect(page.getByRole('heading', { name: 'Main Quest · 13' })).toBeVisible();
  await page.getByText('공식 학습 목표와 강의 안내', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'B3-2 개념지도', exact: true })).toHaveAttribute('href', '#' + map);
  await page.getByRole('link', { name: /^시작:/ }).click();
  for (const [i, [id, stage, tick]] of main.entries()) {
    await expect(deck(page)).toHaveAttribute('data-slide', id);
    await expect(flow(page)).toHaveAttribute('data-stage', stage);
    if (tick) await expect(flow(page).locator('.sub .on')).toContainText(tick);
    await expect(flow(page)).toHaveAttribute('aria-label', new RegExp('지금 .*장면 ' + (i + 1) + ' / 13'));
    await expect(flow(page).locator('a,button')).toHaveCount(0);
    if (i > 0) await expect(flow(page).locator('.done').first()).toBeVisible();
    await expect(visual(page)).toHaveCount(1);
    if (id === 'temperature') await expect(flow(page)).toHaveAttribute('aria-label', /외부 AI 안 · 개념 시뮬레이션/);
    if (i < main.length - 1) {
      await deck(page).getByRole('heading', { level: 1 }).focus();
      await page.keyboard.press(i % 2 ? 'PageDown' : 'ArrowRight');
    }
  }
  const goals = page.getByRole('region', { name: '목표 되짚기' });
  await expect(goals.getByRole('listitem')).toHaveCount(5);
  await goals.getByRole('link', { name: '10', exact: true }).click();
  await hashIs(page, story + '?unit=http-response');
  await deck(page).getByRole('heading', { level: 1 }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(deck(page)).toHaveAttribute('data-slide', 'max-tokens');
});

test('params 별칭과 Python의 이어받기 문장을 보존한다', async ({ page }) => {
  await openUnit(page, 'request-json');
  await expect(deck(page).locator('.v08-lead')).toContainText('앞 장면의 규칙(system)과 Git 문맥(user)');
  await page.goto('/#' + story + '?unit=params&lens=python&ret=context');
  await hashIs(page, story + '?unit=request-json&lens=python&ret=context');
  await expect(deck(page).locator('.v08-lead')).toContainText('앞 장면의 Git 문맥(user)과 미리 정해 둔 원하는 글의 규칙');
  await expect(deck(page).locator('.v08-lead').getByRole('link', { name: '전체 관점 장면 5' })).toHaveAttribute('href', '#' + story + '?unit=prompt');
  await expect(deck(page).getByText(/이전 화면.*요청 JSON.*합쳐졌습니다/)).toBeVisible();
  await expect(flow(page)).toHaveAttribute('aria-label', /장면 5 \/ 9/);
});

test('Git과 HTTP의 성공 여부 값과 내용은 사례에 따라 바뀐다', async ({ page }) => {
  await openUnit(page, 'git-result');
  const git = visual(page);
  await expect(git.locator('.lane.exit')).toContainText('종료 코드 0');
  await expect(git.locator('.lane').filter({ hasText: 'stdout 통로' })).toContainText('M README.md');
  const changed = git.getByRole('radio', { name: /① 변경 있음/ });
  await changed.focus();
  await page.keyboard.press('ArrowRight');
  await expect(git.getByRole('radio', { name: /② 변경 없음/ })).toBeFocused();
  await expect(git.locator('[aria-live]')).toContainText('외부 AI 요청 0');
  await git.getByRole('radio', { name: /③ stderr/ }).click();
  await expect(git.locator('[aria-live]')).toContainText('종료 코드 0이면 성공');
  await git.getByRole('radio', { name: /④ 실패/ }).click();
  await expect(git.locator('.lane.exit')).toContainText('종료 코드 128');
  await expect(git.locator('[aria-live]')).toContainText('프로그램 종료 코드 1');

  await openUnit(page, 'http-response');
  const http = visual(page);
  await expect(http.locator('.envelope')).toContainText('상태 코드 200');
  await http.getByRole('radio', { name: /② 400/ }).click();
  await expect(http.locator('[aria-live]')).toContainText('AI API 응답 오류 (HTTP 400)');
  await http.getByRole('radio', { name: /③ 401/ }).click();
  await expect(http.locator('[aria-live]')).toContainText('권한 오류 (HTTP 401)');
  await http.getByRole('radio', { name: /④ 응답 없음/ }).click();
  await expect(http.locator('.envelope')).toHaveCount(0);
  await expect(http.locator('.broken')).toContainText('상태 코드도 없음');
  await expect(http.locator('[aria-live]')).toContainText('요청 횟수 1 · 종료 코드 1');
});

test('Safe Mode의 통과, 멈춤, 가림을 비교한다', async ({ page }) => {
  await openUnit(page, 'context');
  const sim = visual(page);
  await sim.getByText('Git 문맥 535자', { exact: true }).click();
  await expect(sim.locator('details[open] pre')).toContainText('Unstaged diff:');
  await sim.getByRole('radio', { name: /가상 .env/ }).click();
  await expect(sim.locator('.checks .skip')).toHaveCount(4);
  await expect(sim.locator('.col.out')).toContainText('AI API 요청 횟수: 0');
  await sim.getByRole('radio', { name: /가상 이메일/ }).click();
  await expect(sim.locator('.col.in')).toContainText('student@example.com');
  await expect(sim.locator('.col.out')).toContainText('[REDACTED EMAIL]');
  await expect(sim.locator('.checks .mask')).toHaveCount(1);
});

test('요청 JSON은 설정을 생략·포함하며 범위 밖이면 만들지 않는다', async ({ page }) => {
  await openUnit(page, 'request-json');
  const sim = visual(page);
  await expect(sim.locator('.jrow.absent')).toHaveCount(2);
  await sim.getByRole('radio', { name: /0\.2 · max_tokens 500/ }).click();
  await expect(sim.locator('.jrow').filter({ hasText: '"temperature"' })).toContainText('0.2');
  await expect(sim.locator('.jrow').filter({ hasText: '"max_tokens"' })).toContainText('500');
  await sim.getByRole('radio', { name: /temperature 3 지정/ }).click();
  await expect(sim.locator('.json')).toHaveCount(0);
  await expect(sim.locator('.gate.stop')).toContainText('입력값 temperature 3');
  await expect(sim.locator('.col.out')).toContainText('AI API 요청 횟수: 0');
});

test('출력 검증은 필수 구조·테스트 주장 거부와 거짓 주장 통과를 구분한다', async ({ page }) => {
  await openUnit(page, 'validate-exit');
  const sim = visual(page);
  await expect(sim.locator('.post')).toContainText('실행 권장 한 줄');
  await expect(sim.locator('.exit')).toContainText('0');
  await sim.getByRole('radio', { name: /How to Test 없음/ }).click();
  await expect(sim.locator('.checks .skip')).toHaveCount(3);
  await expect(sim.locator('.exit')).toContainText('1');
  await sim.getByRole('radio', { name: /테스트를 통과했습니다/ }).click();
  await expect(sim.locator('.checks .stop')).toContainText('테스트 수행 주장');
  await expect(sim.locator('.col.out')).toContainText('AI API 요청 횟수: 1');
  await sim.getByRole('radio', { name: /검증을 마쳤습니다/ }).click();
  await expect(sim.locator('.checks .pass')).toHaveCount(4);
  await expect(sim.locator('p.warn')).toContainText('형식 통과 ≠ 사실');
  await expect(sim.locator('.exit')).toContainText('0');
});

test('temperature와 max_tokens의 기존 조작을 유지한다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openUnit(page, 'temperature');
  const temperature = visual(page);
  const base = await temperature.locator('.v07-probabilities li strong').first().textContent();
  await temperature.getByRole('button', { name: '0.2', exact: true }).click();
  await expect(temperature.getByRole('slider', { name: 'temperature' })).toHaveValue('0.2');
  await expect(temperature.locator('.v07-probabilities li strong').first()).not.toHaveText(base!);
  await temperature.getByRole('button', { name: '0에 가까워지면' }).click();
  await expect(temperature.getByRole('slider')).toHaveAttribute('aria-valuetext', '0 · 극한');

  await openUnit(page, 'max-tokens');
  const tokens = visual(page);
  const validation = tokens.locator('dd[role="status"]');
  await expect(tokens.getByRole('slider')).toHaveValue('20');
  await expect(validation).not.toContainText('통과');
  await tokens.getByRole('button', { name: '52', exact: true }).click();
  await expect(tokens.getByRole('slider')).toHaveValue('52');
  await expect(validation).toContainText('통과 · How to Test를 정해진 문구로 교체');
  await tokens.getByRole('button', { name: '80', exact: true }).click();
  await tokens.getByRole('button', { name: '생성 시작' }).click();
  await expect(tokens.locator('dd')).toContainText(['57 / 80', '답변 완성', '통과 · How to Test를 정해진 문구로 교체']);
});

test('P 패널의 비교 그림과 발표자 노트, 요청 규칙 및 포커스를 검증한다', async ({ page }) => {
  await openUnit(page, 'git-result');
  await deck(page).getByRole('heading', { level: 1 }).focus();
  await page.keyboard.press('p');
  const panel = explain(page);
  await expect(panel).toBeVisible();
  await expect(panel.locator('header h2')).toBeFocused();
  await expect(panel.locator('.v08-compare .chan')).toHaveCount(2);
  await expect(panel.locator('.v08-compare [data-case="1"]')).toHaveCount(2);
  await expect(panel.locator('.v08-compare button')).toHaveCount(0);
  const notes = panel.locator('details').filter({ has: page.getByText('발표자 노트', { exact: true }) });
  await expect(notes).not.toHaveAttribute('open');
  await notes.locator('summary').click();
  await expect(notes).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(deck(page).getByRole('button', { name: '설명 보기 (P)' })).toBeFocused();

  await openUnit(page, 'request-json');
  await deck(page).getByRole('button', { name: '설명 보기 (P)' }).click();
  const full = panel.locator('details').filter({ has: page.getByText('커밋 작성 규칙 전문', { exact: true }) });
  await full.locator('summary').click();
  await expect(full.locator('pre')).toContainText('You write Git commit messages in Korean.');
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844]]) {
  test(width + 'px에서 P 패널의 비교 그림이 행 순서를 지키고 글자가 겹치거나 잘리지 않는다', async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ['git-result', 'http-response']) {
      await openUnit(page, id);
      await deck(page).getByRole('button', { name: '설명 보기 (P)' }).click();
      const comparison = explain(page).locator('.v08-compare');
      await expect(comparison).toBeVisible();
      await expect(comparison.locator(':scope > section')).toHaveCount(2);
      const { stacked, ordered, overlaps, clipped } = await comparison.evaluate(async root => {
        await document.fonts.ready;
        const width = root.getBoundingClientRect().width;
        const [git, http] = Array.from(root.children, child => child.getBoundingClientRect());
        const stacked = http.top >= git.bottom && git.width >= width - 2 && http.width >= width - 2;
        const rowGroups = root.querySelectorAll('.chan.git .lanes, .chan.http .envelope, .chan.http .v08-response-row');
        const ordered = Array.from(rowGroups).every(group => {
          const rows = Array.from(group.children, child => child.getBoundingClientRect());
          return rows.every((row, index) => index === 0 || row.top >= rows[index - 1].bottom - 2);
        });
        const range = document.createRange();
        const leaves = Array.from(root.querySelectorAll('*')).flatMap(element => {
          const text = element.textContent?.trim();
          if (element.childElementCount || !text) return [];
          range.selectNodeContents(element);
          const boxes = Array.from(range.getClientRects()).filter(box => box.width > 0 && box.height > 0);
          const { scrollWidth, clientWidth } = element;
          const { textOverflow } = getComputedStyle(element);
          return boxes.length ? [{ text, boxes, scrollWidth, clientWidth, textOverflow }] : [];
        });
        const overlaps: string[][] = [];
        for (const [index, leaf] of leaves.entries()) {
          for (const other of leaves.slice(index + 1)) {
            const intersects = leaf.boxes.some(a => other.boxes.some(b =>
              Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2));
            if (intersects) overlaps.push([leaf.text, other.text]);
          }
        }
        const clipped = leaves
          .filter(leaf => leaf.scrollWidth > leaf.clientWidth || leaf.textOverflow !== 'clip')
          .map(({ text, scrollWidth, clientWidth, textOverflow }) => ({ text, scrollWidth, clientWidth, textOverflow }));
        return { stacked, ordered, overlaps, clipped };
      });
      expect(stacked, id).toBe(true);
      expect(ordered, id).toBe(true);
      expect(overlaps, id).toEqual([]);
      expect(clipped, id).toEqual([]);
    }
  });
}

test('Lab 06과 용어사전의 이전 주소가 요청 JSON으로 돌아온다', async ({ page }) => {
  await page.goto('/#' + mission + '/lab/06?from=params');
  const back = page.locator('.b32-lab-back');
  await expect(back).toHaveAttribute('href', '#' + story + '?unit=request-json&from-lab=06');
  await back.click();
  await expect(deck(page).getByText('Lab 06에서 돌아왔습니다.', { exact: false })).toBeVisible();

  await page.goto('/#/terms/json?b32-story=unit%3Dparams%26lens%3Dai');
  await page.getByRole('link', { name: /B3-2 학습으로 돌아가기/ }).click();
  await hashIs(page, story + '?unit=request-json&lens=ai');
  await expect(page.locator('.b32-v08.v07-story')).toHaveAttribute('data-lens', 'ai');
});

test('지도 N27의 정규화된 관련 Scene과 스토리 복귀가 유지된다', async ({ page }) => {
  const origin = 'unit=params&lens=python&ret=context&from-lab=06';
  const canonical = origin.replace('params', 'request-json');
  const mapQuery = '?node=N27&story=' + encodeURIComponent(origin);
  await page.goto('/#' + map + mapQuery);
  const related = page.locator('.cm-scenes').getByRole('link', { name: /요청 JSON/ });
  await expect(related).toHaveCount(1);
  await expect(related).toHaveAttribute('href', '#' + story + '?unit=request-json&lens=python');
  await menu(page).getByText('학습자료', { exact: true }).click();
  await menu(page).getByRole('link', { name: '미션 스토리', exact: true }).click();
  await hashIs(page, story + '?' + canonical);
  await menu(page).getByText('학습자료', { exact: true }).click();
  await menu(page).getByRole('link', { name: '개념지도', exact: true }).click();
  await hashIs(page, map + '?node=N27&story=' + encodeURIComponent(canonical));
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]]) {
  test(width + 'px에서 대표 장면과 P 패널이 가로로 넘치지 않는다', async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ['intro', 'git-result', 'context', 'request-json', 'http-response', 'validate-exit', 'human-judgment']) {
      await openUnit(page, id);
      const maxHeight = width >= 1000 ? 80 : 56;
      expect((await flow(page).boundingBox())?.height).toBeLessThanOrEqual(maxHeight);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    await openUnit(page, 'http-response');
    await page.addInitScript(() => localStorage.setItem('codyssey-presentation-theme', 'light'));
    await page.reload();
    await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme', 'light');
    await deck(page).getByRole('button', { name: '설명 보기 (P)' }).click();
    await expect(explain(page).locator('.v08-compare')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });
}
