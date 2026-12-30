import { describe, expect, it } from 'vitest';
import { legacyAliases, mainScreens, resolveLocation, screenHref, screenNavigation, screenOrder, sideScreens } from './navigation';
import { b42StoryPath } from './paths';

const resolve = (query: string) => resolveLocation(new URLSearchParams(query));

describe('B4-2 story navigation', () => {
  it('lists the 13 main and 3 side quest screens', () => {
    expect(mainScreens).toHaveLength(13);
    expect(sideScreens).toEqual(['SQ-1', 'SQ-2', 'SQ-3']);
    expect(new Set(screenOrder).size).toBe(16);
    for (const [index, id] of mainScreens.entries()) {
      expect(screenNavigation(id).previous).toBe(mainScreens[index - 1]);
      expect(screenNavigation(id).next).toBe(mainScreens[index + 1] ?? null);
      expect(screenNavigation(id).position).toBe(index + 1);
    }
  });

  it('links side quests separately and returns to 13', () => {
    expect(screenNavigation('13')).toMatchObject({ next: null, nextLabel: '강의 소개로', side: false });
    expect(screenNavigation('SQ-1')).toMatchObject({ previous: '13', next: 'SQ-2', position: 1, total: 3, side: true });
    expect(screenNavigation('SQ-2')).toMatchObject({ previous: 'SQ-1', next: 'SQ-3', position: 2, side: true });
    expect(screenNavigation('SQ-3')).toMatchObject({ previous: 'SQ-2', next: '13', position: 3, side: true });
  });

  it.each([
    ['screen=DP-1&from=11', 'screen=9'],
    ['screen=DP-1&step=2', 'screen=9&step=2'],
    ['screen=DP-1&step=3&from=9', 'screen=10&view=process'],
    ['screen=DP-2&step=4&from=10', 'screen=10&step=4&view=dining'],
    ['screen=DP-3&method=order&step=7&from=11', 'screen=12&method=order&step=7&view=prevention&v=2'],
    ['screen=DP-3', 'screen=12&view=prevention&method=none&v=2'],
    ['screen=11&step=5', 'screen=12&v=2&view=actual&step=2'],
    ['screen=11&step=4', 'screen=11&step=4'],
    ['screen=12', 'screen=13'],
    ['screen=12&v=2', 'screen=12&v=2&view=actual'],
    ['screen=12&v=2&view=prevention&method=split&step=5', 'screen=12&v=2&view=prevention&method=split&step=5'],
    ['screen=12&v=2&view=prevention', 'screen=12&v=2&view=prevention&method=none'],
    ['screen=12&v=2&view=prevention&method=order', 'screen=12&v=2&view=prevention&method=order'],
    ['screen=DP-3&method=__proto__', 'screen=12&view=prevention&method=none&v=2'],
    ['screen=10&view=unknown', 'screen=10&view=app'],
    ['screen=6-4', 'screen=12&v=2&view=actual'],
    ['screen=7-3', 'screen=13'],
  ])('canonicalizes %s to %s idempotently', (query, expected) => {
    const first = resolve(query);
    const sorted = (params: URLSearchParams) => [...params.entries()].sort();
    expect(sorted(first.params)).toEqual(sorted(new URLSearchParams(expected)));
    expect(first.id).toBe(new URLSearchParams(expected).get('screen'));
    if (first.id === '12') expect(first.params.toString()).toMatch(/^screen=12&v=2&/);
    expect(resolveLocation(first.params)).toEqual(first);
  });

  it('resolves all known legacy aliases and sends unknown requests to the introduction', () => {
    for (const id of screenOrder) expect(resolve(screenHref(id).split('?')[1]).id).toBe(id);
    expect(Object.keys(legacyAliases)).toHaveLength(21);
    for (const [alias, target] of Object.entries(legacyAliases)) expect(resolve('screen=' + alias).id).toBe(target);
    for (const unknown of ['constructor', '8-1', '', '__proto__']) expect(resolve('screen=' + unknown).id).toBeNull();
    expect(resolve('').id).toBeNull();
    expect(screenHref(null)).toBe(b42StoryPath);
    expect(screenHref('SQ-1')).toBe(b42StoryPath + '?screen=SQ-1');
    expect(screenHref('12')).toBe(b42StoryPath + '?screen=12&v=2&view=actual');
  });
});
