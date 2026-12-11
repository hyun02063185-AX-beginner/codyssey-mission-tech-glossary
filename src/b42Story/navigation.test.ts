import { describe, expect, it } from 'vitest';
import { mainScreens, resolveScreen, screenHref, screenNavigation, screenOrder, sideScreens } from './navigation';
import { b42StoryPath } from './paths';

describe('B4-2 story navigation', () => {
  it('preserves the 21 main and 3 side quest screens', () => {
    expect(mainScreens).toHaveLength(21);
    expect(sideScreens).toEqual(['SQ-1', 'SQ-2', 'SQ-3']);
    expect(new Set(screenOrder).size).toBe(24);
    for (const [index, id] of mainScreens.entries()) {
      expect(screenNavigation(id).previous).toBe(mainScreens[index - 1]);
      expect(screenNavigation(id).next).toBe(mainScreens[index + 1] ?? null);
      expect(screenNavigation(id).position).toBe(index + 1);
    }
  });

  it('links side quests separately and returns to the main closing screen', () => {
    expect(screenNavigation('7-3')).toMatchObject({ next: null, nextLabel: '강의 소개로', side: false });
    expect(screenNavigation('SQ-1')).toMatchObject({ previous: '7-3', next: 'SQ-2', position: 1, total: 3, side: true });
    expect(screenNavigation('SQ-2')).toMatchObject({ previous: 'SQ-1', next: 'SQ-3', position: 2, side: true });
    expect(screenNavigation('SQ-3')).toMatchObject({ previous: 'SQ-2', next: '7-3', position: 3, side: true });
  });

  it('resolves known deep links and sends unknown requests to the introduction', () => {
    for (const id of screenOrder) expect(resolveScreen(id)).toBe(id);
    expect(resolveScreen('8-1')).toBeNull();
    expect(resolveScreen('')).toBeNull();
    expect(resolveScreen(null)).toBeNull();
    expect(screenHref(null)).toBe(b42StoryPath);
    expect(screenHref('SQ-1')).toBe(b42StoryPath + '?screen=SQ-1');
  });
});
