import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m08/story-s1-content-v0.1.md?raw';
import { screenOrder } from './navigation';
import { screenGroups, screens } from './screenCopy';

describe('B4-2 approved screen copy', () => {
  it('matches the approved manuscript and table of contents order', () => {
    const manuscriptIds = [...manuscript.matchAll(/^#### (\d-\d|SQ-\d) · /gm)].map(match => match[1]);
    expect(manuscriptIds).toHaveLength(24);
    expect(screenOrder).toEqual(manuscriptIds);
    expect(Object.keys(screens)).toEqual(manuscriptIds);
    expect(screenGroups.flatMap(group => group.ids)).toEqual(manuscriptIds);
  });

  it.each(screenOrder)('%s has a question, message, source and next step', id => {
    const screen = screens[id];
    expect(screen.question.trim()).not.toBe('');
    expect(screen.message.trim()).not.toBe('');
    expect(screen.source).toBeTruthy();
    expect(screen.next).toBeTruthy();
    expect(screen.supplement.length).toBeGreaterThanOrEqual(2);
    expect(screen.supplement.length).toBeLessThanOrEqual(4);
  });
});
