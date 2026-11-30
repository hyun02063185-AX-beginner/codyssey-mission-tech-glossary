import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { parseStoryboardV05 } from '../src/b32Story/parseStoryboardV05';
import { parseQuestsV06 } from '../src/b32Story/parseQuestsV06';
import { crudExample } from '../src/b32Story/restCrudV06';

test.skip(process.env.B32_V06 !== '1', 'Run with B32_V06=1.');
const story = '/#/missions/main-M06/story';
const lab = '/#/missions/main-M06/lab';
const indexKey = 'b32-v06-learning-index';
const path = 'content/mission-stories/main-m06/';
const lesson = parseStoryboardV05(readFileSync(path + 'storyboard-v0.5.md', 'utf8'));
const quests = parseQuestsV06(readFileSync(path + 'quests-v0.6.md', 'utf8'), lesson.screens);
const crud = quests.stages.find(stage => stage.id === 'SQ03-4')!.materials[0];
if (crud.kind !== 'self' || crud.material.kind !== 'crud') throw new Error('I13 누락');
const crudLesson = crud.material.lesson;
const crudRows = crudLesson.rows;
const output = process.env.B32_V06_QA_OUTPUT;
const baseline = process.env.B32_V06_V05_BASE_URL;
const baselineOrigin = baseline ? new URL(baseline).origin : undefined;
if (baselineOrigin && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(baselineOrigin)) throw new Error('기준 서버는 로컬 HTTP 주소여야 합니다.');

const deck = (page: Page) => page.locator('.b32-lesson');
const top = (page: Page) => page.getByRole('navigation', { name: '슬라이드 상단 탐색' });
const index = (page: Page) => page.getByRole('navigation', { name: '학습 인덱스', exact: true });
const indexButton = (page: Page) => page.getByRole('button', { name: '학습 인덱스', exact: true });
const explanationButton = (page: Page) => top(page).getByRole('button', { name: /설명 (보기|닫기)/ });
const diagram = (page: Page, id: string) => page.locator(`[data-diagram="${id}"]`);
const struct = (page: Page) => page.getByRole('figure', { name: '전체 미션 구조도' });
function url(id: string, extra = '') {
  if (id.startsWith('S') && !id.startsWith('SQ')) {
    const [scene, screen] = id.slice(1).split('-');
    return `${story}?scene=${scene}&screen=${screen}${extra}`;
  }
  return `${story}?path=${id.startsWith('M') ? 'main' : 'side'}&step=${id}${extra}`;
}
async function gotoSlide(page: Page, id: string, extra = '') {
  await page.goto(url(id, extra));
  await expect(deck(page)).toHaveAttribute('data-screen', id);
}
async function zeroOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
}
async function setPane(page: Page, open = true) {
  const button = indexButton(page);
  if ((await button.getAttribute('aria-expanded')) !== String(open)) await button.click();
}
async function countExternal(page: Page, origin: string, extra?: string) {
  const intercepted: string[] = [];
  await page.route('**/*', route => {
    const address = route.request().url();
    if (address.startsWith(origin + '/') || (extra && address.startsWith(extra + '/'))) return route.continue();
    intercepted.push(address);
    return route.abort();
  });
  return intercepted;
}

const requests = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page, baseURL }) => requests.set(page, await countExternal(page, new URL(baseURL!).origin, baselineOrigin)));
test.afterEach(async ({ page }) => expect(requests.get(page)).toEqual([]));

test('허브 정보 순서와 3×3 구조도, 전체 경로와 공식 목표', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(story);
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS('outline-style', 'none');
  await heading.press('Tab');
  const focusedNode = struct(page).locator('button:focus');
  await expect(focusedNode).toHaveCount(1);
  await expect(focusedNode).toHaveCSS('outline-style', 'solid');
  const figure = struct(page);
  await expect(figure).toBeVisible();
  await expect(figure.locator('[data-node]')).toHaveCount(5);
  await expect(figure.locator('path[data-from]')).toHaveCount(4);
  await expect(figure.locator('path[data-from=git][data-to=ai],path[data-from=ai][data-to=git]')).toHaveCount(0);
  await expect(figure.locator('path[marker-start]')).toHaveCount(2);
  const box = (await figure.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(720);
  const [title, tabs, start, goals] = await Promise.all([
    page.locator('.b32-v06-title').boundingBox(), page.getByRole('tablist').boundingBox(),
    page.getByRole('link', { name: 'Main Quest 시작 (M01) →' }).boundingBox(), page.locator('.b32-v06-orientation').boundingBox(),
  ]);
  expect(title!.y).toBeLessThan(box.y);
  expect(box.y).toBeLessThan(tabs!.y);
  expect(tabs!.y).toBeLessThan(start!.y);
  expect(start!.y).toBeLessThan(goals!.y);
  const orientation = page.locator('.b32-v06-orientation');
  await expect(orientation.locator('.b32-v06-goals > li')).toHaveCount(5);
  await expect(orientation).toContainText(lesson.intro.question);
  await expect(orientation).toContainText('딕셔너리·리스트를 안다고 가정합니다');
  await expect(orientation).toContainText('프로그램은 커밋, push, PR 등록을 하지 않습니다');
  await page.getByRole('tab', { name: /Practice Lab/ }).click();
  await expect(page.getByRole('region', { name: '실습 출발점' })).toContainText(lesson.intro.practice);
  await page.getByRole('link', { name: /전체 33화면 순서로 보기/ }).click();
  await expect(deck(page)).toHaveAttribute('data-screen', 'S1-1');
});

test('구조도 설명 상자가 노드와 겹치지 않고 모바일 두 화살촉이 구별된다', async ({ page }) => {
  await page.goto(story);
  for (const width of [1000, 1280, 1440]) {
    await page.setViewportSize({ width, height: 720 });
    await expect(struct(page).locator('.b32-v06-edge-label[data-from="user"]')).toBeVisible();
    await expect.poll(() => struct(page).evaluate(figure => {
      const labels = [...figure.querySelectorAll('.b32-v06-edge-label')];
      const nodes = [...figure.querySelectorAll('[data-node]')];
      const touches = (a: Element, b: Element) => {
        const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
        return x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom;
      };
      return labels.some((label, index) => [...labels.slice(index + 1), ...nodes].some(other => touches(label, other)));
    }), { message: `${width}px 연결 설명 또는 노드 겹침` }).toBe(false);
  }

  await page.setViewportSize({ width: 360, height: 800 });
  await expect(struct(page).locator('marker')).toHaveAttribute('markerWidth', '6');
  const gaps = await struct(page).locator('path[marker-start]').evaluateAll(paths =>
    paths.map(path => (path as SVGPathElement).getTotalLength()));
  expect(gaps).toHaveLength(2);
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(24);
  const labels = struct(page).locator('.b32-v06-node > :is(strong, span)');
  await expect(labels).toHaveCount(10);
  const brokenWords = await labels.evaluateAll(elements => elements.flatMap(element => {
    const node = element.firstChild;
    if (!(node instanceof Text)) throw new Error('노드 이름과 역할은 텍스트입니다.');
    const range = document.createRange();
    return [...node.data.matchAll(/\S+/g)].flatMap(match => {
      range.setStart(node, match.index!);
      range.setEnd(node, match.index! + match[0].length);
      const tops = [...range.getClientRects()].map(rect => rect.top);
      return new Set(tops).size > 1 ? [match[0]] : [];
    });
  }));
  expect(brokenWords).toEqual([]);
  await zeroOverflow(page);
});

test('축 키보드 토글, 하이라이트, 탭의 포커스와 기록 교체', async ({ page }) => {
  await page.goto(url('M01'));
  await page.goto(story);
  const git = struct(page).getByRole('button', { name: 'Git' });
  const python = struct(page).getByRole('button', { name: 'Python' });
  await git.focus();
  await git.press('Enter');
  await expect(git).toBeFocused();
  await expect(git).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/axis=git$/);
  await expect(page.locator('#b32-panel-main [data-related]')).toHaveCount(quests.main.steps.filter(item => item.axes.includes('git')).length);
  await python.focus();
  await python.press('Space');
  await expect(page).toHaveURL(/axis=git,python$/);
  await expect(page.locator('.b32-v06-axis-controls [aria-live]')).toContainText('Git · Python');
  const main = page.getByRole('tab', { name: /Main Quest/ });
  const side = page.getByRole('tab', { name: /Side Quest/ });
  await main.focus();
  await main.press('ArrowRight');
  await expect(side).toBeFocused();
  await expect(side).toHaveAttribute('aria-selected', 'true');
  await expect(side).toHaveCSS('outline-style', 'solid');
  await expect(page).toHaveURL(/hub=side&axis=git,python$/);
  await git.click();
  await python.click();
  await expect(page).toHaveURL(/hub=side$/);
  await expect(python).toHaveAttribute('aria-pressed', 'false');

  await struct(page).evaluate(figure => {
    figure.querySelector<HTMLButtonElement>('[data-node="git"]')!.click();
    figure.querySelector<HTMLButtonElement>('[data-node="python"]')!.click();
  });
  await expect(page).toHaveURL(/hub=side&axis=git,python$/);
  await expect(python).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '전체 보기' }).click();
  await expect(page.locator('.b32-v06-axis-controls [aria-live]')).toBeFocused();
  await expect(page.getByRole('button', { name: '전체 보기' })).toBeDisabled();
  await page.goBack();
  await expect(deck(page)).toHaveAttribute('data-screen', 'M01');
});

test('Main 15단계의 버튼·키보드·드롭다운·인덱스 동기화', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 760 });
  await gotoSlide(page, 'M01');
  const heading = deck(page).getByRole('heading', { level: 1 });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS('outline-style', 'none');
  await setPane(page);
  await expect(index(page).getByRole('button', { name: /^도입 / })).toHaveAccessibleName(/^도입 화면 1개/);
  await expect(index(page).getByRole('button', { name: /^정리 / })).toHaveAccessibleName(/^정리 화면 1개/);
  for (const [offset, step] of quests.main.steps.entries()) {
    await expect(deck(page)).toHaveAttribute('data-screen', step.id);
    await expect(top(page).getByLabel('현재 슬라이드')).toHaveText(`${offset + 1} / 15`);
    if (offset + 1 < quests.main.steps.length) {
      if (offset % 2) await deck(page).getByRole('heading', { level: 1 }).press('PageDown');
      else await top(page).getByRole('button', { name: '다음' }).click();
    }
  }
  await expect(top(page).getByRole('button', { name: '다음' })).toBeDisabled();
  await deck(page).getByRole('heading', { level: 1 }).press('ArrowLeft');
  await expect(deck(page)).toHaveAttribute('data-screen', 'M14');
  await deck(page).getByRole('combobox', { name: '단계 선택' }).selectOption('2');
  await expect(index(page)).toContainText('Main Quest · 목표 ③ · M03 · 3 / 15');
  await expect(index(page).locator('[aria-current=page]')).toContainText('M03');
  await expect(deck(page).getByRole('figure', { name: /^현재 기술 축:/ })).toHaveAccessibleName(/Python.*Git/);
  await page.reload();
  await expect(index(page).locator('[aria-current=page]')).toContainText('M03');
  const labels = deck(page).locator('.b32-v06-structure [data-tone="git"] strong, .b32-v06-structure [data-tone="python"] strong, .b32-v06-structure [data-tone="ai"] strong');
  await expect(labels).toHaveCount(3);
  for (const label of await labels.all()) await expect(label).toHaveCSS('font-size', '12px');
  expect((await deck(page).locator('.b32-v06-structure').boundingBox())!.height).toBeLessThanOrEqual(56);
  const evidence = deck(page).locator('.b32-v06-evidence');
  await expect(evidence).toContainText('근거');
  await expect(evidence.locator('details')).not.toHaveAttribute('open', '');
  await evidence.getByText('근거 자세히', { exact: true }).click();
  await expect(evidence.getByText('원본 S3-4', { exact: true })).toBeVisible();
  await evidence.getByText('근거 자세히', { exact: true }).click();

  await explanationButton(page).click();
  const explanationTitle = page.locator('#b32-explanation-title');
  await expect(explanationTitle).toBeFocused();
  await expect(explanationTitle).toHaveCSS('outline-style', 'none');
  await explanationButton(page).click();
  await deck(page).getByRole('heading', { level: 1 }).press('p');
  await expect(explanationTitle).toBeFocused();
  await expect(explanationTitle).toHaveCSS('outline-style', 'none');
});

test('연속 조작은 렌더 대기 없이 최신 해시를 읽는다', async ({ page }) => {
  await gotoSlide(page, 'M03', '&ret=SQ02-1');
  await page.evaluate(() => {
    const nav = document.querySelector('.b32-top-controls')!;
    const buttons = nav.querySelectorAll('button');
    buttons[2].click();
    buttons[2].click();
    buttons[1].click();
  });
  await expect(page).toHaveURL(/step=M04&ret=SQ02-1$/);
  await page.goBack();
  await expect(page).toHaveURL(/step=M05&ret=SQ02-1$/);
  await page.goForward();
  await expect(deck(page)).toHaveAttribute('data-screen', 'M04');
});

for (const quest of quests.side) {
  test(`${quest.id} 다섯 단계 및 탐구 경계`, async ({ page }) => {
    await gotoSlide(page, quest.steps[0].id, '&ret=M10');
    for (const [offset, step] of quest.steps.entries()) {
      await expect(deck(page)).toHaveAttribute('data-screen', step.id);
      await expect(top(page).getByLabel('현재 슬라이드')).toHaveText(`${offset + 1} / 5`);
      if (offset < 4) await top(page).getByRole('button', { name: '다음' }).click();
    }
    await expect(top(page).getByRole('button', { name: '다음' })).toBeDisabled();
    const next = quests.side[quests.side.findIndex(item => item.id === quest.id) + 1];
    const more = page.getByRole('navigation', { name: '탐구 이어가기' });
    if (next) {
      await more.getByRole('link', { name: `다음 탐구 ${next.id}` }).click();
      await expect(page).toHaveURL(new RegExp(`step=${next.id}-1&ret=M10$`));
    } else await expect(more.getByRole('link', { name: '학습 허브' })).toBeVisible();
  });
}

test('Main → Side → Lab 앵커 → 용어 → Lab → Side → Main', async ({ page }) => {
  await gotoSlide(page, 'M10');
  await page.locator('.b32-review').getByText('이어 보기', { exact: true }).click();
  await page.locator('.b32-review').getByRole('link', { name: /^SQ03 ·/ }).click();
  await expect(page).toHaveURL(/step=SQ03-1&ret=M10$/);
  await page.reload();
  await page.goBack();
  await expect(deck(page)).toHaveAttribute('data-screen', 'M10');
  await page.goForward();
  await deck(page).getByRole('combobox', { name: '단계 선택' }).selectOption('4');
  await page.locator('.b32-review').getByText('이어 보기', { exact: true }).click();
  await page.locator('.b32-review').getByRole('link', { name: /^Lab 07 ·/ }).click();
  await expect(page).toHaveURL(/\/lab\/07\?from=SQ03-5&ret=M10$/);
  await page.getByRole('link', { name: '실행 기록 보기' }).click();
  await expect(page).toHaveURL(/from=SQ03-5&ret=M10#results$/);
  await page.reload();
  await page.getByRole('heading', { name: '관련 용어', exact: true }).locator('..').getByRole('link').first().click();
  await expect(page).toHaveURL(/b32-lab=07%3ASQ03-5%3AM10$/);
  await page.getByRole('navigation', { name: 'B3-2 Lab으로 복귀' }).getByRole('link').click();
  await expect(page).toHaveURL(/\/lab\/07\?from=SQ03-5&ret=M10$/);
  await page.getByRole('link', { name: '← SQ03-5 화면으로 돌아가기' }).click();
  await expect(page).toHaveURL(/step=SQ03-5&ret=M10&from-lab=07$/);
  await page.getByRole('button', { name: '복귀 안내 닫기' }).click();
  await expect(page).toHaveURL(/step=SQ03-5&ret=M10$/);
  await deck(page).getByRole('link', { name: '← M10 화면으로 돌아가기' }).click();
  await expect(page).toHaveURL(/step=M10$/);
});

test('Main → Lab → Main, 원본 화면 왕복과 스토리 용어 복귀', async ({ page }) => {
  await gotoSlide(page, 'M11');
  await page.locator('.b32-review').getByText('이어 보기', { exact: true }).click();
  await page.locator('.b32-review').getByRole('link', { name: /^Lab 07 ·/ }).click();
  await expect(page).toHaveURL(/\/lab\/07\?from=M11$/);
  await page.getByRole('link', { name: '← M11 화면으로 돌아가기' }).click();
  await expect(page).toHaveURL(/step=M11&from-lab=07$/);
  await deck(page).getByRole('link', { name: '원본 화면 보기 S4-6' }).first().click();
  await expect(page).toHaveURL(/scene=4&screen=6&ret=M11$/);
  await expect(deck(page)).toHaveAttribute('data-screen', 'S4-6');
  const glossary = page.locator('.b32-review details').filter({ has: page.getByText('관련 용어사전 · 학습가이드', { exact: true }) });
  await glossary.locator('summary').click();
  const term = glossary.getByRole('link', { name: 'http-status-code · 용어사전', exact: true });
  await expect(term).toHaveAttribute('href', /b32-story=scene%3D4%26screen%3D6%26ret%3DM11$/);
  await term.click();
  await page.getByRole('navigation', { name: 'B3-2 학습으로 복귀' }).getByRole('link').click();
  await expect(page).toHaveURL(/scene=4&screen=6&ret=M11$/);
  await deck(page).getByRole('link', { name: '← M11 화면으로 돌아가기' }).click();
  await expect(deck(page)).toHaveAttribute('data-screen', 'M11');
});

test('전체 경로 33개 기존 주소와 기존 Lab 출발지가 같은 화면을 유지한다', async ({ page }) => {
  test.setTimeout(90_000);
  for (const [index, original] of lesson.screens.entries()) {
    await gotoSlide(page, original.id);
    await expect(deck(page).locator('.b32-slide-title')).toHaveText(`${original.id} · ${original.title}`);
    await expect(top(page).getByLabel('현재 슬라이드')).toHaveText(`${index + 1} / 33`);
  }
  await page.goto(lab + '/07?from=S4-6');
  await page.getByRole('link', { name: '← S4-6 화면으로 돌아가기' }).click();
  await expect(page).toHaveURL(/scene=4&screen=6&from-lab=07$/);
});

test('잘못된 주소를 복구하고 잘못된 용어 토큰에는 복귀를 표시하지 않는다', async ({ page }) => {
  await page.goto(story + '?path=side&step=SQ02-9');
  await expect(page).toHaveURL(/step=SQ02-1$/);
  await expect(deck(page).getByRole('status')).toContainText('잘못된 주소를 복구했습니다');
  await page.goto(story + '?path=main&step=M01&step=M08&scene=4&screen=6');
  await expect(page).toHaveURL(/scene=4&screen=6$/);
  await page.goto(story + '?hub=xyz&axis=git');
  await expect(page).toHaveURL(/story\?axis=git$/);
  await expect(page.getByRole('status')).toContainText('잘못된 주소를 복구했습니다');
  await page.goto('/#/terms/http?b32-story=path%3Dinvalid');
  await expect(page.getByRole('navigation', { name: 'B3-2 학습으로 복귀' })).toHaveCount(0);
  await page.goto(lab + '/04?from=M03&ret=M03');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.b32-lab-back')).toHaveCount(0);
});

test('I13의 원고 11행을 조작하고 삭제 ID를 다시 선택한다', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await gotoSlide(page, 'SQ03-4');
  const i13 = diagram(page, 'I13');
  await expect(i13).toContainText('실제 서버·네트워크 요청 없음');
  await expect(i13).toContainText('기본으로 422');
  await expect(i13).toContainText('서버 내부 동작 미확인');
  const storage = i13.getByRole('region', { name: '가상 메모 저장소' });
  await expect(storage.getByRole('heading', { name: '가상 메모 저장소 (초기 상태)' })).toBeVisible();
  await expect(i13.getByText('초기 메모 저장소', { exact: true })).toHaveCount(0);
  for (const [label, status, body] of crudRows) {
    if (!label.startsWith('같은 ')) await i13.getByRole('button', { name: '초기화' }).click();
    const { method, target, payload } = crudExample(label);
    await i13.getByRole('button', { name: method, exact: true }).click();
    await i13.getByLabel('자원 주소').selectOption(String(target));
    if (['POST', 'PUT', 'PATCH'].includes(method)) {
      await i13.getByLabel('text 포함').setChecked(payload.text !== undefined);
      if (payload.text !== undefined) await i13.getByLabel('text', { exact: true }).fill(payload.text);
      await i13.getByLabel('done 포함').setChecked(payload.done !== undefined);
      const done = i13.getByLabel('done', { exact: true });
      if (payload.done !== undefined) await done.selectOption(String(payload.done));
      else await expect(done).toBeDisabled();
    }
    await i13.getByRole('button', { name: '가상 요청 보내기' }).click();
    await expect(storage.getByRole('heading', { name: '가상 메모 저장소 (요청 후)' })).toBeVisible();
    await expect(i13.getByRole('region', { name: '가상 응답' }).getByRole('heading')).toHaveText(status.split(' · ')[0]);
    if (body.startsWith('`')) expect(JSON.parse((await i13.getByLabel('응답 본문').textContent())!)).toEqual(JSON.parse(body.slice(1, -1)));
    if (status.startsWith('204')) await expect(i13.getByLabel('응답 본문')).toHaveText('(본문 없음)');
    const header = /(Location|Allow): ([^`]+)/.exec(status);
    if (header) await expect(i13.getByLabel('응답 헤더')).toContainText(`${header[1]}: ${header[2]}`);
  }
  await i13.getByRole('button', { name: '초기화' }).click();
  await expect(i13.getByRole('region', { name: '가상 메모 저장소' }).getByRole('row')).toHaveCount(crudLesson.memos.length + 1);
  await zeroOverflow(page);
});

test('I7·I11·I12·I13 조작은 P 및 인덱스 전환 동안 유지된다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const checkpoints = [
    { step: 'M07', kind: 'I7', slider: 'temperature', value: '2', enable: 'temperature 사용' },
    { step: 'M08', kind: 'I11', slider: 'temperature', value: '2' },
    { step: 'M09', kind: 'I12', slider: '생성 한도', value: '48' },
  ];
  for (const check of checkpoints) {
    await gotoSlide(page, check.step);
    const item = diagram(page, check.kind);
    if (check.enable) await item.getByRole('checkbox', { name: check.enable }).check();
    const slider = item.getByRole('slider', { name: check.slider });
    await slider.fill(check.value);
    await setPane(page);
    await explanationButton(page).click();
    await expect(slider).toHaveValue(check.value);
    await explanationButton(page).click();
    await setPane(page, false);
    await expect(slider).toHaveValue(check.value);
  }
  await gotoSlide(page, 'SQ03-4');
  const i13 = diagram(page, 'I13');
  await i13.getByRole('button', { name: 'POST' }).click();
  await i13.getByRole('button', { name: '가상 요청 보내기' }).click();
  await setPane(page);
  await explanationButton(page).click();
  await expect(i13.getByRole('region', { name: '가상 응답' })).toContainText('201 Created');
  await expect(i13.getByRole('region', { name: '가상 메모 저장소' })).toContainText('새로 생김');
});

test('모바일 drawer 초점, Esc, 선택 후 새 제목과 뒤로 가기', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoSlide(page, 'SQ02-4');
  await indexButton(page).click();
  const modal = page.getByRole('dialog', { name: '학습 인덱스' });
  await expect(modal).toBeVisible();
  await expect(modal.getByRole('heading', { name: '학습 인덱스' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  expect(await modal.evaluate(element => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('p');
  await expect(explanationButton(page)).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Escape');
  await expect(indexButton(page)).toBeFocused();
  await indexButton(page).click();
  await modal.getByRole('link', { name: /^SQ02-5 ·/ }).click();
  await expect(deck(page).getByRole('heading', { level: 1 })).toBeFocused();
  await expect(modal).not.toBeVisible();
  await page.goBack();
  await expect(deck(page)).toHaveAttribute('data-screen', 'SQ02-4');
});

for (const width of [360, 390, 1000, 1280, 1440]) {
  for (const theme of ['dark', 'light']) {
    test(`${width}px ${theme} 허브·대표 덱·Lab에 문서 넘침이 없다`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(({ theme, indexKey }) => {
        localStorage.setItem('codyssey-presentation-theme', theme);
        localStorage.setItem(indexKey, 'closed');
      }, { theme, indexKey });
      await page.goto(story);
      await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme', theme);
      await expect(struct(page).locator('[data-node]')).toHaveCount(5);
      const grid = await struct(page).locator('.b32-v06-structure-grid').evaluate(element => {
        const css = getComputedStyle(element);
        return [css.gridTemplateColumns.split(' ').length, css.gridTemplateRows.split(' ').length];
      });
      expect(grid).toEqual([3, 3]);
      await struct(page).getByRole('button', { name: 'Git' }).click();
      expect(await struct(page).getByRole('button', { name: 'Python' }).evaluate(element => getComputedStyle(element).opacity)).toBe('1');
      const contrast = await struct(page).evaluate(figure => {
        const rgb = (css: string) => css.match(/[\d.]+/g)!.slice(0, 3).map(Number);
        const luminance = (css: string) => rgb(css).map(value => value / 255)
          .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
          .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const ratio = (a: string, b: string) => {
          const first = luminance(a), second = luminance(b);
          return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
        };
        const canvas = getComputedStyle(figure.closest('.mission-presentation')!).backgroundColor;
        return [...figure.querySelectorAll('[data-node]')].map(node => {
          const { backgroundColor, borderTopColor, color } = getComputedStyle(node);
          return {
            label: ratio(color, backgroundColor),
            role: ratio(getComputedStyle(node.querySelector('span')!).color, backgroundColor),
            edge: ratio(borderTopColor, canvas),
          };
        });
      });
      for (const node of contrast) {
        expect(node.label).toBeGreaterThanOrEqual(4.5);
        expect(node.role).toBeGreaterThanOrEqual(4.5);
        expect(node.edge).toBeGreaterThanOrEqual(3);
      }
      await zeroOverflow(page);
      for (const id of ['M01', 'M08', 'M09', 'SQ03-4', 'SQ02-4', 'S4-6']) {
        await gotoSlide(page, id);
        await zeroOverflow(page);
      }
      if (width >= 1000) {
        await setPane(page);
        await explanationButton(page).click();
        await expect(page.locator('.b32-index-layout')).toHaveAttribute('data-index', width === 1280 ? 'rail' : 'column');
        if (width === 1280) await page.getByRole('button', { name: '학습 인덱스 펼치기' }).click();
        const relatedHeading = index(page).getByRole('heading', { name: '이 화면과 이어진 학습' });
        await expect(relatedHeading).toBeVisible();
        await expect(relatedHeading).toHaveCSS('color', await index(page).evaluate(element => getComputedStyle(element).color));
        await zeroOverflow(page);
      }
      await page.goto(lab + '/04');
      await expect(page.getByText('관찰 질문', { exact: true }).first()).toBeVisible();
      await expect(page.getByText('보충', { exact: true })).toBeVisible();
      const practice = page.locator('.b32-v06-practice-head');
      await practice.getByText('보충', { exact: true }).click();
      await expect(practice.getByRole('link', { name: /원본 S3-4 ·.*capture_output/ })).toBeVisible();
      await zeroOverflow(page);
    });
  }
}

test('1280×720 발표 높이를 v0.5 기준 서버와 비교한다', async ({ page }) => {
  test.skip(!baselineOrigin, 'Set B32_V06_V05_BASE_URL to the local b32-v05 server.');
  await page.setViewportSize({ width: 1280, height: 720 });
  const metric = () => page.evaluate(() => {
    const nav = document.querySelector('.learning-focus-nav')!.getBoundingClientRect();
    const caption = document.querySelector('.b32-integrated-caption')!.getBoundingClientRect();
    const position = document.querySelector('.b32-position')!.getBoundingClientRect();
    return { top: caption.top - nav.top, position: position.height };
  });
  await page.goto(baselineOrigin + url('S4-6'));
  await expect(deck(page)).toHaveAttribute('data-screen', 'S4-6');
  const v05 = await metric();
  await gotoSlide(page, 'S4-6');
  expect((await metric()).top).toBeLessThanOrEqual(v05.top + 1);
  for (const step of ['M03', 'M08', 'SQ03-4']) {
    await gotoSlide(page, step);
    expect((await page.locator('.b32-v06-position').boundingBox())!.height).toBeLessThanOrEqual(v05.position + 1);
  }
});

test('390px Lab 04 관찰 목록의 체크박스 들여쓰기를 v0.5와 비교한다', async ({ page }) => {
  test.skip(!baselineOrigin, 'Set B32_V06_V05_BASE_URL to the local b32-v05 server.');
  await page.setViewportSize({ width: 390, height: 844 });
  const offsets = async () => {
    const core = page.locator('.b32-lab-core');
    const boxes = core.getByRole('checkbox');
    await expect(boxes.first()).toBeVisible();
    const left = (await core.boundingBox())!.x;
    return Promise.all((await boxes.all()).map(async box => (await box.boundingBox())!.x - left));
  };
  await page.goto(baselineOrigin + lab + '/04');
  const prior = await offsets();
  await page.goto(lab + '/04');
  expect(await offsets()).toEqual(prior);
  await zeroOverflow(page);
});

test('대표 화면 캡처', async ({ page }) => {
  test.skip(!output, 'Set B32_V06_QA_OUTPUT for screenshots.');
  test.setTimeout(90_000);
  await mkdirSync(output!, { recursive: true });
  for (const width of [1280, 1000, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['dark', 'light']) {
      await page.goto(story);
      await page.evaluate(theme => localStorage.setItem('codyssey-presentation-theme', theme), theme);
      await page.reload();
      await expect(struct(page)).toBeVisible();
      if (width === 1280 && theme === 'dark') await struct(page).getByRole('button', { name: 'Git' }).click();
      await page.screenshot({ path: join(output!, `hub-${width}-${theme}.png`) });
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const id of ['M03', 'M08', 'SQ03-4', 'S4-6']) {
    await gotoSlide(page, id);
    await page.screenshot({ path: join(output!, `${id}.png`) });
  }
  await page.goto(lab + '/04');
  await expect(page.getByText('보충', { exact: true })).toBeVisible();
  await page.screenshot({ path: join(output!, 'Lab04.png') });
});
