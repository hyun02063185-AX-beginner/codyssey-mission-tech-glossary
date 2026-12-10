import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m06/learning-v0.8.md?raw';
import guide from '../../content/mission-stories/main-m06/lab-guide-v0.3-r1.md?raw';
import { lessonV05 } from './lessonV05';
import { questsV06 } from './questsV06';
import { parseLearningV08, readLabIdsV08, type LearningSources } from './parseLearningV08';

const source = manuscript.replace(/\r\n/g, '\n');
const terms = import.meta.glob('../../content/terms/*.md');
const svgs = import.meta.glob<string>('../../content/mission-stories/main-m06/assets/f3-diff-v03-*.svg', {
  eager: true, query: '?raw', import: 'default',
});
const sources: LearningSources = {
  screens: lessonV05.screens, labIds: readLabIdsV08(guide),
  legacyIds: [...lessonV05.screens, ...questsV06.stages].map(screen => screen.id),
  termExists: id => Object.hasOwn(terms, '../../content/terms/' + id + '.md'),
  readSvg: name => svgs['../../content/mission-stories/main-m06/assets/' + name],
};
const mutate = (before: string, after: string) => {
  expect(source).toContain(before);
  return source.replace(before, after);
};

describe('B3-2 v0.8 build manuscript', () => {
  it('validates the approved manuscript, including legacy paths and approved visual sources', () => {
    const content = parseLearningV08(source, sources);
    expect([content.units.size, content.steps.size, content.labs.size, content.legacy.size]).toEqual([16, 9, 9, 73]);
    expect([...content.paths.values()].map(path => path.order.length)).toEqual([13, 6, 9, 8]);
    expect(content.units.get('request-json')).toMatchObject({ goal: '4 · 2', flow: { stage: 'request', tick: '본문' } });
    expect(content.units.get('capture')?.copy).toBeUndefined();
    expect(content.units.get('human-judgment')?.copy?.goalReview?.[0].scenes).toEqual([6, 7, 10, 11]);
    expect(content.aliases.get('params')).toBe('request-json');
  });

  it.each([
    ['B1', '**설명** 요청 본문은', '**설명** 첫 문장이다. 둘째 문장이다. 요청 본문은'],
    ['B1', '앞 장면의 Git 문맥(user)과 미리', '첫 문장이다. 둘째 문장이다. 앞 장면의 Git 문맥(user)과 미리'],
    ['B2', '공식 학습 목표 다섯 개는 처리 흐름의 서로 다른 구간에 있다.', '공식 학습 목표는 다섯 개입니다.'],
    ['B3', '| 앞 장면의 Git 문맥(user)과 미리 정해 둔 원하는 글의 규칙(system, 전체 관점 장면 5 · 참고)은 외부 AI 서비스가 받는 하나의 요청 본문으로 묶인다. |', '| — |'],
    ['B4', '**흐름** request · 본문', '**흐름** request · 결과'],
    ['B5', '**흐름** verify', '**흐름** context'],
    ['B6', '| params | request-json |', '| params | missing-unit |'],
    ['B6', '| M07 | request-json | 이동 |', '| M07 | params | 이동 |'],
  ])('%s rejects an invalid manuscript', (check, before, after) => {
    expect(() => parseLearningV08(mutate(before, after), sources)).toThrow(check);
  });

  it('checks only narration outside double quotes and code for honorific endings', () => {
    expect(() => parseLearningV08(mutate('공식 학습 목표 다섯 개는 처리 흐름의 서로 다른 구간에 있다.',
      '“안녕하세요? 확인합니다.”와 `확인합니다.`를 예로 든다.'), sources)).not.toThrow();
  });
});
