import { describe, expect, it } from 'vitest';
import { mainScreens, resolveScreen, screenHref, screenNavigation, screenOrder, sideScreens } from './navigation';
import { b42StoryPath } from './paths';

describe('B4-2 story navigation', () => {
  it('lists the 12 main and 3 side quest screens', () => {
    expect(mainScreens).toHaveLength(12);
    expect(sideScreens).toEqual(['SQ-1', 'SQ-2', 'SQ-3']);
    expect(new Set(screenOrder).size).toBe(15);
    for (const [index, id] of mainScreens.entries()) {
      expect(screenNavigation(id).previous).toBe(mainScreens[index - 1]);
      expect(screenNavigation(id).next).toBe(mainScreens[index + 1] ?? null);
      expect(screenNavigation(id).position).toBe(index + 1);
    }
  });

  it('links side quests separately and returns to the main closing screen', () => {
    expect(screenNavigation('12')).toMatchObject({ next: null, nextLabel: '강의 소개로', side: false });
    expect(screenNavigation('SQ-1')).toMatchObject({ previous: '12', next: 'SQ-2', position: 1, total: 3, side: true });
    expect(screenNavigation('SQ-2')).toMatchObject({ previous: 'SQ-1', next: 'SQ-3', position: 2, side: true });
    expect(screenNavigation('SQ-3')).toMatchObject({ previous: 'SQ-2', next: '12', position: 3, side: true });
  });

  it('resolves known deep links and sends unknown requests to the introduction', () => {
    for (const id of screenOrder) expect(resolveScreen(id)).toBe(id);
    const aliases = {
      '1-1': '1', '1-2': '1', '2-1': '4', '2-2': '9',
      '3-1': '3', '3-2': '2', '3-3': '4', '4-1': '5',
      '4-2': '5', '4-3': '6', '4-4': '6', '5-1': '7',
      '5-2': '8', '5-3': '8', '6-1': '9', '6-2': '10',
      '6-3': '11', '6-4': '11', '7-1': '12', '7-2': '12', '7-3': '12',
    };
    expect(Object.keys(aliases)).toHaveLength(21);
    for (const [alias, target] of Object.entries(aliases)) expect(resolveScreen(alias)).toBe(target);
    expect(resolveScreen('constructor')).toBeNull();
    expect(resolveScreen('8-1')).toBeNull();
    expect(resolveScreen('')).toBeNull();
    expect(resolveScreen(null)).toBeNull();
    expect(screenHref(null)).toBe(b42StoryPath);
    expect(screenHref('SQ-1')).toBe(b42StoryPath + '?screen=SQ-1');
  });
});
