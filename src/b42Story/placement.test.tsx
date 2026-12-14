import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { screenOrder } from './navigation';
import { placement, screenSentences } from './placement';
import { screens, Tag } from './screenCopy';
import { flattenCopy, joinSentences, splitCopy, type CopyPart } from './sentences';

function normalize(parts: readonly CopyPart[]): CopyPart[] {
  const result: CopyPart[] = [];
  for (const part of parts) {
    const last = result.at(-1);
    if (typeof last === 'string' && typeof part === 'string') result[result.length - 1] = last + part;
    else result.push(part);
  }
  return result;
}

describe('B4-2 approved placement (design-plan §2-3)', () => {
  it.each(screenOrder)('%s keeps every manuscript sentence once, unchanged and in order', id => {
    const copy = screens[id];
    const { intro, supplement, byId } = screenSentences(id);
    const { lead, caution, recap, moved } = placement[id];
    const assigned = [...lead, ...(caution ? [caution] : []), ...recap, ...moved];

    expect(new Set(assigned).size).toBe(assigned.length);
    expect(assigned.slice().sort()).toEqual(Object.keys(byId).sort());
    expect(normalize(joinSentences(intro.map(item => item.sentence)))).toEqual(normalize(flattenCopy(copy.intro)));
    copy.supplement.forEach((item, index) =>
      expect(normalize(joinSentences(supplement[index].map(entry => entry.sentence)))).toEqual(normalize(flattenCopy(item))));
    const order = [...intro, ...supplement.flat()].map(item => item.id);
    expect(moved).toEqual(order.filter(key => moved.includes(key)));
  });

  it('lead is the message on every screen; only 6-2 adds the deadlock definition (i1)', () => {
    for (const id of screenOrder) expect(placement[id].lead).toEqual(id === '6-2' ? ['i1'] : []);
  });

  it('caution sentences match the approved table', () => {
    const text = (id: (typeof screenOrder)[number]) => {
      const key = placement[id].caution;
      return key ? renderToStaticMarkup(<>{screenSentences(id).byId[key]}</>) : null;
    };
    expect(text('3-1')).toContain('포트의 외부 노출 여부는 재실습 가이드 §0의 안전 절차로');
    expect(text('3-3')).toBe('초기 부모 RSS 선은 표본 없이 고정값으로 그렸습니다.');
    expect(text('4-4')).toContain('한도를 높인 것은 끝나는 시점을 늦춘 임시 조치입니다');
    expect(text('5-2')).toContain('Watchdog</code> 명칭이 없으므로');
    expect(text('SQ-2')).toContain('Priority의 그림은 C &gt; B &gt; A라는 가정의 예입니다.');
    for (const id of ['1-2', '2-1', '6-1', '7-3', 'SQ-3'] as const) expect(text(id)).toBeNull();
  });

  it('every screen\'s caution is the approved sentence (all 19)', () => {
    const approved: Partial<Record<(typeof screenOrder)[number], [string, string]>> = {
    '1-1': ['s1', '제공 프로그램은 소스 코드가 없으며 디컴파일·리버스 엔지니어링이 금지되어'],
    '2-2': ['s2', '스레드들의 CPU 시간을 합쳐 흐른 시간으로 나눈 값이 프로세스 CPU '],
    '3-1': ['s2b', '포트의 외부 노출 여부는 재실습 가이드 §0의 안전 절차로 따로 확인합니'],
    '3-2': ['s3b', '장애를 분석할 때는 실제 앱의 기록을 사용합니다.'],
    '3-3': ['s4b', '초기 부모 RSS 선은 표본 없이 고정값으로 그렸습니다.'],
    '4-1': ['s1b', '시나리오의 모양을 비교했으며 앱 내부의 해제 방식은 확인하지 않았습니다.'],
    '4-2': ['s1b', '앱이 Current Heap을 무엇으로 어떻게 재는지는 확인할 수 없습니'],
    '4-3': ['s4b', 'worker의 종료 신호와 MemoryGuard 내부 동작은 확인하지 못'],
    '4-4': ['s4a', '한도를 높인 것은 끝나는 시점을 늦춘 임시 조치입니다 .'],
    '5-1': ['s3a', '이 그림은 일반적인 운영체제 동작의 개념 모델입니다.'],
    '5-2': ['s2b', '로그에 Watchdog 명칭이 없으므로 이를 과제의 Watchdog 종료'],
    '5-3': ['s3a', '값을 낮춘 것은 임시 조치입니다 .'],
    '6-2': ['s4', '앱 내부의 실제 락 구현은 확인하지 못했고, 같은 순서로 잡는 해결책은 '],
    '6-3': ['s3a', '락을 기다리는 동안 CPU·메모리 값으로는 장애가 드러나지 않았습니다.'],
    '6-4': ['s3', '설정이 내부에서 무엇을 바꾸는지 확인하지 않았으며, 근본 해결은 제공 앱'],
    '7-1': ['s3', '근본 해결은 방향을 설명하며 제공 앱에서 시험하지 않았습니다.'],
    '7-2': ['s2b', '실제 Issue 등록·제출·동료평가는 진행하지 않았습니다.'],
    'SQ-1': ['s2b', '이 앱 로그로 Linux 커널의 스케줄링 방식은 판단할 수 없습니다.'],
    'SQ-2': ['s2a', 'Priority의 그림은 C > B > A라는 가정의 예입니다.'],
    };
    const plain = (html: string) => html.replace(/<span class="b42-tag">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '')
      .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
    expect(Object.keys(approved)).toHaveLength(19);
    for (const id of screenOrder) {
      const expected = approved[id];
      expect(placement[id].caution, id).toBe(expected ? expected[0] : null);
      if (expected) expect(plain(renderToStaticMarkup(<>{screenSentences(id).byId[expected[0]]}</>)), id).toContain(expected[1]);
    }
  });

  it('keeps evidence tags with the sentence they follow and never splits decimals or code', () => {
    expect(splitCopy(<>{'버전 22.04입니다. '}<Tag>공식</Tag>{' 다음 '}<code>0.0.0.0</code>{'입니다.'}</>).length).toBe(2);
    const [first] = splitCopy(<>{'끝났습니다. '}<Tag>실측</Tag></>);
    expect(renderToStaticMarkup(<>{first}</>)).toBe('끝났습니다. <span class="b42-tag">실측</span>');
  });
});
