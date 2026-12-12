import { describe, expect, it } from 'vitest';
import { planStoryDock } from './useStoryDock';

const geometry = { minimum: 1280, explanation: 440, index: 288, rail: 56 };

describe('planStoryDock frame boundaries', () => {
  it.each([
    [1567, 'drawer', 'drawer', 'drawer', 'drawer'],
    [1568, 'drawer', 'dock',   'drawer', 'dock'],
    [1569, 'drawer', 'dock',   'drawer', 'dock'],
    [1719, 'drawer', 'dock',   'drawer', 'dock'],
    [1720, 'dock',   'dock',   'dock',   'drawer'],
    [1721, 'dock',   'dock',   'dock',   'drawer'],
    [1775, 'dock',   'dock',   'dock',   'drawer'],
    [1776, 'dock',   'dock',   'dock',   'rail'],
    [1777, 'dock',   'dock',   'dock',   'rail'],
    [2007, 'dock',   'dock',   'dock',   'rail'],
    [2008, 'dock',   'dock',   'dock',   'dock'],
    [2009, 'dock',   'dock',   'dock',   'dock'],
  ] as const)('plans panels at a %i px frame', (width, explanation, index, bothExplanation, bothIndex) => {
    const frame = { ...geometry, width };
    expect(planStoryDock(frame, true, false)).toEqual({ p: explanation, index: null });
    expect(planStoryDock(frame, false, true)).toEqual({ p: null, index });
    expect(planStoryDock(frame, true, true)).toEqual({ p: bothExplanation, index: bothIndex });
  });
});
