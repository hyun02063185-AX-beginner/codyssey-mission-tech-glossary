import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import manuscript from '../../content/mission-stories/main-m06/learning-v0.7.md?raw';
import guide from '../../content/mission-stories/main-m06/lab-guide-v0.3-r1.md?raw';
import B32HubV07 from './B32HubV07';
import B32VisualsV07 from './B32VisualsV07';
import { lessonV05 } from './lessonV05';
import { activeSlides, labCauses, learning, lensPath } from './learningV07';
import { parseLearningV07, readLabIdsV07, lensIds, validateCrudV07, type LearningSources } from './parseLearningV07';
import { followStory, hubHref, labBackHref, labHrefV07, labTokenFromHashV07, labTokenV07, readLabV07, readStoryV07, storyHref, storyLabHref, termReturnV07, termStoryHref } from './routeV07';
import { labPath } from './reviewMode';
import { storyPath } from './content';

const termFiles = import.meta.glob('../../content/terms/*.md');
const svgFiles = import.meta.glob<string>([
  '../../content/mission-stories/main-m06/assets/f3-diff-v03-*.svg',
  '../../content/mission-stories/main-m06/assets/f8-drafts-v03-*.svg',
], { eager: true, query: '?raw', import: 'default' });
const sources: LearningSources = {
  screens: lessonV05.screens, labIds: readLabIdsV07(guide), legacyIds: [...learning.legacy.keys()],
  termExists: id => Object.hasOwn(termFiles, `../../content/terms/${id}.md`),
  readSvg: name => svgFiles[`../../content/mission-stories/main-m06/assets/${name}`],
};
const getQuery = (url: string) => url.includes('?') ? '?' + url.split('?')[1].split('#')[0] : '';
const mutate = (before: string, after: string) => {
  expect(manuscript).toContain(before);
  return manuscript.replace(before, after);
};
const returnQuery = (key: string, value: string) => '?' + new URLSearchParams([[key, value]]).toString();
afterEach(() => vi.unstubAllGlobals());

describe('v0.7 원고와 빌드 계약', () => {
  it('원고의 전체 경로와 참조를 엄격히 읽는다', () => {
    const model = parseLearningV07(manuscript, sources);
    expect([model.units.size, model.quests.size, model.steps.size, model.labs.size, model.legacy.size]).toEqual([17, 2, 9, 9, 73]);
    expect(model.steps.get('rest-5')?.code.map(code => code.lang)).toEqual(['javascript', 'python', 'python']);
    expect(model.units.get('api-request')?.explanation).toContain('**API 키**는');
    expect(model.units.get('intro')?.visual).toBe('svg:f8-drafts-v03:main');
  });

  it.each([
    ['ID 형식', '### cli-entry ·', '### M01 ·'],
    ['순서 및 관점 행', '순서** git-ask · diff-hunk', '순서** git-ask · cli-entry · diff-hunk'],
    ['공식 목표', '순서** intro · git-ask', '순서** git-ask · intro'],
    ['Side 접두사', '#### stage-1 ·', '#### other-1 ·'],
    ['위치', '**위치** user-python', '**위치** missing-location'],
    ['등록 시각화', 'figure:cli-entry', 'figure:missing'],
    ['용어', 'ai-api, commit, pull-request, human-in-the-loop', 'missing-term, commit, pull-request, human-in-the-loop'],
    ['Lab', '**관련 실습** lab:01 · lab:08', '**관련 실습** lab:01 · lab:10'],
    ['레거시', '| M01 | intro | 이동 |', '| M01 | 허브 | 이동 |'],
    ['전이 기준', '405 Method Not Allowed', '404 Not Found'],
  ])('%s 오류는 빌드를 중단한다', (_label, before, after) => {
    expect(() => parseLearningV07(mutate(before, after), sources)).toThrow('B3-2 v0.7');
  });

  it('SVG 변형·근거 누락과 CRUD 기준표 오류를 막는다', () => {
    expect(() => parseLearningV07(manuscript, { ...sources, readSvg: () => undefined })).toThrow('SVG');
    expect(() => parseLearningV07(manuscript, { ...sources, hasRecord: id => id !== 'R10' })).toThrow('R10');
    const crud = learning.steps.get('rest-3')!.crud!;
    expect(crud.rows).toHaveLength(11);
    expect(() => validateCrudV07(crud)).not.toThrow();
    expect(() => validateCrudV07({ ...crud, rows: crud.rows.slice(1) })).toThrow('11행');
  });
});

describe('관점별 화면과 시각화', () => {
  const counts = [[14, 2, 9], [6, 1, 4], [10, 1, 6], [8, 1, 3]];

  it.each(lensIds.map((lens, i) => [lens, counts[i]] as const))('%s 경로와 허브', (lens, count) => {
    const path = lensPath(lens);
    expect([path.order.length, path.side.length, path.labs.length]).toEqual(count);
    expect(activeSlides(lens, path.order[0]).map(item => item.id)).toEqual(path.order);
    const html = renderToStaticMarkup(<MemoryRouter><B32HubV07 lens={lens} notice="" dismiss={() => {}}/></MemoryRouter>);
    expect(html).toContain(path.question);
    expect(html).toContain(`Main Quest · ${count[0]}`);
    expect(html).toContain(`Side Quest · ${count[1]}`);
    expect(html).toContain(`Practice Lab · ${count[2]}`);
    expect(html).toContain(storyHref({ id: path.order[0], lens }).replaceAll('&', '&amp;'));
  });

  it('AI는 요청 다음에 생성 내용을 보고 Lab 원인 링크는 관점에 따라 달라진다', () => {
    expect(lensPath('ai').order.indexOf('api-request')).toBeLessThan(lensPath('ai').order.indexOf('temperature'));
    expect(lensPath('all').order.indexOf('api-request')).toBeGreaterThan(lensPath('all').order.indexOf('temperature'));
    expect(labCauses('git', '03')).toEqual(['git-ask', 'stage-3']);
    expect(labCauses('git', '01')).toEqual([]);
    expect(labCauses('python', '03')).toEqual([]);
  });

  it('26개 시각화를 각각 한 번 렌더링한다', () => {
    vi.stubGlobal('window', { innerWidth: 1280 });
    const slides = [...learning.units.values(), ...learning.steps.values()];
    expect(slides).toHaveLength(26);
    for (const slide of slides) {
      const html = renderToStaticMarkup(<MemoryRouter><B32VisualsV07 slide={slide} lens="all"/></MemoryRouter>);
      expect(html.match(/data-v07-visual=/g), slide.id).toHaveLength(1);
      expect(html).not.toMatch(/role="tablist"|도식 보기 선택|도식 단계 이동|이전 단계|다음 단계/);
    }
  });

  const renderUnit = (id: string) => renderToStaticMarkup(<MemoryRouter>
    <B32VisualsV07 slide={learning.units.get(id)!} lens="all"/>
  </MemoryRouter>);

  it('Git의 두 파이프와 운영체제 종료 상태는 별개의 경로다', () => {
    const html = renderUnit('git-result');
    expect(html).toMatch(/data-pipe="stdout"[\s\S]*data-pipe="stderr"[\s\S]*result\.stdout[\s\S]*result\.stderr/);
    expect(html).toMatch(/data-exit-route="true"[\s\S]*운영체제[\s\S]*result\.returncode = 0/);
    expect(html).not.toContain('실행 폴더');
  });

  it('HTTP 요청과 응답 방향을 나누고 기본 검증 시나리오의 근거를 표시한다', () => {
    expect(renderUnit('api-request')).toContain('data-direction="request"');
    expect(renderUnit('http-response')).toContain('data-direction="response"');
    expect(renderUnit('response-extract')).toContain('data-direction="response"');
    expect(renderUnit('validate-exit')).toContain('<figcaption>수업용 구성 시나리오</figcaption>');
  });

  it('요청 JSON 구조 안에 system·user 발췌를 넣는다', () => {
    const html = renderUnit('request-json');
    expect(html).toMatch(/data-tone="ai"[\s\S]*&quot;messages&quot;: \[[\s\S]*class="v07-request-messages"[\s\S]*system[\s\S]*user/);
    expect(html).toContain('<code>You write Git commit messages in Korean. …</code>');
  });

  it('허브 질문과 근거에는 인라인 코드를 쓰고 context 검사 문구는 승인 원고를 따른다', () => {
    const html = renderToStaticMarkup(<MemoryRouter><B32HubV07 lens="all" notice="" dismiss={() => {}}/></MemoryRouter>);
    expect(html).toMatch(/aria-label="Side Quest 목록"[\s\S]*<code>git add<\/code>/);
    expect(html).toMatch(/aria-label="Practice Lab 목록"[\s\S]*<code>git diff --cached<\/code>/);
    expect(renderUnit('git-ask')).toMatch(/<figcaption>[^<]*<code>be21c49<\/code>/);
    const context = renderUnit('context');
    expect(context).toContain('이메일·인증 토큰·<code>api_key</code> 할당');
    expect(context).not.toContain('이메일·Bearer 토큰');
  });
});

describe('v0.7 정규 주소와 학습 왕복', () => {
  it.each([
    ['?lens=ai', '?lens=ai', false],
    ['?lens=all', '', true],
    ['?axis=git', '?lens=git', true],
    ['?axis=git,ai', '', true],
    ['?hub=side&axis=python', '?lens=python', true],
    ['?lens=git&lens=ai', '', true],
    ['?unit=not-found&lens=ai', '?lens=ai', true],
    ['?side=stage&lens=git', '?lens=git', true],
    ['?unit=cli-entry&lens=git&ret=git-ask', '?unit=cli-entry&lens=python', true],
    ['?unit=api-request&lens=git&ret=stage-2', '?unit=api-request&ret=stage-2', true],
    ['?unit=intro&side=stage-2', '', true],
    ['?unit=intro&unit=git-ask&scene=4', '?unit=api-request', true],
    ['?unit=git-result&lens=git&ret=git-result&from-lab=77', '?unit=git-result&lens=git', true],
    ['?unit=git-result&lens=git&x=1', '?unit=git-result&lens=git', true],
    ['?side=rest-5&lens=git', '?side=rest-5&lens=git', false],
    ['?path=main&step=M10&ret=M11&from-lab=07', '?unit=api-request&ret=http-response&from-lab=07', true],
    ['?path=side&step=SQ05-2', '', true],
    ['?scene=4&screen=6', '?unit=http-response', true],
    ['?' + 'x'.repeat(1024), '', true],
  ] as const)('%s 정규화', (search, expected, notice) => {
    const state = readStoryV07(search);
    expect(state.canonical).toBe(storyPath + expected);
    expect(Boolean(state.notice)).toBe(notice);
  });

  it('기존 73개 주소와 모든 관점별 Main·Side를 왕복한다', () => {
    for (const [id, mapping] of learning.legacy) {
      const old = /^S[1-6]-/.test(id)
        ? `?scene=${id[1]}&screen=${id.slice(3)}` : `?path=${id.startsWith('SQ') ? 'side' : 'main'}&step=${id}`;
      const state = readStoryV07(old);
      expect(state.kind === 'slide' ? state.id : undefined, id).toBe(mapping.target);
      expect(state.notice).toContain(mapping.notice);
    }
    for (const lens of lensIds) for (const id of [...lensPath(lens).order, ...learning.steps.keys()]) {
      const url = storyHref({ id, lens });
      expect(readStoryV07(getQuery(url))).toMatchObject({ id, lens, canonical: url, notice: '' });
    }
  });

  it('Main → Side → Lab → 용어 → Lab → Side → Main 맥락이 유지된다', () => {
    const main = { lens: 'git', id: 'git-ask' } as const;
    const side = readStoryV07(getQuery(followStory('stage-1', main)));
    if (side.kind !== 'slide') throw new Error('Side route');
    const step = readStoryV07(getQuery(followStory('stage-3', side)));
    if (step.kind !== 'slide') throw new Error('Side route');
    const lab = readLabV07('03', getQuery(storyLabHref('03', step)), '#results');
    expect(lab.context).toEqual({ lens: 'git', from: 'stage-3', ret: 'git-ask' });
    const token = labTokenV07('03', lab.context, 'results');
    expect(termReturnV07(returnQuery('b32-lab', token))?.href).toBe(`${labPath}/03?lens=git&from=stage-3&ret=git-ask#results`);
    const back = readStoryV07(getQuery(labBackHref('03', lab.context)!));
    expect(back).toMatchObject({ lens: 'git', id: 'stage-3', ret: 'git-ask', fromLab: '03' });
    expect(followStory('stage-4', back as typeof step)).not.toContain('from-lab');
    expect(storyHref({ lens: back.lens, id: 'git-ask' })).toBe(storyHref(main));
    expect(termReturnV07(getQuery(termStoryHref('git-diff', step)))?.href).toBe(step.canonical);
  });

  it('Lab 목차, 목록 밖 Lab, 레거시 Lab 출발점과 잘못된 용어 토큰', () => {
    expect(readLabV07('01', '?lens=ai').notice).toBe('');
    expect(readLabV07('04', '?lens=python&from=SQ02-1').context).toMatchObject({ lens: 'python', from: 'capture' });
    expect(readLabV07('03', '?lens=git&from=SQ05-1').context.from).toBeUndefined();
    expect(readLabV07('03', '?lens=git&from=stage-3&ret=stage-3').context.ret).toBeUndefined();
    expect(labHrefV07(undefined, { lens: 'git', from: 'stage-3', ret: 'git-ask' })).toBe(labPath + '?lens=git');
    const row = labTokenV07(undefined, { lens: 'git' }, '', 0);
    expect(termReturnV07(returnQuery('b32-lab', row))?.href).toBe(labPath + '?lens=git#결과-0');
    expect(termReturnV07(returnQuery('b32-story', 'scene=4&screen=6'))?.href).toBe(storyPath + '?unit=http-response');
    for (const value of ['07:SQ03-5:M10', 'v07|lab:77|lens=git|', 'v07|lab:03|lens=bad|', 'v07|lab:03||evil',
      'v07|index:10000|lens=git|', 'v07|lab:03|lens=git&lens=git|']) expect(termReturnV07(returnQuery('b32-lab', value))).toBeUndefined();
    expect(termReturnV07(returnQuery('b32-story', 'scene=4&screen=6&bad=1'))).toBeUndefined();
    expect(termReturnV07(returnQuery('b32-story', 'https://outside.example'))).toBeUndefined();
    expect(termReturnV07(returnQuery('b32-lab', row) + '&b32-story=unit%3Dintro')).toBeUndefined();
    expect(hubHref('git')).toBe(storyPath + '?lens=git');
  });

  it.each(['results', 'b', 'c'])('클릭 시점의 Lab 주소에서 #%s와 관점을 복원한다', anchor => {
    const base = labPath + '/03?lens=git&from=stage-3&ret=git-ask';
    const token = labTokenFromHashV07('03', base + '#' + anchor)!;
    expect(termReturnV07(returnQuery('b32-lab', token))?.href).toBe(base + '#' + anchor);
    expect(labTokenFromHashV07('03', base.replace('/03?', '/04?') + '#' + anchor)).toBeUndefined();
    expect(labTokenFromHashV07('03', base + '#unknown')).toBe(labTokenFromHashV07('03', base));
  });
});
