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
    expect([content.units.size, content.steps.size, content.labs.size, content.legacy.size]).toEqual([16, 12, 9, 73]);
    expect([...content.paths.values()].map(path => path.order.length)).toEqual([13, 6, 9, 8]);
    expect(content.units.get('request-json')).toMatchObject({ goal: '4 · 2', flow: { stage: 'request', tick: '본문' } });
    expect(content.units.get('capture')?.copy).toBeUndefined();
    expect(content.units.get('human-judgment')?.copy?.goalReview?.[0].scenes).toEqual([6, 7, 10, 11]);
    expect(content.aliases.get('params')).toBe('request-json');
    const rest = content.quests.get('rest')!;
    expect(rest.steps.map(step => step.id)).toEqual([
      'rest-http', 'rest-message', 'rest-methods', 'rest-safe-idem', 'rest-resource', 'rest-crud', 'rest-sim', 'rest-mission',
    ]);
    expect(rest.steps.map(step => step.stage)).toEqual(rest.prerequisite!.stages.flatMap(stage => [stage, stage]));
    expect(rest.steps[2].prerequisite?.methods?.entries).toHaveLength(9);
    expect(rest.steps[6].crud?.rows).toHaveLength(11);
    expect(rest.steps[7].prerequisite?.depth).toHaveLength(2);
    expect(rest.steps[7].code).toHaveLength(3);
    expect(content.sideAliases.get('rest-3')).toBe('rest-sim');
  });

  it('keeps moved copy with its original text and leaves carry and next overrides available by lens', () => {
    const content = parseLearningV08(source, sources);
    expect(content.units.get('intro')?.copy?.moved.map(item => item.label)).toEqual(['설명 2', '설명 3', '보충']);
    expect(content.units.get('intro')?.copy?.moved[1].text).toBe(
      '`commit`과 `pr`은 Git 명령이 아니라 이 프로그램의 명령 이름이며, 실제 커밋 · push(원격 저장소에 올리기) · PR 등록은 사람이 한다.',
    );
    const request = content.units.get('request-json')!;
    expect(request.copy?.carry).toBe('앞 장면의 규칙(system)과 Git 문맥(user)은 외부 AI 서비스가 받는 하나의 요청 본문으로 묶인다.');
    expect(request.questions.get('git')?.carry).toContain('전체 관점 장면 5 · 참고');
    expect(request.questions.get('git')?.next).toBe('이 본문으로 받은 초안이 실제 변경을 맞게 설명하는지는, 처음의 diff와 나란히 놓고 사람이 판단한다. 보내기 · 응답 · 검증은 전체 관점 장면 7~12(참고)에서 다룬다.');
    const tokens = content.units.get('max-tokens')!;
    expect(tokens.questions.get('ai')?.note).toBeUndefined();
    expect(tokens.copy?.moved[1]).toEqual({
      label: '관점 메모', lens: 'ai', text: '다 썼다고 판단하면 상한보다 일찍, 상한에 닿으면 문장 중간에서도 멈춘다.',
    });
    for (const id of ['api-request', 'human-judgment']) expect(content.units.get(id)?.copy?.supplement).toBeUndefined();
  });

  it.each([
    ['B1 설명은 두 문장 이하', '**설명** B3-2 프로그램은', '**설명** 첫 문장이다. 둘째 문장이다. B3-2 프로그램은'],
    ['B1 이어받기 · 설명은 세 문장 이하', '**설명** 요청 본문은', '**설명** 첫 문장이다. 둘째 문장이다. 요청 본문은'],
    ['B1 이어받기 · 설명은 세 문장 이하', '앞 장면의 Git 문맥(user)과 미리', '첫 문장이다. 둘째 문장이다. 앞 장면의 Git 문맥(user)과 미리'],
    ['B2', '공식 학습 목표 다섯 개는 처리 흐름의 서로 다른 구간에 있다.', '공식 학습 목표는 다섯 개입니다.'],
    ['B3', '| 앞 장면의 Git 문맥(user)과 미리 정해 둔 원하는 글의 규칙(system, 전체 관점 장면 5 · 참고)은 외부 AI 서비스가 받는 하나의 요청 본문으로 묶인다. |', '| — |'],
    ['B3 git 다음 단계 누락', '| 이 본문으로 받은 초안이 실제 변경을 맞게 설명하는지는, 처음의 diff와 나란히 놓고 사람이 판단한다. 보내기 · 응답 · 검증은 전체 관점 장면 7~12(참고)에서 다룬다. |', '| — |'],
    ['B4', '**흐름** request · 본문', '**흐름** request · 결과'],
    ['B5', '**흐름** verify', '**흐름** context'],
    ['B6', '| params | request-json |', '| params | missing-unit |'],
    ['B6', '| M07 | request-json | 이동 |', '| M07 | params | 이동 |'],
  ])('%s rejects an invalid manuscript', (check, before, after) => {
    expect(() => parseLearningV08(mutate(before, after), sources)).toThrow(check);
  });

  it.each([
    ['예상 밖 필드', '**화면에서 옮긴 문장**', '**화면에서 이동한 문장**'],
    ['목록 필요', '**화면에서 옮긴 문장**\n\n- 설명 2:', '**화면에서 옮긴 문장**\n\n1. 설명 2:'],
    ['라벨과 원문 필요', '- 설명 2: 통과한 초안은 How to Test 부분을 ‘실행 권장’ 한 줄로 바꾼 뒤 출력한다.', '- 설명 2:'],
    ['라벨과 원문 필요', '- 설명 2: 통과한 초안은', '- 통과한 초안은'],
    ['관점 ID 오류', '- 관점 메모 · ai:', '- 관점 메모 · ruby:'],
    ['관점 질문 누락', '- 관점 메모 · ai:', '- 관점 메모 · git:'],
  ])('rejects moved copy with %s', (issue, before, after) => {
    expect(() => parseLearningV08(mutate(before, after), sources)).toThrow(issue);
  });

  it.each([
    ['장면 8개', '#### rest-mission ·', '##### rest-mission ·'],
    ['단계 이름 또는 순서', '**단계** HTTP 기초', '**단계** 없는 단계'],
    ['단계 이름 또는 순서', '**단계** HTTP 기초', '**단계** REST'],
    ['리드 2~3개', '2. 헤더는 “이름: 값” 줄들이고, 빈 줄 하나가 헤더의 끝과 본문의 시작을 가른다.\n', ''],
    ['존댓말 어미', '빈 줄을 꼭 짚는다.', '빈 줄을 꼭 짚습니다.'],
    ['별칭 ID 또는 대상', '| rest-1 | rest-mission |', '| rest-1 | intro |'],
    ['별칭 ID 또는 대상', '| rest-1 | rest-mission |', '| rest-http | rest-mission |'],
    ['복귀 문장 대상', '| api-request | 이제 Main Story', '| rest-http | 이제 Main Story'],
    ['두 Side 형식 혼용', '**단계** HTTP 기초', '**단계** HTTP 기초\n\n**탐구 단계** HTTP 기초'],
    ['CRUD 기준표와 전이 결과 불일치', '| `GET /memos` | 200 OK | 메모 2개의 배열 |', '| `GET /memos` | 404 Not Found | 메모 2개의 배열 |'],
  ])('rejects a prerequisite manuscript with %s', (issue, before, after) => {
    expect(() => parseLearningV08(mutate(before, after), sources)).toThrow(issue);
  });

  it('accepts quoted and inline code examples and the approved execution rules', () => {
    expect(() => parseLearningV08(mutate('빈 줄을 꼭 짚는다.', '“확인하세요.”와 `확인합니다.`를 보여 준다.'), sources)).not.toThrow();
  });

  it('checks only narration outside double quotes and code for honorific endings', () => {
    expect(() => parseLearningV08(mutate('공식 학습 목표 다섯 개는 처리 흐름의 서로 다른 구간에 있다.',
      '“안녕하세요? 확인합니다.”와 `확인합니다.`를 예로 든다.'), sources)).not.toThrow();
  });
});
