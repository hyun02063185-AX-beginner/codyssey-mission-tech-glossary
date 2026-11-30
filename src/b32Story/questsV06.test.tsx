import source from '../../content/mission-stories/main-m06/quests-v0.6.md?raw';
import originalSource from '../../content/mission-stories/main-m06/storyboard-v0.5.md?raw';
import labSource from '../../content/mission-stories/main-m06/lab-guide-v0.3-r1.md?raw';
import design from '../../content/mission-stories/main-m06/design-v0.6.md?raw';
import handover from '../../content/mission-stories/main-m06/handover-v0.6.md?raw';
import owner from '../../reports/b32-learning-hub-v06/owner-instruction.md?raw';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import B32StoryV06 from './B32StoryV06';
import B32LabV05 from './B32LabV05';
import B32LabV06 from './B32LabV06';
import { lessonV05 } from './lessonV05';
import { axes, parseQuestsV06 } from './parseQuestsV06';
import { hubItems, mainGroups, matchedAxis, questsV06, sideGroups, toggleAxis } from './questsV06';
import { followStory, hubHref, labHrefV06, labStoryV06, labTermValue, readLabV06, readStoryV06, recoveryNotice, storyHref, storyPosition, storyTermHref, termReturnV06 } from './routeV06';
import { crudExample, initialStore, memoTargets, methods, runCrud, statusText } from './restCrudV06';
import { containsSecret } from '../../content/mission-stories/main-m06/_tools/secret-check.cjs';
import { learningPositions } from './learningIndexV05';
import { storyPath } from './content';
import { labPath } from './reviewMode';

const terms = import.meta.glob('../../content/terms/*.md');
const termExists = (id: string) => Object.hasOwn(terms, `../../content/terms/${id}.md`);
const reports = import.meta.glob<string>('../../reports/b32-learning-hub-v06/{README,codex-design-review,codex-preanalysis}.md',
  { query: '?raw', import: 'default', eager: true });
const originals = lessonV05.screens;

describe('v0.6 원고 검증과 재사용', () => {
  test('모든 단계·블록·용어와 Owner §12의 재사용 관계를 대조한다', () => {
    const parsed = parseQuestsV06(source, originals, termExists);
    expect(parsed.main.steps).toHaveLength(15);
    expect(parsed.side.map(quest => quest.steps.length)).toEqual([5, 5, 5, 5, 5]);
    expect(parsed.practice.steps.map(step => step.id.slice(1))).toEqual(parsed.practice.steps.map(step => step.lab));
    expect([...parsed.originalAxes.keys()]).toEqual(originals.map(screen => screen.id));
    const expected = new Set<string>();
    const targets = owner.split('## 12. ')[1].split('## 13. ')[0];
    for (const [, id, group] of targets.matchAll(/^- (S[1-6]-\d+[a-z]?): (.*)$/gm)) {
      group.split(', ').forEach(path => expected.add(`${id}:${path}`));
    }
    const actual = new Set<string>();
    for (const step of [...parsed.stages, ...parsed.practice.steps]) {
      const kind = 'lab' in step ? `Lab${step.lab}` : step.path === 'main' ? 'Main' : step.group;
      step.sourceScreens.forEach(screen => actual.add(`${screen.id}:${kind}`));
    }
    actual.add(`${parsed.hub.original.id}:Hub`);
    expect([...expected].filter(key => !actual.has(key))).toEqual([]);
    expect([...actual].filter(key => !expected.has(key)).sort()).toEqual(['S2-4:Main', 'S3-2:Main', 'S3-5:Lab02']);
    const figures = parsed.stages.flatMap(step => step.materials.flatMap(item =>
      item.kind === 'original' && item.block === 'figure' && item.source.figure.kind === 'interactive' ? [item.source.figure.id] : []));
    expect([...new Set(figures)].sort((a,b) => Number(a.slice(1)) - Number(b.slice(1)))).toEqual(Array.from({ length: 12 }, (_, index) => `I${index + 1}`));
    expect(parsed.hub.nodes).toHaveLength(5);
    expect(parsed.hub.edges.map(edge => [edge.from, edge.to, edge.direction])).toEqual([
      ['user', 'python', '한쪽'], ['git', 'python', '양쪽'], ['python', 'ai', '양쪽'], ['python', 'draft', '한쪽'],
    ]);
  });

  test.each([
    ['문서 제목', '## 학습 허브', '## 학습'],
    ['중복 필드', '**허브 부제** ', '**허브 부제** 중복\n\n**허브 부제** '],
    ['구조도 연결', '| git | python | 양쪽 |', '| git | ai | 양쪽 |'],
    ['기술 축', '| S1-2 | git |', '| S1-2 | http |'],
    ['목표 순서', '**목표** 3', '**목표** 1'],
    ['Main 단계', '### M01 ·', '### M20 ·'],
    ['Side 단계', '#### SQ01-2 ·', '#### SQ01-7 ·'],
    ['Side 순서', '**단계** 실제 관찰', '**단계** 동작 원리'],
    ['원본 자료', 'S1-4:figure · S1-1:figure', 'S1-4:table · S1-1:figure'],
    ['Main 실습 금지', 'S3-4:result · S3-5:figure', 'S3-4:practice · S3-5:figure'],
    ['이해 확인', '**이해 확인** S6-1:마무리', '**이해 확인** S7-1'],
    ['이어 보기', 'SQ01 · SQ05 · lab:01', 'SQ51 · SQ05 · lab:01'],
    ['추가 용어', 'rest-api, http, https, json, crud', 'unknown-term, http, https, json, crud'],
    ['Lab 번호', '**Lab** 01', '**Lab** 09'],
    ['근거 유형', '**근거** 구현 · 소스', '**근거** 잘못됨 · 소스'],
    ['다음 ID', '**다음 ID** 3', '**다음 ID** 1'],
    ['메모 중복', '{"id": 2, "text": "커밋', '{"id": 1, "text": "커밋'],
  ])('%s 오류는 빌드 파서가 거부한다', (_, valid, invalid) => {
    expect(source).toContain(valid);
    expect(() => parseQuestsV06(source.replace(valid, invalid), originals, termExists)).toThrow();
  });

  test('현재 위치·목표 구획·탭 수와 축을 원고에서 파생한다', () => {
    const m03 = questsV06.main.steps.findIndex(step => step.id === 'M03') + 1;
    const sq02 = sideGroups.find(group => group.id === 'SQ02')!;
    expect([m03, questsV06.main.steps.length]).toEqual([3, 15]);
    expect([sq02.steps.findIndex(step => step.id === 'SQ02-4') + 1, sq02.steps.length]).toEqual([4, 5]);
    expect(learningPositions.find(pos => pos.id === 'S4-5a')).toMatchObject({ overall: 22, total: 33 });
    expect(mainGroups.map(group => group.id)).toEqual(['도입','3','4','2','1','5','정리']);
    expect(mainGroups.find(group => group.id === '3')?.steps.map(step => step.id)).toEqual(['M02','M03','M04']);
    expect(Object.values(hubItems).map(items => items.length)).toEqual([15, 5, 9]);
    expect(sq02.axes).toEqual(['git', 'python']);
    let selection = toggleAxis([], 'git');
    expect(hubItems.main.filter(item => matchedAxis(item, selection)).length).toBeGreaterThan(0);
    selection = toggleAxis(selection, 'python');
    expect(selection).toEqual(['git','python']);
    selection = toggleAxis(selection, 'git');
    expect(selection).toEqual(['python']);
    expect(toggleAxis(selection, 'python')).toEqual([]);
    expect(hubHref('side', [])).toBe(`${storyPath}?hub=side`);
    expect(axes).toHaveLength(3);
  });

  test('v0.5 원고와 Lab 기준 Git blob, v0.6 원고의 민감정보 패턴', async () => {
    const blobs = [
      [originalSource, '6041dbf81d69f7a061487a8f840b9ce5480871e3'],
      [labSource, '63e48daaab6a8c8082d975b955cac08ef277ef7c'],
    ];
    const encoder = new TextEncoder();
    for (const [file, expected] of blobs) {
      const data = encoder.encode(`blob ${encoder.encode(file).length}\0${file}`);
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', data));
      expect([...hash].map(byte => byte.toString(16).padStart(2, '0')).join('')).toBe(expected);
    }
    for (const document of [source, design, handover, ...Object.values(reports)]) {
      expect(containsSecret(document)).toBe(false);
    }
  });

  test('허브 원문이 지정된 구획에 있고 원본 슬라이드와 I13이 서버 렌더링된다', () => {
    const render = (url: string) => {
      vi.stubGlobal('window', { innerWidth: 1280 });
      try { return renderToStaticMarkup(<MemoryRouter initialEntries={[url]}><B32StoryV06/></MemoryRouter>); }
      finally { vi.unstubAllGlobals(); }
    };
    const hub = render(`${storyPath}?hub=lab`);
    const panel = hub.slice(hub.indexOf('id="b32-panel-lab"'), hub.indexOf('class="b32-v06-orientation"'));
    const orientation = hub.slice(hub.indexOf('class="b32-v06-orientation"'));
    expect(panel).toContain(lessonV05.intro.practice);
    expect(orientation).toContain(lessonV05.intro.question);
    expect(orientation).toContain('Python의 딕셔너리·리스트를 안다고 가정합니다');
    expect(orientation).toContain('프로그램은 커밋, push, PR 등록을 하지 않습니다');
    expect(orientation).toContain('REST API 요청을 구성하고');
    expect(orientation).toContain('data-state="all"');
    expect(hub.indexOf('전체 미션 구조도')).toBeLessThan(hub.indexOf('role="tablist"'));
    expect(render(`${storyPath}?scene=4&screen=5a`)).toContain('data-diagram="I11"');
    const crud = render(`${storyPath}?path=side&step=SQ03-4`);
    expect(crud).toContain('data-diagram="I13"');
    expect(crud).toContain('가상 메모 저장소 (초기 상태)');
    expect(crud).not.toContain('초기 메모 저장소');
    const main = render(`${storyPath}?path=main&step=M03`);
    expect(main).toContain('근거 자세히');
    expect(main).toContain('원본 S3-4');
    const full = render(`${storyPath}?scene=4&screen=6&ret=M11`);
    expect(full).not.toContain('근거 자세히');
    expect(full).toContain('b32-story=scene%3D4%26screen%3D6%26ret%3DM11');
    expect(full).toContain('M11 화면으로 돌아가기');
  });

  test('390px Lab 04의 관찰 목록은 두 검토 판에서 같은 마크업을 쓴다', () => {
    const checklist = (Lab: typeof B32LabV05 | typeof B32LabV06) => {
      const markup = renderToStaticMarkup(<MemoryRouter initialEntries={[`${labPath}/04`]}>
        <Routes><Route path={`${labPath}/:labId`} element={<Lab/>}/></Routes>
      </MemoryRouter>);
      const core = markup.split('<section class="b32-lab-core" id="a">')[1];
      return core?.match(/<ul class="contains-task-list">[\s\S]*?<\/ul>/)?.[0];
    };
    vi.stubGlobal('window', {
      innerWidth: 390,
      matchMedia: (media: string) => ({ matches: media === '(max-width:599px)' }),
    });
    try {
      const previous = checklist(B32LabV05);
      expect(previous).toContain('type="checkbox"');
      expect(checklist(B32LabV06)).toBe(previous);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('v0.6 URL 계약', () => {
  test('모든 스토리와 Lab 주소 왕복', () => {
    for (const id of [...originals, ...questsV06.stages].map(screen => screen.id)) {
      const position = storyPosition(id)!;
      const href = storyHref(position);
      expect(readStoryV06(href.slice(storyPath.length))).toMatchObject({ ...position, canonical: href, notice: '' });
      if (position.path === 'full') expect(href).toMatch(/\?scene=\d&screen=\d+[a-z]?$/);
    }
    for (const { lab } of questsV06.practice.steps) {
      const context = { from: 'SQ03-5', ret: 'M10' };
      expect(readLabV06(labHrefV06(lab, context).split('?')[1])).toEqual(context);
      const token = labTermValue(lab, context);
      expect(termReturnV06(`?b32-lab=${encodeURIComponent(token)}`)).toEqual({ href: labHrefV06(lab, context), kind: 'lab' });
    }
  });

  test.each([
    ['?path=main&step=M99', '?path=main&step=M01'],
    ['?path=side&step=SQ02-9', '?path=side&step=SQ02-1'],
    ['?path=side&step=SQ09-1', ''],
    ['?path=main', ''],
    ['?path=xyz&hub=side', '?hub=side'],
    ['?step=M10', ''],
    ['?path=main&step=M08&scene=4&screen=6', '?path=main&step=M08'],
    ['?path=main&step=M99&scene=4&screen=6', '?scene=4&screen=6'],
    ['?path=main&step=M99&scene=4&screen=999', ''],
    ['?path=main&step=M03&extra=1', '?path=main&step=M03'],
    ['?path=main&step=M01&step=M08&scene=4&screen=6', '?scene=4&screen=6'],
    ['?path=main&step=M01&step=M08', ''],
    ['?scene=4&scene=3&screen=6', ''],
    ['?'.padEnd(1025, 'x') + '&path=main&step=M03', ''],
    ['?hub=xyz&axis=git', '?axis=git'],
    ['?hub=side&axis=git,unknown', '?hub=side&axis=git'],
    ['?hub=side&axis=git&axis=python', '?hub=side'],
    ['?path=main&step=M03&ret=M03&from-lab=07', '?path=main&step=M03&from-lab=07'],
    ['?path=main&step=M03&ret=S4-5a&from-lab=77', '?path=main&step=M03&ret=S4-5a'],
    ['?path=main&step=M03&ret=M02&ret=M04', '?path=main&step=M03'],
    ['?scene=4&screen=5c', '?scene=4&screen=1'],
  ])('복구 %s', (search, canonical) => {
    expect(readStoryV06(search)).toMatchObject({ canonical: storyPath + canonical, notice: recoveryNotice });
  });

  test('허브 기본값과 v0.5 단축 주소를 정규화한다', () => {
    expect(readStoryV06('?hub=main&axis=')).toMatchObject({ kind: 'hub', canonical: storyPath, notice: '' });
    expect(readStoryV06('?axis=ai,git&hub=lab')).toMatchObject({ canonical: `${storyPath}?hub=lab&axis=git,ai`, notice: '' });
    expect(readStoryV06('?axis=git,,')).toMatchObject({ canonical: `${storyPath}?axis=git`, notice: recoveryNotice });
    expect(readStoryV06('?scene=3')).toMatchObject({ id: 'S3-1', canonical: `${storyPath}?scene=3&screen=1`, notice: '' });
  });

  test('Main·Side·전체 이동, Lab 앵커, 중첩 복귀와 과거 용어 주소', () => {
    const main = storyPosition('M10')!, side = storyPosition('SQ03-5')!;
    expect(followStory(side, main)).toBe(`${storyPath}?path=side&step=SQ03-5&ret=M10`);
    expect(followStory(storyPosition('SQ04-1')!, { ...side, ret: 'M10', fromLab: '07' })).toBe(`${storyPath}?path=side&step=SQ04-1&ret=M10`);
    expect(followStory(storyPosition('S4-1')!, { ...side, ret: 'M10' })).toBe(`${storyPath}?scene=4&screen=1&ret=SQ03-5`);
    const context = readLabV06('?from=SQ03-5&ret=M10');
    expect(labHrefV06('07', context, '#results')).toBe(`${labPath}/07?from=SQ03-5&ret=M10#results`);
    expect(labStoryV06('07', context)).toBe(`${storyPath}?path=side&step=SQ03-5&ret=M10&from-lab=07`);
    expect(labStoryV06('07', readLabV06('?from=S4-6'))).toBe(`${storyPath}?scene=4&screen=6&from-lab=07`);
    for (const invalid of ['?from=M11&M11', '?from=M11&from=M12', '?from=M11&ret=M11', '?ret=M04', '?from=S4-5c']) {
      expect(readLabV06(invalid)).toEqual({});
    }
    const term = storyTermHref('http', { ...side, ret: 'M10', fromLab: '07' });
    expect(termReturnV06(term.split('?')[1])?.href).toBe(labStoryV06('07', context));
    expect(termReturnV06('?b32-story=scene%3D4%26screen%3D5a')?.href).toBe(`${storyPath}?scene=4&screen=5a`);
    expect(termReturnV06('?b32-lab=07:S4-6')?.href).toBe(`${labPath}/07?from=S4-6`);
    expect(termReturnV06('?b32-lab=07:')?.href).toBe(`${labPath}/07`);
    expect(termReturnV06('?b32-lab=index:3')?.href).toBe(`${labPath}#결과-3`);
    for (const invalid of ['?b32-story=path%3Dxxx', '?b32-lab=07:xx', '?b32-lab=index:99', '?b32-lab=07:M11:M11',
      '?b32-lab=07::M01', '?b32-lab=07:M01&b32-lab=07:M02', '?b32-lab=07:M01&b32-story=abc']) {
      expect(termReturnV06(invalid)).toBeUndefined();
    }
  });
});

describe('I13 가상 CRUD', () => {
  const material = questsV06.stages.find(step => step.id === 'SQ03-4')!.materials[0];
  if (material.kind !== 'self' || material.material.kind !== 'crud') throw new Error('I13 누락');
  const lesson = material.material.lesson;
  test('원고의 11행에서 상태·본문·헤더·저장소가 일치한다', () => {
    let store = initialStore(lesson);
    for (const [label, state, body, change] of lesson.rows) {
      if (!label.startsWith('같은 ')) store = initialStore(lesson);
      const { method, target, payload } = crudExample(label);
      const response = runCrud(store, method, target, payload);
      expect(state).toContain(`${response.status} ${statusText[response.status]}`);
      const header = /(Location|Allow): ([^`]+)/.exec(state);
      expect(response.headers).toEqual({
        ...(response.status !== 204 && { 'Content-Type': 'application/json' }),
        ...(header && { [header[1]]: header[2] }),
      });
      if (body.startsWith('`')) expect(response.body).toEqual(JSON.parse(body.slice(1, -1)));
      else if (response.status === 204) expect(response.body).toBeNull();
      else if (method === 'GET') expect(response.body).toEqual(target === 'collection' ? store.memos : store.memos.find(memo => memo.id === target));
      else if (method === 'POST') expect(response.body).toEqual({ id: store.nextId, text: payload.text, done: false });
      else expect(response.body).toEqual({ ...store.memos.find(memo => memo.id === target), ...payload });
      if (change === '없음') expect(response.store).toBe(store);
      else if (response.status === 204) expect(response.store.memos).toEqual(store.memos.filter(memo => memo.id !== target));
      else expect(response.store.memos).toContainEqual(response.body);
      store = response.store;
    }
  });

  test('규칙표 15셀, 필드 생략/false, 삭제 후 재선택과 초기화', () => {
    const initial = initialStore(lesson);
    const target = initial.memos[0].id;
    const payload = { text: '메모', done: false };
    const grid = [
      ['collection', [200, 201, 405, 405, 405]],
      [target, [200, 405, 200, 200, 204]],
      [99, [404, 405, 404, 404, 404]],
    ] as const;
    for (const [where, expected] of grid) expect(methods.map(method => runCrud(initial, method, where, payload).status)).toEqual(expected);
    expect(runCrud(initial, 'PATCH', target, {}).status).toBe(400);
    expect(runCrud(initial, 'PATCH', target, { text: '' }).status).toBe(400);
    expect(runCrud(initial, 'PUT', target, { text: '바꿈' }).status).toBe(400);
    expect(runCrud(initial, 'PUT', target, payload).body).toEqual({ id: target, ...payload });
    const activated = runCrud(initial, 'PATCH', target, { done: true }).store;
    expect(runCrud(activated, 'PATCH', target, { text: '바꿈' }).body).toMatchObject({ done: true });
    expect(runCrud(activated, 'PATCH', target, { done: false }).body).toMatchObject({ done: false });
    const deleted = runCrud(activated, 'DELETE', target).store;
    expect(memoTargets(deleted)).toContain(target);
    expect(runCrud(deleted, 'DELETE', target).status).toBe(404);
    expect(initialStore(lesson)).toEqual(initial);
  });
});
