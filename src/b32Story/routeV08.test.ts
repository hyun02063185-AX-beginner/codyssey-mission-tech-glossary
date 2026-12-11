import { describe, expect, it } from 'vitest';
import { learning } from './learningV08';
import { labBackHref, labTokenFromHashV08, labTokenV08, prerequisiteBoundary, readLabV08, readStoryV08, storyHref, termReturnV08 } from './routeV08';
import { storyPath } from './storyAddress';
import { labPath } from './reviewMode';

const termQuery = (key: string, value: string) => '?' + new URLSearchParams([[key, value]]);
const requestUnit = storyPath + '?unit=request-json';

describe('B3-2 v0.8 address compatibility', () => {
  it('opens the merged unit with the approved notice and preserves the selected context', () => {
    expect(readStoryV08('?unit=params')).toMatchObject({
      kind: 'slide', id: 'request-json', lens: 'all', canonical: requestUnit, notice: learning.aliasNotice,
    });
    expect(readStoryV08('?unit=params&lens=python&ret=context')).toMatchObject({
      kind: 'slide', id: 'request-json', lens: 'python', ret: 'context', canonical: requestUnit + '&lens=python&ret=context',
      notice: learning.aliasNotice,
    });
    expect(readStoryV08('?unit=api-request&lens=python&ret=params')).toMatchObject({
      id: 'api-request', lens: 'python', ret: 'request-json',
    });
    expect(readStoryV08('?unit=params&lens=ai&ret=params')).toMatchObject({ id: 'request-json', lens: 'ai', ret: undefined });
  });

  it.each(['?path=main&step=M07', '?scene=4&screen=5'])('maps %s from the earlier address table', query => {
    expect(readStoryV08(query)).toMatchObject({ kind: 'slide', id: 'request-json', canonical: requestUnit });
  });

  it('retains the Lab 06 origin and Lab token format', () => {
    const lab = readLabV08('06', '?lens=python&from=params&ret=context', '#results');
    expect(lab.context).toEqual({ lens: 'python', from: 'request-json', ret: 'context' });
    expect(lab.canonical).toBe(labPath + '/06?lens=python&from=request-json&ret=context#results');
    expect(labBackHref('06', lab.context)).toBe(requestUnit + '&lens=python&ret=context&from-lab=06');
    expect(labTokenFromHashV08('06', labPath + '/06?lens=python&from=params&ret=context#results'))
      .toBe(labTokenV08('06', lab.context, 'results'));
    expect(labTokenV08('06', lab.context, 'results')).toBe('v07|lab:06|lens=python&from=request-json&ret=context|results');
    expect(readLabV08('06', '?lens=python&from=context&ret=params').context.ret).toBe('request-json');
  });

  it('returns from glossary links containing an old Story unit, Lab origin or return unit', () => {
    expect(termReturnV08('?b32-story=unit%3Dparams%26lens%3Dai')).toEqual({ kind: 'story', href: requestUnit + '&lens=ai' });
    expect(termReturnV08(termQuery('b32-story', 'side=rest-3&lens=ai&ret=params'))?.href)
      .toBe(storyHref({ id: 'rest-sim', lens: 'ai', ret: 'request-json' }));
    expect(termReturnV08(termQuery('b32-lab', 'v07|lab:06|lens=python&from=params&ret=context|results'))?.href)
      .toBe(labPath + '/06?lens=python&from=request-json&ret=context#results');
    expect(termReturnV08(termQuery('b32-lab', 'v07|lab:06|lens=python&from=context&ret=params|'))?.href)
      .toBe(labPath + '/06?lens=python&from=context&ret=request-json');
  });

  it.each([
    ['rest-1', 'rest-mission'], ['rest-2', 'rest-resource'], ['rest-3', 'rest-sim'],
    ['rest-4', 'rest-message'], ['rest-5', 'rest-mission'],
  ])('normalizes an old Side ID %s', (before, id) => {
    const context = { id, lens: 'python' as const, ret: 'api-request', fromLab: '06' };
    expect(readStoryV08(`?side=${before}&lens=python&ret=api-request&from-lab=06`)).toMatchObject({
      ...context, kind: 'slide', canonical: storyHref(context), notice: learning.sideAliasNotice,
    });
  });

  it.each([
    ['SQ03-1', 'rest-mission'], ['SQ03-2', 'api-request'], ['SQ03-3', 'rest-resource'],
    ['SQ03-4', 'rest-sim'], ['SQ03-5', 'rest-mission'],
  ])('resolves %s directly from the previous address table', (old, id) => {
    for (const search of [`?story=${old}`, `?path=side&step=${old}`]) {
      expect(readStoryV08(search)).toMatchObject({ id, canonical: storyHref({ id, lens: 'all' }), notice: learning.legacy.get(old)?.notice });
    }
  });

  it('normalizes Side return destinations in Story, Lab and glossary links', () => {
    expect(readStoryV08('?unit=intro&ret=rest-3')).toMatchObject({ ret: 'rest-sim', notice: learning.sideAliasNotice });
    const context = { lens: 'git' as const, from: 'rest-mission', ret: 'rest-sim' };
    const canonical = labPath + '/07?lens=git&from=rest-mission&ret=rest-sim#results';
    const oldSearch = '?lens=git&from=rest-5&ret=rest-3';
    expect(readLabV08('07', oldSearch, '#results')).toMatchObject({ context, canonical, notice: learning.sideAliasNotice });
    expect(labBackHref('07', context)).toBe(storyPath + '?side=rest-mission&lens=git&ret=rest-sim&from-lab=07');
    expect(termReturnV08(termQuery('b32-lab', 'v07|lab:07|' + oldSearch.slice(1) + '|results')))
      .toMatchObject({ href: canonical, notice: learning.sideAliasNotice });
    expect(termReturnV08(termQuery('b32-story', 'side=rest-3&lens=ai&ret=params'))?.notice).toBe(learning.sideAliasNotice);
  });

  it.each([
    ['all', 'intro'], ['git', 'git-ask'], ['python', 'cli-entry'], ['ai', 'prompt'],
  ] as const)('opens the first Main unit from the prerequisite in the %s lens', (lens, id) => {
    expect(prerequisiteBoundary({ id: 'rest-mission', lens }, 1)).toBe(storyHref({ id, lens }));
    expect(prerequisiteBoundary({ id: 'rest-http', lens }, -1)).toBe(storyPath + (lens === 'all' ? '' : '?lens=' + lens));
  });

  it('uses the return unit at both ends of the prerequisite', () => {
    const lens = 'ai';
    expect(prerequisiteBoundary({ id: 'rest-http', lens, ret: 'http-response' }, -1)).toBe(storyHref({ id: 'http-response', lens }));
    expect(prerequisiteBoundary({ id: 'rest-mission', lens, ret: 'http-response' }, 1)).toBe(storyHref({ id: 'http-response', lens }));
  });

  it.each([
    ['b32-story', 'unit=params&unit=intro'],
    ['b32-story', 'unit=params&lens=invalid'],
    ['b32-story', 'unit=params&ret=unknown'],
    ['b32-lab', 'v07|lab:06|from=params&from=context|'],
    ['b32-lab', 'v07|lab:06|from=params|invalid'],
    ['b32-lab', 'v08|lab:06|from=params|'],
  ])('rejects malformed alias returns (%s %s)', (key, value) => {
    expect(termReturnV08(termQuery(key, value))).toBeUndefined();
  });
});
