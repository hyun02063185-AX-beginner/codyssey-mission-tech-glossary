import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const root = process.env.B32_PUBLIC_RELEASE === '1' ? '/codyssey-mission-tech-glossary/' : '/';
const story = '/missions/main-M09/story';
const main = 'I0 I1 S01 S02 S03 S04 S05 N1 N3 S06 S07 S08 S09 S10 S11 S12 S13 S14'.split(' ');
const side = ['SQ1', 'SQ2', 'SQ3', 'SQ4'];
const open = async (page: Page, query = '') => {
  await page.goto(root + '#' + story + (query ? '?screen=' + query : ''));
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
};
const search = (page: Page) => new URL(page.url()).hash.split('?')[1] ?? '';
const at = async (page: Page, query: string) => {
  await expect.poll(() => search(page)).toBe(query && 'screen=' + query);
  // 주소가 먼저 바뀐다. 다음 키 입력이 앞 장면에 닿지 않게 화면까지 기다린다.
  if (query) await expect(page.locator('[data-b51-screen]')).toHaveAttribute('data-b51-screen', query.split('&')[0]);
};
const top = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (위)' });
const bottom = (page: Page) => page.getByRole('navigation', { name: '장면 이동 (아래)' });
const panel = (page: Page) => page.locator('#story-explanation');
const seek = (page: Page) => page.getByRole('slider', { name: '단계' });
const figText = (page: Page) => page.locator('.b51-figure svg.fig').first().evaluate(svg => [...svg.querySelectorAll('text')].map(text => text.textContent).join(' '));
const settle = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => {}))));

// 화면 원고를 구현과 따로 읽는다.
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<br>/g, '').replace(/[*`]/g, '').replace(/\s+/g, '');
const source = readFileSync(new URL('../content/mission-stories/main-m09/screen-s1.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const copy = Object.fromEntries([...source.matchAll(/^## ([ISN]\d+)\. (.+)\n\n([\s\S]*?)(?=^## |^---)/gm)].map(([, id, title, body]) => {
  const line = (name: string) => plain(new RegExp(`^\\*\\*${name}\\*\\* (.+)$`, 'm').exec(body)?.[1] ?? '');
  return [id, { title: plain(title), lead: plain(body.split('\n\n')[0]), p: line('P'), next: line('다음') || line('자기 확인'), caution: line('주의') }];
}));

// 사이드 퀘스트의 영역과 그림
const areas = Object.fromEntries([...source.matchAll(/^### (SQ\d)\. .+\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)].map(([, id, body]) => {
  const list: { title: string; part: string; blocks: string[][] }[] = [];
  for (const [, head, text] of body.matchAll(/^#### (.+)\n([\s\S]*?)(?=^#### |$(?![\s\S]))/gm)) {
    const [area, parts, title] = head.split(' | ');
    if (list.at(-1)?.title !== area) list.push({ title: area, part: parts.split(',')[0], blocks: [] });
    list.at(-1)!.blocks.push([title, text.trim().split('\n\n')[0], /^\*\*주의\*\* (.+)$/m.exec(text)?.[1] ?? ''].map(plain));
  }
  return [id, list];
}));

const recorded: { cmd: string | null; reply: string | null; used: number }[] =
  JSON.parse(readFileSync(new URL('../src/b51Story/figures/states.json', import.meta.url), 'utf8')).s14;

/** 그림의 글자 크기, 겹침, 잘림과 화면의 가로 넘침을 잰다. */
function measure() {
  const need: Record<string, number> = { result: 26, key: 21, code: 20, sub: 17, ev: 16 };
  const bad: string[] = [];
  for (const svg of document.querySelectorAll<SVGSVGElement>('.b51-figure svg.fig')) {
    const width = svg.getBoundingClientRect().width;
    if (!width) { bad.push('그림 폭 0'); continue; }
    const height = svg.viewBox.baseVal.height;
    const texts = [...svg.querySelectorAll('text')].filter(text => text.textContent!.trim()).map(text => {
      const box = text.getBBox();
      const role = Object.keys(need).find(name => text.classList.contains(name));
      const size = parseFloat(getComputedStyle(text).fontSize) * width / 1280;
      if (!role) bad.push('역할 없음 ' + text.textContent);
      else if (innerWidth >= 1280 && size < need[role] - .01) bad.push(`작은 글자 ${text.textContent} ${size.toFixed(1)}`);
      if (box.x < -1 || box.x + box.width > 1281 || box.y < -3 || box.y + box.height > height + 3) bad.push('그림 밖 ' + text.textContent);
      return { text, box };
    });
    if (!texts.length) bad.push('빈 그림');
    texts.forEach((a, i) => texts.slice(i + 1).forEach(b => {
      const x = Math.min(a.box.x + a.box.width, b.box.x + b.box.width) - Math.max(a.box.x, b.box.x);
      const y = Math.min(a.box.y + a.box.height, b.box.y + b.box.height) - Math.max(a.box.y, b.box.y);
      if (x > 1 && y > 6) bad.push(`겹침 ${a.text.textContent} / ${b.text.textContent}`);
    }));
  }
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth) bad.push('가로 넘침');
  if (innerWidth >= 1280) for (const element of document.querySelectorAll('.b51-story .story-dock-frame *')) {
    if (element.closest('svg') || !element.getClientRects().length) continue;
    if ([...element.childNodes].some(node => node.nodeType === 3 && node.textContent!.trim()) && parseFloat(getComputedStyle(element).fontSize) < 15) bad.push('15px 미만 ' + element.textContent!.trim().slice(0, 20));
  }
  const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
  if (new Set(ids).size !== ids.length) bad.push('중복 id');
  return [...new Set(bad)];
}

test.beforeEach(({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
  info.annotations.push({ type: 'errors', get description() { return errors.join('\n'); } });
});
test.afterEach(({}, info) => {
  expect(info.annotations.find(item => item.type === 'errors')?.description).toBe('');
});

test.describe('화면', () => {
  for (const [id, query, area] of [...main.map(id => [id, id, null] as const), ...side.flatMap(id => areas[id].map(area => [id, `${id}&part=${area.part}`, area] as const))]) test(`${query}: 모든 단계의 그림, 원고, 설명`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const [width, height] of [[1440, 900], [1920, 1080], [1280, 720], [390, 844]]) {
      await page.setViewportSize({ width, height });
      if (width === 1440) {
        await open(page, query);
        await page.evaluate(() => document.fonts.ready);
        if (area) {
          await expect(page.locator('.b51-areas [aria-pressed="true"]')).toContainText(area.title);
          const text = plain(await page.locator('.story-slide').innerText());
          for (const line of area.blocks.flat()) expect(text).toContain(line);
          await expect(page.locator('.b51-block')).toHaveCount(area.blocks.length);
        }
        if (copy[id]) {
          const text = plain(await page.locator('.story-slide').innerText());
          for (const name of ['title', 'lead', 'next', 'caution'] as const) expect(text, name).toContain(copy[id][name]);
        }
      }
      for (const theme of width >= 1280 ? ['dark', 'light'] : ['dark']) {
        await page.locator('.learning-focus-menu').evaluate((menu, open) => { (menu as HTMLDetailsElement).open = open; }, true);
        await page.getByRole('combobox', { name: '강의 화면 테마' }).selectOption(theme);
        await page.locator('.learning-focus-menu').evaluate((menu, open) => { (menu as HTMLDetailsElement).open = open; }, false);
        for (const figure of await page.locator('.b51-figure').all()) {
          const keys = figure.locator('[data-key]'), steps = figure.locator('[data-step]'), slider = figure.locator('input[type=range]');
          const keyCount = await keys.count(), stepCount = await steps.count();
          const frames = await slider.count() ? Number(await slider.getAttribute('max')) + 1 : 0;
          for (let key = 0; key < Math.max(1, keyCount); key++) {
            if (keyCount) await keys.nth(key).click();
            for (let step = 0; step < Math.max(1, stepCount, frames); step++) {
              if (frames) await slider.fill(String(step)); else if (stepCount) await steps.nth(step).click();
              await settle(page);
              expect(await page.evaluate(measure), `${width} ${theme} ${key}/${step}`).toEqual([]);
            }
          }
          if (frames) await slider.fill('0'); else if (stepCount) await steps.first().click();
        }
      }
      await top(page).getByRole('button', { name: '설명 (P)' }).click();
      await expect(panel(page)).toBeVisible();
      if (copy[id]) expect(plain(await panel(page).innerText())).toContain(copy[id].p);
      expect(await panel(page).locator('details[open]').count()).toBe(0);
      expect(await page.evaluate(measure), `${width} P`).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(panel(page)).toBeHidden();
    }
    // 답과 이론을 모두 펼쳐도 원고 기호나 편집 표시가 보이지 않는다.
    await page.evaluate(() => document.querySelectorAll('details').forEach(item => { item.open = true; }));
    const shown = await page.locator('.story-slide, #story-explanation').allTextContents();
    expect(shown.join(' ')).not.toMatch(/&gt;|&lt;|&amp;|<br>|\*\*|undefined|NaN|\]\(|시안|초안|파일럿|지시서|STORY_GATE|Owner/);
  });
});

test.describe('이동', () => {
  test('학습 목록에서 들어와 강의 소개를 거쳐 시작한다', async ({ page }) => {
    await page.goto(root + '#/missions/main-M09');
    await page.locator(`main a[href="#${story}"]`).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('B5-1');
    await expect(page.getByText('PC 화면에서 학습하는 것을 권장합니다')).toBeVisible();
    await expect(page.getByRole('navigation', { name: '스토리 목차' }).getByRole('link')).toHaveCount(22);
    await page.getByRole('link', { name: /강의 시작하기/ }).click();
    await at(page, 'I0');
  });

  test('18장면을 순서대로 지나 강의 소개로 돌아간다', async ({ page }) => {
    await open(page, 'I0');
    await expect(top(page).getByRole('button', { name: '← 이전' })).toBeDisabled();
    for (const [index, id] of main.entries()) {
      await at(page, id);
      await expect(page.locator('[data-b51-position]')).toHaveText(`화면 ${index + 1} / 18`);
      if (index < 17) await bottom(page).getByRole('button', { name: /^다음: / }).click();
    }
    await expect(top(page).getByRole('button', { name: '다음 →' })).toBeDisabled();
    await bottom(page).getByRole('link', { name: '강의 소개로 →' }).click();
    await at(page, '');
  });

  test('직접 주소, 잘못된 주소, 뒤로 가기, 새로고침', async ({ page }) => {
    await open(page, 'S05&step=3');
    await expect(page.locator('[data-step="2"]')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator('[data-step="2"]')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press('ArrowRight');
    await at(page, 'N1');
    await page.keyboard.press('ArrowLeft');
    await at(page, 'S05');
    await expect(page.locator('[data-step="2"]')).toHaveAttribute('aria-pressed', 'true');
    await page.goBack();
    await at(page, 'N1');
    await page.locator('.b51-figure svg').click();
    await page.keyboard.press('ArrowRight');
    await at(page, 'N3');
    await open(page, 'S05&step=99');
    await at(page, 'S05');
    await open(page, 'ZZ9');
    await at(page, '');
  });

  for (const [scene, step, link, sideId, part] of [
    ['I0', 0, 0, 'SQ1', '1-2'], ['S05', 2, 1, 'SQ1', '1-4'], ['N3', 1, 0, 'SQ3', '3-4'], ['N3', 2, 1, 'SQ3', '3-1'], ['S06', 1, 0, 'SQ3', '3-7'], ['S10', 3, 1, 'SQ4', '4-4'], ['S14', 7, 0, 'SQ1', '1-5'],
  ] as const) test(`${scene} → ${sideId} ${part} → 보던 단계와 자리로 복귀`, async ({ page }) => {
    await open(page, scene + (step ? `&step=${step + 1}` : ''));
    await top(page).getByRole('button', { name: '사이드 퀘스트' }).click();
    const button = page.locator('.b51-quests button').nth(link);
    await expect(page.locator('.b51-quests button').first()).toBeFocused();
    const before = await page.evaluate(() => scrollY);
    await button.click();
    await at(page, `${sideId}&from=${scene}&part=${part}`);
    const block = page.locator(`[data-b51-part~="${part}"]`).first();
    await expect(block.locator('h2')).toBeFocused();
    await expect(block.locator('h2')).toBeInViewport();
    await expect(page.locator('.b51-areas [aria-pressed="true"]')).toHaveCount(1);
    await top(page).getByRole('link', { name: '← 본편으로 돌아가기' }).click();
    await at(page, scene);
    if (step && scene !== 'S14') await expect(page.locator(`[data-step="${step}"]`)).toHaveAttribute('aria-pressed', 'true');
    if (scene === 'S14') await expect(seek(page)).toHaveValue(String(step));
    expect(Math.abs(await page.evaluate(() => scrollY) - before)).toBeLessThan(40);
  });

  test('설명 (P)의 링크도 사이드 퀘스트를 열고 돌아온다', async ({ page }) => {
    for (const [scene, target] of [['S05', 'SQ1&from=S05&part=1-4'], ['N1', 'SQ2&from=N1&part=2-5'], ['N3', 'SQ3&from=N3&part=3-3'], ['S10', 'SQ4&from=S10']]) {
      await open(page, scene);
      await top(page).getByRole('button', { name: '설명 (P)' }).click();
      await panel(page).locator('a[data-side]').first().click();
      await at(page, target);
      await expect(panel(page)).toBeHidden();
      await bottom(page).getByRole('link', { name: '본편으로 돌아가기 →' }).click();
      await at(page, scene);
    }
  });

  test('학습 인덱스는 22개를 보이고, 직접 연 SQ는 기본 장면으로 돌아간다', async ({ page }) => {
    await open(page, 'S08');
    await expect(top(page).getByRole('button', { name: '사이드 퀘스트' })).toHaveCount(0);
    await top(page).getByRole('button', { name: '학습 인덱스' }).click();
    const index = page.locator('#story-index-dialog');
    await index.getByRole('button', { name: '모두 펼치기' }).click();
    await expect(index.locator('.b51-index-links a')).toHaveCount(22);
    await expect(index.locator('[aria-current="page"]')).toContainText('S08');
    await index.getByRole('link', { name: /^SQ4/ }).click();
    await at(page, 'SQ4');
    await top(page).getByRole('link', { name: '← 본편으로 돌아가기' }).click();
    await at(page, 'S10');
  });

  test('예전 19장면의 주소를 알맞은 장면으로 잇는다', async ({ page }) => {
    for (const [old, now, title] of [['I3', 'I0', 'Redis의 탄생과 자료구조의 선택'], ['N2', 'SQ3&from=N3&part=3-1', '배열과 연결 리스트'], ['SQ3&from=N2&part=3-5', 'SQ3&from=N3&part=3-3', '배열과 연결 리스트'], ['SQ4&step=3', 'SQ4&step=3&part=4-4', '트리와 최소 힙']]) {
      await open(page, old);
      await at(page, now);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    }
    await expect(page.locator('[data-b51-figure="SQ4"] [data-step="2"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('사이드 퀘스트의 영역을 바로 옮기고, 설명 (P)도 그 영역을 보인다', async ({ page }) => {
    await open(page, 'SQ3&from=S06');
    const tab = (name: string) => page.locator('.b51-areas').getByRole('button', { name });
    await expect(tab('접근 방식')).toHaveAttribute('aria-pressed', 'true');
    await tab('효율과 활용').click();
    await at(page, 'SQ3&from=S06&part=3-5');
    await expect(page.getByText('이해 확인')).toBeVisible();
    await tab('접근 방식').click();
    await page.getByRole('button', { name: '다음 영역 · 연산 방식 →' }).click();
    await expect(tab('연산 방식')).toBeFocused();
    await expect(tab('연산 방식')).toBeInViewport();
    await page.keyboard.press('p');
    await expect(panel(page)).toContainText('3-4 · 삽입, 삭제, 순서 이동');
    await expect(panel(page)).not.toContainText('3-1 · 배열의 인덱스');
    // 설명을 연 채로 영역을 옮긴다.
    await panel(page).getByRole('button', { name: '접근 방식' }).click();
    await expect(panel(page)).toContainText('3-1 · 배열의 인덱스');
    await panel(page).getByRole('button', { name: '연산 방식' }).click();
    await expect(panel(page)).toContainText('3-4 · 삽입, 삭제, 순서 이동');
    await page.evaluate(() => window.scrollTo(0, 1400));
    await expect(tab('연산 방식')).not.toBeInViewport();
    await panel(page).getByRole('button', { name: '효율과 활용' }).click();
    await expect(tab('효율과 활용')).toBeInViewport();
    await panel(page).getByRole('button', { name: '연산 방식' }).click();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: '단일 연결과 이중 연결 ↓' }).click();
    await expect(page.getByRole('heading', { name: '단일 연결과 이중 연결' })).toBeFocused();
    await expect(page.getByRole('heading', { name: '단일 연결과 이중 연결' })).toBeInViewport();
    // 단계를 눌러도 보던 자리가 움직이지 않는다.
    await open(page, 'SQ4&part=4-4');
    await page.evaluate(() => scrollTo(0, 500));
    const steps = page.locator('[data-b51-figure="SQ4"] [data-step]');
    await steps.nth(3).click();
    await at(page, 'SQ4&step=4&part=4-4');
    expect(await page.evaluate(() => scrollY)).toBe(500);
    await bottom(page).getByRole('link', { name: '본편으로 돌아가기 →' }).click();
    await at(page, 'S10');
  });

  test('P와 Esc 키, 테마 선택이 유지된다', async ({ page }) => {
    await open(page, 'S03');
    await page.keyboard.press('p');
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await page.locator('.learning-focus-menu > summary').click();
    await page.getByRole('combobox', { name: '강의 화면 테마' }).selectOption('light');
    await open(page, 'S09');
    await page.reload();
    await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme', 'light');
  });
});

test.describe('조작', () => {
  test('S06은 키마다 처음 단계에서 시작하고, 다시 열어도 키와 단계를 기억한다', async ({ page }) => {
    await open(page, 'S06');
    await expect(page.locator('[data-key="D"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-step="2"]').click();
    await page.locator('[data-key="C"]').click();
    await expect(page.locator('[data-step="0"]')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: '한 단계 ▶' }).click();
    await at(page, 'S06&step=2');
    await top(page).getByRole('button', { name: '다음 →' }).click();
    await at(page, 'S07');
    await top(page).getByRole('button', { name: '← 이전' }).click();
    await expect(page.locator('[data-key="C"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-step="1"]')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: '초기화' }).click();
    await at(page, 'S06');
  });

  test('S14의 13단계는 앞뒤로 옮겨도 같은 그림이다', async ({ page }) => {
    await open(page, 'S14');
    const drawing = () => page.locator('svg.fig').evaluate(svg => svg.innerHTML.replace(/ style="[^"]*"/g, ''));
    const frames: string[] = [];
    for (let step = 0; step < 13; step++) {
      if (step) await page.getByRole('button', { name: '다음 단계 →' }).click();
      await expect(seek(page)).toHaveValue(String(step));
      await settle(page);
      const shown = await figText(page);
      for (const value of [recorded[step].cmd, recorded[step].reply, String(recorded[step].used)]) if (value) expect(shown, `${step}`).toContain(value);
      frames.push(await drawing());
    }
    expect(new Set(frames).size).toBe(13);
    await expect(page.getByRole('button', { name: '다음 단계 →' })).toBeDisabled();
    for (let step = 11; step >= 0; step--) {
      await page.getByRole('button', { name: '← 이전 단계' }).click();
      expect(await drawing()).toBe(frames[step]);
    }
    // 잇달아 눌러도 누른 횟수만큼 옮긴다.
    await page.getByRole('button', { name: '다음 단계 →' }).evaluate(async button => {
      for (let i = 0; i < 9; i++) { (button as HTMLButtonElement).click(); await new Promise(requestAnimationFrame); }
    });
    await expect(seek(page)).toHaveValue('9');
    await settle(page);
    expect(await drawing()).toBe(frames[9]);
  });

  test('S14는 저절로 시작하지 않고, 재생·일시정지·끝에서 멈춤이 동작한다', async ({ page }) => {
    test.setTimeout(60_000);
    await page.clock.install();
    await open(page, 'S14');
    const play = page.locator('.b51-play');
    await page.clock.runFor(4000);
    await expect(seek(page)).toHaveValue('0');
    await play.click();
    await page.clock.runFor(3300);
    await expect(seek(page)).toHaveValue('1');
    await play.click();
    await page.clock.runFor(4000);
    await expect(seek(page)).toHaveValue('1');
    await play.click();
    await page.getByRole('button', { name: '← 이전 단계' }).click();
    await page.clock.runFor(4000);
    await expect(seek(page)).toHaveValue('0');
    await seek(page).fill('11');
    await play.click();
    await page.clock.runFor(3300);
    await expect(seek(page)).toHaveValue('12');
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await play.click();
    await expect(seek(page)).toHaveValue('0');
    await page.keyboard.press('p');
    await page.clock.runFor(4000);
    await expect(seek(page)).toHaveValue('0');
  });

  test('S13은 학습자의 직접 실습과 남은 기록을 구분한다', async ({ page }) => {
    await open(page, 'S13');
    expect(await figText(page)).toMatch(/학습자 직접 실습.*121 \/ 121 통과.*자기 설명 · 기록 없음/);
  });

  test('움직임 줄이기에서는 재생을 숨기고 전환 없이 옮긴다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'S14');
    await expect(page.locator('.b51-play')).toBeHidden();
    await page.getByRole('button', { name: '다음 단계 →' }).click();
    await expect(seek(page)).toHaveValue('1');
    expect(await page.locator('svg.fig').evaluate(svg => svg.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test('좁은 화면과 200% 확대에서 가로로 넘치지 않고 버튼은 44px 이상이다', async ({ page }) => {
    for (const [width, height] of [[390, 844], [360, 740], [720, 450], [1000, 700]]) {
      await page.setViewportSize({ width, height });
      for (const id of ['I0', 'I1', 'S06', 'S14', 'SQ2', 'SQ3']) {
        await open(page, id);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width} ${id}`).toBe(true);
        const small = await page.locator('.b51-controls button:visible, .story-top-nav button:visible, .b51-quests button:visible, .b51-areas button:visible, .b51-next-area:visible').evaluateAll(all => all.filter(item => item.getBoundingClientRect().height < 43.9).map(item => item.textContent));
        expect(small, `${width} ${id}`).toEqual([]);
      }
    }
  });
});

test.describe('문체', () => {
  // 화면과 설명 (P)에서 이해 확인 문제를 뺀 글이다. 의문문은 그 문제에만 쓴다.
  const asked = (page: Page) => page.locator('.b51-frame, .b51-overview').first().evaluate(frame => {
    const copy = frame.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.b51-quiz, .b51-outro, pre, code').forEach(node => node.remove());
    copy.querySelectorAll('.b51-prose p').forEach(title => {
      if (/^(이해 확인|자기 설명 확인)/.test(title.textContent!.trim())) title.nextElementSibling!.remove();
    });
    const lines = [...copy.querySelectorAll('h1, h2, h3, h4, p, li, td, th, text, blockquote, button, a, figcaption, summary')].map(node => node.textContent!.trim());
    return [...new Set(lines.filter(line => /\?|[가-힣]까(?=[\s.,]|$)|[는은인]가(?=[\s.,]|$)|(?:보|하|두|놓|찾|넣)자(?=[\s.,]|$)/.test(line) && !line.startsWith('자기 확인')))];
  });
  const pages = { 본편: ['', ...main], '사이드 퀘스트': side.flatMap(id => areas[id].map(area => `${id}&part=${area.part}`)) };
  for (const [name, list] of Object.entries(pages)) test(`${name}의 제목과 설명은 명사형과 평서체이다`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const query of list) {
      await open(page, query);
      if (query) {
        await at(page, query);
        await page.keyboard.press('p');
        await expect(panel(page)).toBeVisible();
      }
      expect.soft(await asked(page), query || '강의 소개').toEqual([]);
      if (query) await page.keyboard.press('p');
    }
  });
});
