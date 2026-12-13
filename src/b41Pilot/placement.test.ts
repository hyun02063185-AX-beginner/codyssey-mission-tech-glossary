import { describe, expect, it } from 'vitest';
import { sceneIds } from './copy';
import { placement, sceneSentences, splitSentences } from './placement';
import { screenCopy, type CopyPart, type RichCopy } from './screenCopy';

function normalize(copy: RichCopy): CopyPart[] {
  const result: CopyPart[] = [];
  for (const part of typeof copy === 'string' ? [copy] : copy) {
    const last = result.at(-1);
    if (typeof last === 'string' && typeof part === 'string') result[result.length - 1] = last + part;
    else result.push(part);
  }
  return result;
}

describe('B4-1 approved placement', () => {
  it.each(sceneIds)('preserves the words, marks, and order of scene %i exactly once', id => {
    const original = screenCopy[id];
    const sentences = sceneSentences(id);
    const { lead, caution, recap, moved } = placement[id];
    const assigned = [...lead, ...(caution ? [caution] : []), ...(recap ? [recap] : []), ...moved];

    expect(lead.length).toBeGreaterThanOrEqual(1);
    expect(lead.length).toBeLessThanOrEqual(2);
    expect(caution === null || typeof caution === 'string').toBe(true);
    expect(assigned.slice().sort()).toEqual(Object.keys(sentences).sort());

    for (const prefix of ['d', 's'] as const) {
      const copy = prefix === 'd' ? original.description : 'supplement' in original ? original.supplement : [];
      const inOrder = assigned.filter(key => key.startsWith(prefix))
        .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
      const restored = inOrder.flatMap((key, index) => index ? [' ', ...sentences[key]] : sentences[key]);
      expect(normalize(restored)).toEqual(normalize(copy));
    }
    expect(moved).toEqual(Object.keys(sentences).filter(key => moved.includes(key as typeof moved[number])));
  });

  it('keeps periods inside IP addresses and version numbers and preserves code and bold parts', () => {
    expect(splitSentences([
      'Ubuntu 22.04입니다. ', { tag: 'code', text: '0.0.0.0' }, '에서 대기합니까? ',
      { tag: 'b', text: '직접 확인' }, '합니다.',
    ])).toEqual([
      ['Ubuntu 22.04입니다.'],
      [{ tag: 'code', text: '0.0.0.0' }, '에서 대기합니까?'],
      [{ tag: 'b', text: '직접 확인' }, '합니다.'],
    ]);
  });
});
