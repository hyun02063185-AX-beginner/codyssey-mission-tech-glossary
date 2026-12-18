import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const otherEditions = ['B32_V07', 'B32_V06', 'B32_V05', 'B32_V04', 'B32_V02', 'B32_REVIEW', 'B32_PUBLIC_RELEASE'];
test.skip(otherEditions.some(name => process.env[name] === '1'), 'Run against the default dev server or with B32_V08=1.');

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

const mission = '/missions/main-M06';
const story = mission + '/story';
const map = story + '/concepts';
const deck = (page: Page) => page.locator('.b32-v08 .v07-deck');
const visual = (page: Page) => deck(page).locator('main [data-v07-visual]');
const flow = (page: Page) => deck(page).locator('.flow');
const explain = (page: Page) => page.locator('.b32-v08 .v07-explanation');
const topNav = (page: Page) => deck(page).getByRole('navigation', { name: '장면 이동 (위)' });
const bottomP = (page: Page) => deck(page).getByRole('navigation', { name: '장면 이동 (아래)' })
  .getByRole('button', { name: '설명 보기 (P)', exact: true });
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
  await page.getByRole('region', { name: '선택한 관점' }).getByRole('link', { name: /^시작:/ }).click();
  for (const [i, [id, stage, tick]] of main.entries()) {
    await expect(deck(page)).toHaveAttribute('data-slide', id);
    await expect(topNav(page)).toContainText('Main ' + (i + 1) + ' / 13');
    if (id === 'intro') await expect(flow(page)).toHaveCount(0);
    else {
      await expect(flow(page)).toHaveAttribute('data-stage', stage);
      if (tick) await expect(flow(page).locator('.sub .on')).toContainText(tick);
      await expect(flow(page)).toHaveAttribute('aria-label', new RegExp('지금 .*장면 ' + (i + 1) + ' / 13'));
      await expect(flow(page).locator('.count, a, button')).toHaveCount(0);
      await expect(flow(page)).not.toContainText('장면 ' + (i + 1) + ' / 13');
      await expect(flow(page).locator('ol .done').first()).toBeVisible();
    }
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

test('PC Intro는 여덟 노드를 두 줄의 U자로 배치한다', async ({ page }) => {
  for (const width of [1920, 1440, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await openUnit(page, 'intro');
    const nodes = visual(page).locator('.r2-overview-flow > [data-flow-stage]');
    await expect(nodes).toHaveCount(8);
    const boxes = await nodes.evaluateAll(elements => elements.map(element => {
      const { x, y, right, bottom, width, height } = element.getBoundingClientRect();
      return { x, y, right, bottom, width, height };
    }));
    const [user, git, context, request, inside, response, verify, judge] = boxes;
    expect(new Set(boxes.map(box => `${box.x}:${box.y}`)).size, String(width)).toBe(8);
    expect(boxes.every(box => box.width > 0 && box.height > 0)).toBe(true);
    expect([git.y, context.y, request.y, inside.y]).toEqual([user.y, user.y, user.y, user.y]);
    expect(response.y).toBeGreaterThan(request.bottom);
    expect([verify.y, judge.y]).toEqual([response.y, response.y]);
    expect(inside.x).toBeGreaterThan(Math.max(...boxes.filter(box => box !== inside).map(box => box.right)));
    expect(inside.bottom).toBe(response.bottom);
    expect(response.x).toBeGreaterThan(verify.x);
    expect(verify.x).toBeGreaterThan(judge.right);
    expect(judge.width).toBeGreaterThan(user.width + git.width);
    await visual(page).getByText('실제 출력 전체 보기', { exact: true }).click();
    const drafts = visual(page).locator('.r2-intro-full pre[data-output="commit"], .r2-intro-full pre[data-output="pr"]');
    await expect(drafts).toHaveCount(2);
    for (const draft of await drafts.all()) {
      await expect(draft).toHaveCSS('white-space', 'pre-wrap');
      expect(await draft.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
    }
  }
});

test('params 별칭과 Python의 이어받기 문장을 보존한다', async ({ page }) => {
  await openUnit(page, 'request-json');
  await expect(deck(page).locator('.v08-lead')).not.toContainText('앞 장면의 규칙(system)과 Git 문맥(user)');
  await bottomP(page).click();
  await expect(explain(page)).toContainText('앞 장면의 규칙(system)과 Git 문맥(user)');
  await page.goto('/#' + story + '?unit=params&lens=python&ret=context');
  await hashIs(page, story + '?unit=request-json&lens=python&ret=context');
  await bottomP(page).click();
  await expect(explain(page)).toContainText('앞 장면의 Git 문맥(user)과 미리 정해 둔 원하는 글의 규칙');
  await expect(explain(page).getByRole('link', { name: '전체 관점 장면 5' })).toHaveAttribute('href', '#' + story + '?unit=prompt');
  await page.keyboard.press('Escape');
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

test('경우별 출처를 본문에서 바꾸고 장면 공통 출처를 P에 유지한다', async ({ page }) => {
  await openUnit(page, 'context');
  const source = deck(page).locator('.story-source');
  const first = '출처 · 입력과 535자: 실측 2026-11-25 · 검사 동작: 해석 security.py (194a96c)';
  const second = '출처 · 입력: 교육용 가상 예시(README.md 대신 .env를 바꿔 스테이징) · 결과: 시험 입력 D5 2026-12-03 · 해석 security.py:22~23';
  const hint = ' — 장면 공통 출처와 근거 전문은 설명 (P)';
  await expect(source).toHaveText(first + hint);
  await visual(page).getByRole('radio', { name: /가상 .env/ }).click();
  await expect(source).toHaveText(second + hint);
  await source.getByRole('button', { name: '설명 (P)', exact: true }).click();
  const common = explain(page).getByRole('heading', { name: '출처 · 근거 전문', exact: true });
  await expect(common.locator('xpath=following-sibling::*[1][self::p]')).toHaveText('① 입력 · 535자: 실측 2026-11-25 · ② ③: 교육용 가상 예시 · 검사 동작: 해석 security.py (194a96c) · 시험 입력 (② D5 2026-12-03, ③ 정규식 직접 실행 2026-12-10)');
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
  const base = await temperature.locator('.r2-probabilities li strong').first().textContent();
  await temperature.getByRole('button', { name: '0.2', exact: true }).click();
  await expect(temperature.getByRole('slider', { name: 'temperature' })).toHaveValue('0.2');
  await expect(temperature.locator('.r2-probabilities li strong').first()).not.toHaveText(base!);
  await temperature.getByRole('button', { name: '0에 가까워지면' }).click();
  await expect(temperature.locator('output')).toHaveText('0 · 가장 높은 후보만');
  await expect(temperature.getByRole('slider')).toHaveAttribute('aria-valuetext', '0 · 가장 높은 후보만');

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
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await tokens.getByRole('button', { name: '20', exact: true }).click();
  await tokens.getByRole('button', { name: '생성 시작' }).click();
  await expect(validation).toHaveText('생성 중');
  await expect(validation).toContainText('거부');
});

const promptSource = readFileSync('src/b32Story/prompts-v04.txt', 'utf8');
const introSource = readFileSync('content/mission-stories/main-m06/assets/evidence/lab-v0.3-owner-2026-11-25.txt', 'utf8').replace(/\r\n/g, '\n');
const diffSource = readFileSync('content/mission-stories/main-m06/lab-guide-v0.3-r1.md', 'utf8').replace(/\r\n/g, '\n');
const lab03 = diffSource.split('\n## Lab 03.')[1].split('\n## Lab 04.')[0];
const fullIntroDiff = lab03.match(/===== git status =====\n[^\n]*\n===== git diff =====\n([\s\S]*?)\n?===== git diff --cached =====/)![1]
  .split('\n').filter(line => /^\+(?!\+\+)/.test(line)).join('\n');
const lab08 = introSource.split('## Lab 08 ·')[1];
const mainR2 = ['intro', 'prompt', 'temperature', 'max-tokens', 'response-extract', 'human-judgment'];

for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
  test(`${width}px Main 개선 6장면의 글자, 넘침, 실제 출력과 조작 결과`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const root = visual(page).locator('.b32-main-r2');
    const checkLayout = async (id: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), id).toBeLessThanOrEqual(0);
      const metrics = await root.evaluate(element => ({
        tiny: [...element.querySelectorAll<HTMLElement>('*')].filter(node => node.getClientRects().length > 0 &&
          [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) &&
          parseFloat(getComputedStyle(node).fontSize) < 15).map(node => node.textContent),
        smallControls: [...element.querySelectorAll<HTMLElement>('button, summary, input[type="range"]')]
          .filter(node => node.getClientRects().length > 0 && (node.getBoundingClientRect().width < 44 || node.getBoundingClientRect().height < 44))
          .map(node => node.textContent || node.getAttribute('aria-label')),
      }));
      expect(metrics.tiny, id).toEqual([]);
      expect(metrics.smallControls, id).toEqual([]);
    };
    const noInternalScroll = async (selector: string) => {
      const code = root.locator(selector);
      await expect(code).toHaveCSS('white-space', 'pre-wrap');
      const overflow = await code.evaluate(element => [element.scrollWidth - element.clientWidth, element.scrollHeight - element.clientHeight]);
      expect(overflow[0]).toBeLessThanOrEqual(0);
      expect(overflow[1]).toBeLessThanOrEqual(0);
    };
    for (const id of mainR2) {
      await openUnit(page, id);
      await expect(root).toBeVisible();
      await checkLayout(id);
      if (id === 'intro') {
        await expect(root.locator('details')).not.toHaveAttribute('open');
        await root.getByText('실제 출력 전체 보기', { exact: true }).click();
        await expect(root.locator('[data-output="diff"]')).toHaveText(' (기존 마지막 줄 …)\n' + fullIntroDiff);
        expect(await root.locator('[data-output="diff"]').textContent()).toBe(' (기존 마지막 줄 …)\n' + fullIntroDiff);
        for (const kind of ['commit', 'pr']) {
          const opening = `=== 검토용 초안: ${kind.toUpperCase()} ===`;
          const start = lab08.indexOf(opening);
          const end = lab08.indexOf('AI API 요청 횟수: 1', start) + 'AI API 요청 횟수: 1'.length;
          expect(await root.locator(`[data-output="${kind}"]`).textContent()).toBe(lab08.slice(start, end));
          await noInternalScroll(`[data-output="${kind}"]`);
        }
        await checkLayout(id + ' 실제 출력');
      } else if (id === 'prompt') {
        for (const kind of ['commit', 'pr']) {
          await root.getByRole('radio', { name: kind === 'commit' ? '커밋' : 'PR', exact: true }).click();
          const original = promptSource.match(new RegExp(`${kind.toUpperCase()}_SYSTEM = """([\\s\\S]*?)"""`))![1];
          const rows = root.locator('.r2-rule-list button');
          await expect(rows).toHaveCount(kind === 'commit' ? 5 : 6);
          for (const row of await rows.all()) {
            await row.click();
            await expect(row).toHaveAttribute('aria-pressed', 'true');
            expect(await root.locator('.r2-prompt').textContent()).toBe(original);
            await noInternalScroll('.r2-prompt');
            if ((await row.textContent())!.includes('프롬프트에 없음')) {
              await expect(root.locator('.r2-prompt mark')).toHaveCount(0);
              await expect(root.locator('.r2-match-note')).toContainText('프롬프트에 없음');
            } else await expect(root.locator('.r2-prompt mark')).toHaveCount(1);
          }
        }
      } else if (id === 'temperature') {
        const tracks = root.locator('.r2-probability-track');
        await expect(tracks).toHaveCount(4);
        for (const track of await tracks.all()) expect((await track.boundingBox())!.height).toBeGreaterThanOrEqual(36);
        await expect(root.locator('[data-unsupported]')).toContainText('변경에 없는 내용');
        const [axis, bar] = [(await root.locator('.r2-scale').boundingBox())!, (await tracks.first().boundingBox())!];
        expect([axis.x, axis.width], '0~100% 눈금과 막대의 시작 · 폭').toEqual([bar.x, bar.width]);
      } else if (id === 'max-tokens') {
        const controlsTop = () => root.locator('.r2-controls').evaluate(element => element.getBoundingClientRect().top - element.closest('.b32-main-r2')!.getBoundingClientRect().top);
        const initialTop = await controlsTop();
        for (const [limit, count, state, verdict] of [[20, 20, 'cut', 'reject'], [52, 52, 'cut', 'pass'], [80, 57, 'complete', 'pass']] as const) {
          await root.getByRole('button', { name: String(limit), exact: true }).click();
          await root.getByRole('button', { name: '생성 시작' }).click();
          await expect(root.getByRole('slider')).toHaveAttribute('aria-valuetext', `${limit} 교육용 단위`);
          await expect(root.locator('.r2-token-summary dd')).toContainText(`${count} / ${limit}`);
          await expect(root.locator('.r2-token-status dd').first()).toHaveAttribute('data-state', state);
          await expect(root.locator('.r2-token-status dd').first()).toHaveText(state === 'cut' ? '한도 도달' : '답변 완성');
          await expect(root.locator('dd[role="status"]')).toHaveAttribute('data-state', verdict);
          await expect(root.locator('dd[role="status"]')).toContainText(verdict === 'reject' ? '거부' : '통과');
          await expect(root.locator(state === 'cut' ? '.r2-cut' : '.r2-finished')).toBeVisible();
          expect(await controlsTop()).toBeCloseTo(initialTop, 0);
          await checkLayout(id + ' ' + limit);
        }
      } else if (id === 'response-extract') {
        await noInternalScroll('.r2-response-json');
        const parsed = JSON.parse((await root.locator('.r2-response-json').textContent())!);
        expect(parsed.choices[0].message.content).toBe('안녕하세요! 저는 AI 어시스턴트입니다. …');
        expect(parsed.choices[0].finish_reason).toBe('stop');
        expect(parsed.usage.total_tokens).toBe(109);
        await expect(root.locator('[data-path-mark]')).toHaveCount(4);
        await expect(root.locator('[data-unused]')).toHaveCount(2);
      } else {
        await expect(root.locator('.r2-draft-rows li')).toHaveCount(3);
        await expect(root.locator('.r2-draft-rows li[data-verdict="grounded"]')).toContainText('diff에 근거 있음');
        await expect(root.locator('.r2-draft-rows li[data-verdict="guess"]')).toContainText('AI의 추측');
        await expect(root.locator('.r2-draft-rows li[data-verdict="inserted"]')).toContainText('테스트 기록 아님');
      }
      await checkLayout(id + ' 조작 후');
    }
  });
}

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
  await expect(bottomP(page)).toBeFocused();

  await openUnit(page, 'request-json');
  await bottomP(page).click();
  const full = panel.locator('details').filter({ has: page.getByText('커밋 작성 규칙 전문', { exact: true }) });
  await full.locator('summary').click();
  await expect(full.locator('pre')).toContainText('You write Git commit messages in Korean.');
});

test('1920px에서 P와 인덱스 레일이 본문 폭을 유지하고 펼친 인덱스에서 Esc로 돌아온다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openUnit(page, 'context');
  const panel = explain(page);
  const topP = topNav(page).getByRole('button', { name: '설명 (P)', exact: true });
  const index = topNav(page).getByRole('button', { name: '학습 인덱스' });
  const indexSlot = page.locator('.story-index-slot');
  const modals = page.locator('.story-dock-panel:modal');
  const pageWidth = () => deck(page).locator('main').evaluate(element => {
    const style = getComputedStyle(element);
    return element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  });

  expect(await pageWidth()).toBe(1280);
  await index.click();
  await expect(indexSlot).toHaveAttribute('data-story-index', 'dock');
  await expect(indexSlot.getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
  expect(await pageWidth()).toBe(1280);
  await page.keyboard.press('p');
  await expect(panel).toHaveAttribute('data-story-p', 'dock');
  await expect(topP).toHaveAttribute('aria-expanded', 'true');
  await expect(bottomP(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(topP).toHaveAttribute('aria-controls', 'v07-explanation');
  await expect(bottomP(page)).toHaveAttribute('aria-controls', 'v07-explanation');
  await expect(indexSlot).toHaveAttribute('data-story-index', 'rail');
  await expect(modals).toHaveCount(0);
  expect(await pageWidth()).toBe(1280);

  const rail = page.getByRole('button', { name: '학습 인덱스 펼치기' });
  await rail.click();
  await expect(modals).toHaveCount(1);
  await expect(modals.getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(modals).toHaveCount(0);
  await expect(rail).toBeFocused();
  await expect(indexSlot).toHaveAttribute('data-story-index', 'rail');
  expect(await pageWidth()).toBe(1280);

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(modals).toHaveCount(1);
  await expect(indexSlot).toHaveAttribute('data-story-index', 'drawer');
  await expect(panel).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(index).toBeFocused();
  await expect(modals).toHaveCount(0);
});

test('P를 먼저 열어도 실제 프레임 1776px에서 레일, 2008px에서 인덱스 도킹으로 바뀐다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openUnit(page, 'context');
  const topP = topNav(page).getByRole('button', { name: '설명 (P)', exact: true });
  const index = topNav(page).getByRole('button', { name: '학습 인덱스', exact: true });
  const frame = page.locator('.story-dock-frame');
  const indexSlot = page.locator('.story-index-slot');
  const measuredWidth = () => frame.evaluate(element => element.getBoundingClientRect().width);
  const gutter = 1920 - await measuredWidth();
  await topP.click();
  await expect(explain(page)).toHaveAttribute('data-story-p', 'dock');
  await index.click();
  await expect(indexSlot).toHaveAttribute('data-story-index', 'rail');
  await expect(indexSlot.getByRole('button', { name: '학습 인덱스 펼치기' })).toBeVisible();

  for (const [width, mode] of [[1775, 'drawer'], [1776, 'rail'], [2007, 'rail'], [2008, 'dock']] as const) {
    await page.setViewportSize({ width: width + gutter, height: 1080 });
    await expect.poll(measuredWidth).toBe(width);
    await expect(explain(page)).toHaveAttribute('data-story-p', 'dock');
    await expect(indexSlot).toHaveAttribute('data-story-index', mode);
    await expect(page.locator('.story-dock-panel:modal')).toHaveCount(mode === 'drawer' ? 1 : 0);
  }
});

for (const width of [1440, 1280]) {
  test(`${width}px에서 P와 인덱스는 한 서랍을 쓰고 스크롤과 포커스를 복원한다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openUnit(page, 'request-json');
    const opener = topNav(page).getByRole('button', { name: '설명 (P)', exact: true });
    const modals = page.locator('.story-dock-panel:modal');
    const frame = page.locator('.story-dock-frame');
    const bodyWidth = () => deck(page).locator('main').evaluate(element => element.getBoundingClientRect().width);
    const headingX = () => deck(page).locator('h1').evaluate(element => element.getBoundingClientRect().x);
    const initialWidth = await bodyWidth();
    const initialX = await headingX();
    const frameWidth = await frame.evaluate(element => element.getBoundingClientRect().width);
    expect(initialWidth).toBe(Math.min(1328, frameWidth));
    await opener.click();
    await expect(modals).toHaveCount(1);
    await expect(explain(page).locator('h2')).toBeFocused();
    await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden');
    expect(await headingX()).toBe(initialX);
    await modals.getByRole('button', { name: '학습 인덱스로 전환' }).click();
    await expect(modals).toHaveCount(1);
    await expect(modals.getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
    await page.keyboard.press('p');
    await expect(modals).toHaveCount(1);
    await expect(explain(page).locator('h2')).toBeFocused();
    expect(await bodyWidth()).toBe(initialWidth);
    expect(await headingX()).toBe(initialX);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(modals).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden');
  });
}

test('관점 전용 Main 단위에도 같은 이동줄과 패널이 있다', async ({ page }) => {
  for (const [id, lens, total] of [['cli-entry', 'python', 9], ['capture', 'python', 9], ['diff-hunk', 'git', 6]] as const) {
    await page.goto('/#' + story + '?unit=' + id + '&lens=' + lens);
    await expect(page.locator('.story-layout--pc [data-slide="' + id + '"]')).toBeVisible();
    await expect(topNav(page)).toContainText(new RegExp(`Main \\d+ / ${total}`));
    await expect(deck(page).locator('.v08-lead')).not.toBeEmpty();
    await bottomP(page).click();
    await expect(explain(page)).toBeVisible();
    await expect(explain(page).getByRole('heading', { name: '화면에서 옮긴 문장 (원고 그대로)' })).toHaveCount(0);
  }
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844]]) {
  test(width + 'px에서 P 패널의 비교 그림이 행 순서를 지키고 글자가 겹치거나 잘리지 않는다', async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ['git-result', 'http-response']) {
      await openUnit(page, id);
      await bottomP(page).click();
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
      if (id === 'intro') await expect(flow(page)).toHaveCount(0);
      else await expect(flow(page)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    await openUnit(page, 'http-response');
    await page.addInitScript(() => localStorage.setItem('codyssey-presentation-theme', 'light'));
    await page.reload();
    await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme', 'light');
    await bottomP(page).click();
    await expect(explain(page).locator('.v08-compare')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });
}

const restScenes = [
  ['rest-http', 'HTTP 기초'], ['rest-message', 'HTTP 기초'],
  ['rest-methods', 'HTTP 메서드'], ['rest-safe-idem', 'HTTP 메서드'],
  ['rest-resource', 'REST'], ['rest-crud', 'REST'],
  ['rest-sim', '시뮬레이션과 미션 연결'], ['rest-mission', '시뮬레이션과 미션 연결'],
] as const;
const prerequisite = (page: Page) => page.locator('.b32-rest');
const restDeck = (page: Page) => prerequisite(page).locator('.story-deck');
const restVisual = (page: Page) => restDeck(page).locator('.rest-visual');
const restPanel = (page: Page) => prerequisite(page).locator('.story-explanation');
const sceneNav = (page: Page) => restDeck(page).getByRole('navigation', { name: '장면 이동 (아래)' });
const restTop = (page: Page) => restDeck(page).getByRole('navigation', { name: '장면 이동 (위)' });
const openRestPanel = async (page: Page) => {
  await restTop(page).getByRole('button', { name: '설명 (P)', exact: true }).click();
  await expect(restPanel(page)).toBeVisible();
};
const closeRestPanel = async (page: Page) => {
  await restPanel(page).getByRole('button', { name: '닫기', exact: true }).click();
  await expect(restPanel(page)).not.toBeVisible();
};

async function openRest(page: Page, id: string, extras = '') {
  await page.goto('/#' + story + '?side=' + id + extras);
  await expect(restDeck(page)).toHaveAttribute('data-slide', id);
}

test('1920px 사전 학습 장면은 학습자료 메뉴를 닫고 상단 허브 링크에 관점을 유지한다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openRest(page, 'rest-methods', '&lens=python');
  const materials = menu(page).locator('details').filter({ hasText: '학습자료' });
  const hub = restTop(page).getByRole('link', { name: '학습 허브', exact: true });
  await expect(materials).toHaveJSProperty('open', false);
  await expect(hub).toBeVisible();
  await restVisual(page).getByRole('radio', { name: /^DELETE/ }).click({ trial: true });

  await materials.locator('summary').click();
  await expect(materials).toHaveJSProperty('open', true);
  await sceneNav(page).getByRole('button', { name: /^다음:/ }).click();
  await expect(restDeck(page)).toHaveAttribute('data-slide', 'rest-safe-idem');
  await expect(materials).toHaveJSProperty('open', false);
  await expect(hub).toHaveAttribute('href', '#' + story + '?lens=python');
  await hub.click();
  await hashIs(page, story + '?lens=python');
});

test('허브의 두 시작 경로와 사전 학습 여덟 장면을 순서대로 연다', async ({ page }) => {
  await page.goto('/#' + story);
  const first = page.getByRole('region', { name: '사전 필수 학습', exact: true });
  const sideList = page.getByRole('region', { name: 'Side Quest 목록' });
  await expect(first.getByText('장면 8개')).toBeVisible();
  await expect(page.getByRole('region', { name: '사전 필수 학습 목록' }).getByRole('listitem')).toHaveCount(8);
  await expect(sideList.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Practice Lab 목록' }).getByRole('listitem')).toHaveCount(9);
  await expect(page.getByRole('region', { name: '선택한 관점' }).getByRole('link', { name: /^시작:/ }))
    .toHaveAttribute('href', '#' + story + '?unit=intro');
  const start = first.getByRole('link', { name: '시작: HTTP란 무엇인가? →' });
  await start.click();
  await sceneNav(page).getByRole('button', { name: '← 이전: 학습 허브' }).click();
  await hashIs(page, story);
  await start.click();
  for (const [i, [id, stage]] of restScenes.entries()) {
    await expect(restDeck(page)).toHaveAttribute('data-slide', id);
    const progress = restTop(page);
    await expect(progress.getByText(`사전 학습 ${i + 1} / 8`, { exact: true })).toBeVisible();
    await expect(restDeck(page).locator('.story-flow [aria-current="step"]')).toHaveText(stage);
    await expect(restDeck(page).locator('.story-flow li')).toHaveCount(4);
    if (i < restScenes.length - 1) await sceneNav(page).getByRole('button', { name: /^다음:/ }).click();
  }
  await sceneNav(page).getByRole('button', { name: /^← 이전:/ }).click();
  await expect(restDeck(page)).toHaveAttribute('data-slide', 'rest-sim');
  await restDeck(page).getByRole('heading', { level: 1 }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(restDeck(page)).toHaveAttribute('data-slide', 'rest-mission');
  await openRestPanel(page);
  await expect(restPanel(page).getByRole('navigation', { name: '관련 실습' }).getByRole('link')).toHaveCount(2);
  await closeRestPanel(page);
  await sceneNav(page).getByRole('button', { name: '다음: Main Story 시작 →' }).click();
  await hashIs(page, story + '?unit=intro');
});

for (const [lens, first] of [['git', 'git-ask'], ['python', 'cli-entry'], ['ai', 'prompt']]) {
  test(`${lens} 관점에서 사전 학습 뒤 해당 Main 경로를 연다`, async ({ page }) => {
    await page.goto('/#' + story + '?lens=' + lens);
    await expect(page.getByRole('region', { name: '사전 필수 학습 목록' }).getByRole('listitem')).toHaveCount(8);
    await openRest(page, 'rest-mission', '&lens=' + lens);
    await expect(page.getByText('직접 연 탐구', { exact: false })).toHaveCount(0);
    await sceneNav(page).getByRole('button', { name: '다음: Main Story 시작 →' }).click();
    await hashIs(page, story + '?unit=' + first + '&lens=' + lens);
  });
}

for (const [unit, title, nextCopy] of [
  ['api-request', '외부 AI API 요청과 인증', 'B3-2의 실제 요청을 다시 읽는다'],
  ['http-response', 'HTTP 응답: 내용과 성공 여부', 'B3-2가 받은 응답을 다시 읽는다'],
]) {
  test(`사전 학습의 양 끝에서 ${unit} 장면으로 돌아간다`, async ({ page }) => {
    await page.goto('/#' + story + '?unit=' + unit + '&lens=ai');
    await visual(page).getByRole('link', { name: '사전 필수 학습 「HTTP와 REST의 이해」', exact: true }).click();
    await hashIs(page, story + '?side=rest-http&lens=ai&ret=' + unit);
    const label = `${title} 장면으로 돌아가기`;
    const related = prerequisite(page).getByRole('navigation', { name: '관련 경로와 복귀' });
    await expect(related.getByRole('link', { name: `← ${label}`, exact: true }))
      .toHaveAttribute('href', '#' + story + '?unit=' + unit + '&lens=ai');
    await sceneNav(page).getByRole('button', { name: `← 이전: ${label}`, exact: true }).click();
    await hashIs(page, story + '?unit=' + unit + '&lens=ai');
    await openRest(page, 'rest-mission', '&lens=ai&ret=' + unit);
    await expect(restDeck(page).locator('.story-next')).toContainText(nextCopy);
    await sceneNav(page).getByRole('button', { name: `다음: ${label} →`, exact: true }).click();
    await hashIs(page, story + '?unit=' + unit + '&lens=ai');
  });
}

test('메시지 부분, 대표 메서드, CRUD 대응표 행을 키보드와 포인터로 고른다', async ({ page }) => {
  await openRest(page, 'rest-message');
  const parts = restVisual(page).getByRole('radiogroup', { name: '강조할 부분' });
  await expect(parts.getByRole('radio')).toHaveCount(5);
  await parts.getByRole('radio', { name: '메서드' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(parts.getByRole('radio', { name: '상태 코드' })).toBeFocused();
  await expect(parts.getByRole('radio', { name: '상태 코드' })).toHaveAttribute('aria-checked', 'true');
  await expect(restVisual(page).locator('.partnote')).toContainText('응답에만 있다');
  await parts.getByRole('radio', { name: '헤더' }).click();
  await expect(restVisual(page).getByRole('group', { name: 'HTTP 요청 메시지' }).locator('.ln.on')).toHaveCount(4);
  await expect(restVisual(page).getByRole('group', { name: 'HTTP 응답 메시지' }).locator('.ln.on')).toHaveCount(4);
  await openRest(page, 'rest-methods');
  const methods = restVisual(page).getByRole('radiogroup', { name: '메서드 고르기' });
  await expect(methods.getByRole('radio')).toHaveCount(9);
  await methods.getByRole('radio', { name: /^GET/ }).focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(methods.getByRole('radio', { name: /^CONNECT/ })).toBeFocused();
  const diagram = restVisual(page).getByRole('group', { name: 'CONNECT 동작 그림' });
  await expect(diagram).toContainText('CONNECT memo.example:443');
  await expect(diagram).toContainText('TLS 시작');
  await openRestPanel(page);
  await restPanel(page).locator('.deep summary').click();
  const methodTable = restPanel(page).getByRole('region', { name: '아홉 메서드 비교 표' });
  await expect(methodTable.getByRole('columnheader')).toHaveText(['메서드', '본래 기능', '안전', '멱등', '출처']);
  await expect(methodTable.getByRole('row')).toHaveCount(10);
  await openRest(page, 'rest-crud');
  await expect(restVisual(page).getByRole('radio', { name: 'Update · PATCH' })).toBeChecked();
  await restVisual(page).getByRole('radio', { name: 'Update · PUT' }).check();
  await expect(restVisual(page).locator('.example [aria-live]')).toContainText('PUT /memos/1');
  await restVisual(page).getByRole('row', { name: /Delete 지우기/ }).click();
  await expect(restVisual(page).getByRole('radio', { name: 'Delete · DELETE' })).toBeChecked();
});

test('반복 요청이 저장소와 응답을 따로 비교하고 카드별로 초기화한다', async ({ page }) => {
  await openRest(page, 'rest-safe-idem');
  const card = (method: string) => restVisual(page).getByRole('article', { name: new RegExp(`^${method} /`) });
  const send = async (method: string, count: number) => {
    const button = card(method).getByRole('button', { name: '한 번 더 보내기' });
    for (let i = 0; i < count; i++) await button.click();
  };
  const verdict = (method: string) => card(method).locator('[aria-live]');
  await send('POST', 1);
  await expect(verdict('POST')).toHaveText('1번째 응답 201 Created · 한 번 더 보내면 1회 뒤 상태와 비교한다');
  await send('POST', 2);
  await expect(card('POST').locator('.mini .mc')).toHaveCount(5);
  await expect(verdict('POST')).toContainText('다름 · 1번 보냈을 때보다 메모가 2개 더 있다');
  expect(await card('PUT').locator('.mini .mc').count()).toBe(2);
  await send('PUT', 3);
  await expect(verdict('PUT')).toHaveText(/같음 · .*응답은 매번 같음/);
  await send('DELETE', 2);
  await expect(card('DELETE').locator('.rlog li')).toHaveText(['1번 → 204 No Content · 본문 없음', '2번 → 404 Not Found · not_found']);
  await expect(verdict('DELETE')).toHaveText(/같음 · .*응답은 서로 다름/);
  await send('GET', 2);
  await expect(verdict('GET')).toHaveText(/같음 · .*응답은 매번 같음/);
  await card('POST').getByRole('button', { name: '처음 상태로' }).click();
  await expect(card('POST').locator('.mini .mc')).toHaveCount(2);
  await expect(verdict('POST')).toHaveText('아직 보내지 않음');
  await expect(card('PUT').locator('.cnt2')).toHaveText('3');
  await expect(card('PUT').locator('.cnt2')).toHaveAttribute('aria-label', '보낸 횟수 3');
});

test('가상 CRUD 시뮬레이션으로 기준표의 11개 요청과 상태를 재현한다', async ({ page }) => {
  await openRest(page, 'rest-sim');
  await openRestPanel(page);
  await restPanel(page).locator('.deep summary').click();
  const rows = restPanel(page).getByRole('region', { name: '기준표 11행' }).locator('tbody tr');
  await expect(rows).toHaveCount(11);
  await closeRestPanel(page);
  const sim = restVisual(page);
  const result = sim.locator('[data-visual-result]');
  await expect(sim.getByLabel('응답 헤더')).toBeVisible();
  await expect(sim.getByLabel('응답 본문')).toBeVisible();
  await expect(sim.getByRole('table', { name: '가상 메모 저장소' })).toBeVisible();
  const cases = [
    ['GET', 'collection', 200], ['GET', '1', 200], ['GET', '99', 404],
    ['POST', 'collection', 201], ['POST', 'collection', 400],
    ['PUT', '1', 200], ['PUT', '1', 400], ['PATCH', '2', 200],
    ['DELETE', '2', 204], ['DELETE', '2', 404], ['DELETE', 'collection', 405],
  ] as const;
  for (const [i, [method, target, status]] of cases.entries()) {
    if (i !== 9) {
      await sim.getByRole('button', { name: '초기화' }).click();
      await sim.getByRole('button', { name: method, exact: true }).click();
      await sim.getByRole('combobox', { name: '자원 주소' }).selectOption(target);
      if (i === 4) await sim.getByRole('textbox', { name: 'text 값' }).fill('');
      if (i === 6) await sim.getByRole('checkbox', { name: 'text 포함' }).uncheck();
    }
    await sim.getByRole('button', { name: '가상 요청 보내기' }).click();
    await expect(result.locator('strong')).toContainText(String(status));
    if (i === 3) await expect(sim.getByLabel('응답 헤더')).toContainText('Location: /memos/3');
    if (i === 10) await expect(sim.getByLabel('응답 헤더')).toContainText('Allow: GET, POST');
  }
});

for (const [old, canonical, notice] of [
  ['side=rest-3', 'side=rest-sim', /이전 탐구 화면이 사전 필수 학습/],
  ['side=rest-1&lens=python', 'side=rest-mission&lens=python', /이전 탐구 화면이 사전 필수 학습/],
  ['story=SQ03-4', 'side=rest-sim', /이전 판의 주소를 v0.8/],
] as const) {
  test(`이전 주소 ${old}를 안내와 함께 이동한다`, async ({ page }) => {
    await page.goto('/#' + story + '?' + old);
    await hashIs(page, story + '?' + canonical);
    await expect(restDeck(page).getByText(notice)).toBeVisible();
  });
}

test('지도 HTTP 노드에서 사전 학습을 열고 같은 노드로 돌아간다', async ({ page }) => {
  await page.goto('/#' + map + '?node=N22');
  const related = page.locator('.cm-scenes').getByRole('link', { name: /사전 필수 학습 · HTTP란 무엇인가/ });
  await expect(related).toHaveAttribute('href', '#' + story + '?side=rest-http');
  await related.click();
  await expect(restDeck(page)).toHaveAttribute('data-slide', 'rest-http');
  await menu(page).getByText('학습자료', { exact: true }).click();
  await menu(page).getByRole('link', { name: '개념지도', exact: true }).click();
  await hashIs(page, map + '?node=N22&story=' + encodeURIComponent('side=rest-http'));
  await expect(page.locator('[data-map-node="N22"]')).toHaveAttribute('aria-pressed', 'true');
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844]]) {
  test(`${width}px에서 HTTP 메시지와 CRUD 요청 예시의 내부 배치를 유지한다`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openRest(page, 'rest-message');
    const firstLine = restVisual(page).getByRole('group', { name: 'HTTP 요청 메시지' }).locator('.ln').first();
    const geometry = await firstLine.evaluate(row => {
      const code = row.querySelector('code')!;
      const label = row.querySelector('.lab')!.getBoundingClientRect();
      const content = code.getBoundingClientRect();
      return {
        rowHeight: row.getBoundingClientRect().height,
        codeHeight: content.height,
        lineHeight: parseFloat(getComputedStyle(code).lineHeight),
        sameRow: label.right <= content.left && label.bottom > content.top,
      };
    });
    expect(geometry.rowHeight).toBeLessThan((width <= 560 ? 3 : 2) * geometry.lineHeight);
    expect(geometry.codeHeight).toBeLessThan(1.5 * geometry.lineHeight);
    if (width > 760) expect(geometry.sameRow).toBe(true);
    const connector = restVisual(page).getByText('요청 하나에 최종 응답 하나', { exact: false });
    await expect(connector).toBeVisible();
    const requestCard = await restVisual(page).locator('.msgcard-request').boundingBox();
    const responseCard = await restVisual(page).locator('.msgcard-response').boundingBox();
    const between = (await connector.boundingBox())!;
    expect(between.y + between.height).toBeLessThanOrEqual(Math.min(requestCard!.y, responseCard!.y));
    if (width >= 1200) {
      expect(requestCard!.x + requestCard!.width).toBeLessThan(responseCard!.x);
      expect(requestCard!.y).toBe(responseCard!.y);
      await expect(connector).toBeInViewport();
    } else {
      expect(requestCard!.y + requestCard!.height).toBeLessThan(responseCard!.y);
    }

    await openRest(page, 'rest-crud');
    const choices = restVisual(page).getByRole('group', { name: '표의 행 고르기' }).locator('label');
    await expect(choices).toHaveCount(5);
    const gaps = await choices.evaluateAll(labels => labels.map(label => {
      const input = label.querySelector('input')!.getBoundingClientRect();
      const text = label.querySelector('span')!.getBoundingClientRect();
      return text.left - (input.left + input.width / 2);
    }));
    for (const gap of gaps) expect(gap).toBeLessThan(40);
    const example = restVisual(page).locator('.example [aria-live]');
    const requestLine = example.locator('.crud-request-line');
    await expect(requestLine).toHaveText('PATCH /memos/1');
    const request = await requestLine.evaluate(element => ({
      height: element.getBoundingClientRect().height,
      addressHeight: element.querySelector('.crud-request-address')!.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(element).lineHeight),
      overflow: element.scrollWidth - element.clientWidth,
    }));
    expect(request.height).toBeLessThan(1.5 * request.lineHeight);
    expect(request.addressHeight).toBeLessThan(1.5 * request.lineHeight);
    expect(request.overflow).toBe(0);
    await expect(example.locator('pre')).toHaveText('{"done": true}');
    expect(await example.locator('pre').evaluate(element => getComputedStyle(element, '::before').content)).toMatch(/^(none|normal)$/);

    await openRest(page, 'rest-http');
    const responseJson = restVisual(page).locator('pre.same-memo');
    await expect(responseJson).toContainText('{"id": 1,');
    const representation = await responseJson.evaluate(element => {
      const style = getComputedStyle(element);
      const badge = element.parentElement!.querySelector('.representation-label')!.getBoundingClientRect();
      return {
        before: getComputedStyle(element, '::before').content,
        gap: element.getBoundingClientRect().top - badge.bottom,
        outline: parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset),
      };
    });
    expect(representation.before).toMatch(/^(none|normal)$/);
    expect(representation.gap).toBeGreaterThanOrEqual(representation.outline);
  });
}

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [1000, 720], [390, 844], [360, 800]]) {
  test(`${width}px에서 허브와 사전 학습 8장면은 깊이 보기를 열어도 가로로 넘치지 않는다`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.goto('/#' + story);
    await expect(page.getByRole('region', { name: '사전 필수 학습 목록' })).toBeVisible();
    expect(await overflow()).toBeLessThanOrEqual(0);
    for (const [id] of restScenes) {
      await openRest(page, id);
      const lesson = restDeck(page);
      expect(await overflow(), id + ' 기본 화면').toBeLessThanOrEqual(0);
      if (width === 1920) {
        expect((await lesson.locator('.story-lead').boundingBox())!.y).toBeLessThan(height);
        expect((await restVisual(page).boundingBox())!.y).toBeLessThan(height);
      }
      await expect(lesson.locator('.story-flow li')).toHaveCount(4);
      await expect(lesson.locator('.story-flow [aria-current="step"]')).toHaveCount(1);
      await openRestPanel(page);
      for (const summary of await restPanel(page).locator('.deep summary').all()) await summary.click();
      expect(await overflow(), id + ' P').toBeLessThanOrEqual(0);
      if (id === 'rest-methods') {
        await expect(restPanel(page).getByRole('region', { name: '아홉 메서드 비교 표' }).getByRole('columnheader')).toHaveCount(5);
      }
      await closeRestPanel(page);
      if (id === 'rest-methods') await restVisual(page).getByRole('radio', { name: /^CONNECT/ }).click();
      expect(await overflow(), id).toBeLessThanOrEqual(0);
    }
  });
}

for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
  test(`${width}px 사전 학습 8장면의 모든 표시 글자는 15px 이상이다`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const [id] of restScenes) {
      await openRest(page, id);
      await expect(prerequisite(page)).not.toHaveClass(/story-shell--legacy-styles|b32-v0[78]|story-layout--pc/);
      await expect(restDeck(page)).toHaveAttribute('data-path', 'side');
      const tiny = await restDeck(page).evaluate(element => [...element.querySelectorAll<HTMLElement>('*')]
        .filter(node => node.getClientRects().length && [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim())
          && !node.closest('.sr') && parseFloat(getComputedStyle(node).fontSize) < 15)
        .map(node => node.textContent));
      expect(tiny, id).toEqual([]);
    }
  });
}

test('사전 학습 위·아래 이동과 키보드의 양 끝 경계가 같다', async ({ page }) => {
  for (const nav of [restTop, sceneNav]) {
    for (const [extra, previous, next] of [
      ['&lens=python', '?lens=python', '?unit=cli-entry&lens=python'],
      ['&lens=ai&ret=http-response', '?unit=http-response&lens=ai', '?unit=http-response&lens=ai'],
    ]) {
      await openRest(page, 'rest-http', extra);
      await nav(page).getByRole('button', { name: /^← 이전/ }).click();
      await hashIs(page, story + previous);
      await openRest(page, 'rest-mission', extra);
      await nav(page).getByRole('button', { name: /^다음/ }).click();
      await hashIs(page, story + next);
    }
  }
  for (const [previous, next] of [['ArrowLeft', 'ArrowRight'], ['PageUp', 'PageDown']]) {
    await openRest(page, 'rest-http');
    await restDeck(page).getByRole('heading', { level: 1 }).focus();
    await page.keyboard.press(previous);
    await hashIs(page, story);
    await openRest(page, 'rest-mission');
    await restDeck(page).getByRole('heading', { level: 1 }).focus();
    await page.keyboard.press(next);
    await hashIs(page, story + '?unit=intro');
  }
});

test('P 버튼과 P 키, Esc로 설명을 열고 닫는다', async ({ page }) => {
  for (const width of [1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await openRest(page, 'rest-http');
    await openRestPanel(page);
    await expect(restPanel(page).getByText('화면에서 옮긴 문장 (원고 그대로)')).toBeVisible();
    await closeRestPanel(page);
    await restDeck(page).getByRole('heading', { level: 1 }).focus();
    await page.keyboard.press('p');
    await expect(restPanel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(restPanel(page)).not.toBeVisible();
    await restDeck(page).getByRole('navigation', { name: '장면 이동 (아래)' }).getByRole('button', { name: '설명 보기 (P)' }).click();
    await expect(restPanel(page)).toBeVisible();
    await page.keyboard.press('p');
    await expect(restPanel(page)).not.toBeVisible();
  }
});

test('사전 학습 인덱스의 그룹, 저장 키, 중간 장면 복귀가 유지된다', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openRest(page, 'rest-methods', '&ret=api-request');
  await restTop(page).getByRole('button', { name: '학습 인덱스' }).click();
  const index = prerequisite(page).locator('.story-index-panel');
  await expect(index.getByRole('button', { name: /사전 필수 학습/ })).toBeVisible();
  await expect(index.getByRole('button', { name: /Main Quest/ })).toBeVisible();
  await expect(index.locator('.story-index-scene-toggle')).toHaveCount(3);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('b32-v08-learning-index'))).toBe('open');
  await index.getByRole('link', { name: /안전성과 멱등성/ }).click();
  await hashIs(page, story + '?side=rest-safe-idem&ret=api-request');
  await expect(index).toBeVisible();
  await expect(restDeck(page).getByRole('navigation', { name: '관련 경로와 복귀' }).getByRole('link')).toHaveAttribute('href', '#' + story + '?unit=api-request');
});

test('1280px 반복 요청의 네 판정은 같은 행에 정렬된다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openRest(page, 'rest-safe-idem');
  const cards = restVisual(page).locator('.rep4 article');
  await expect(cards).toHaveCount(4);
  for (const card of await cards.all()) {
    await card.getByRole('button', { name: '한 번 더 보내기' }).click();
    await card.getByRole('button', { name: '한 번 더 보내기' }).click();
  }
  const positions = await cards.evaluateAll(items => items.map(item => item.querySelector('.verdict')!.getBoundingClientRect().top));
  expect(Math.max(...positions) - Math.min(...positions)).toBeLessThan(1);
});

test('1280×720에서 CRUD 판정은 첫 화면에 있고 변경·실패·반복을 나타낸다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openRest(page, 'rest-sim');
  const sim = restVisual(page);
  const result = sim.locator('[data-visual-result]');
  const send = () => sim.getByRole('button', { name: '가상 요청 보내기' }).click();
  const verdictInFirstScreen = async () => {
    const bottom = await result.evaluate(element => element.getBoundingClientRect().bottom + window.scrollY);
    expect(bottom).toBeLessThanOrEqual(720);
  };
  await sim.getByRole('button', { name: 'POST', exact: true }).click();
  await send();
  await expect(result).toContainText('201 Created');
  await expect(result).toContainText('메모 3 새로 생김');
  await verdictInFirstScreen();
  await sim.getByRole('button', { name: '초기화' }).click();
  await sim.getByRole('button', { name: 'PUT', exact: true }).click();
  await sim.getByRole('checkbox', { name: 'text 포함' }).uncheck();
  const store = sim.getByRole('table', { name: '가상 메모 저장소' });
  const before = await store.textContent();
  await send();
  await expect(result).toContainText('400 Bad Request');
  await expect(result).toContainText('저장소 변화 없음');
  expect(await store.textContent()).toBe(before);
  await verdictInFirstScreen();
  await sim.getByRole('button', { name: 'PATCH', exact: true }).click();
  await send();
  await send();
  await expect(result).toContainText('요청은 성공 · 저장된 값은 그대로');
  await expect(store.getByText('값 그대로', { exact: true })).toBeVisible();
  await verdictInFirstScreen();
  await sim.getByRole('button', { name: 'DELETE', exact: true }).click();
  await send();
  await expect(result).toContainText('204 No Content');
  await expect(store.locator('tr.gone')).toContainText('지워짐');
  await expect(store.locator('tr.gone s').first()).toHaveCSS('text-decoration-line', 'line-through');
  await verdictInFirstScreen();
  await send();
  await expect(result).toContainText('404 Not Found');
  await expect(store.locator('tr.gone')).toHaveCount(0);
  await verdictInFirstScreen();
});
