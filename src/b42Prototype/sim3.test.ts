import { describe, expect, it } from 'vitest';
import { advancePlayback, initialPlayback } from '../b41Pilot/simulation';
import { playbackAvailability } from './playback';
import { deadlockConditions, deadlockSteps, deadlockView } from './sim3';

const lastStep = deadlockSteps.length;

describe('SIM-3 순환 대기', () => {
  it('1. starts with no held or waiting edges', () => {
    expect(deadlockView(0)).toEqual({ edges: [], log: undefined, cycle: false, conditions: [] });
  });

  it('2. shows one acquisition at step 1 and both acquisitions at step 2', () => {
    expect(deadlockView(1).edges).toEqual([{ from: 'A', to: 'T1', kind: 'held' }]);
    expect(deadlockView(2).edges).toEqual([
      { from: 'A', to: 'T1', kind: 'held' },
      { from: 'B', to: 'T2', kind: 'held' },
    ]);
    expect(deadlockView(1).log?.clock).toBe('12:16:43.865');
    expect(deadlockView(2).log?.clock).toBe('12:16:43.866');
    expect(deadlockView(2).cycle).toBe(false);
  });

  it('3. adds the first blocked edge without a cycle', () => {
    const view = deadlockView(3);
    expect(view.edges).toHaveLength(3);
    expect(view.edges.filter(edge => edge.kind === 'waiting')).toEqual([{ from: 'T1', to: 'B', kind: 'waiting' }]);
    expect(view.log?.clock).toBe('12:16:45.876');
    expect(view.cycle).toBe(false);
  });

  it('4. closes the cycle on the second blocked edge and shows the four conditions', () => {
    const view = deadlockView(4);
    expect(view.edges).toHaveLength(4);
    expect(view.edges.at(-1)).toEqual({ from: 'T2', to: 'A', kind: 'waiting' });
    expect(view.log?.clock).toBe('12:16:45.877');
    expect(view.cycle).toBe(true);
    expect(view.conditions).toEqual(deadlockConditions);
  });

  it('5. resets a completed cycle to step 0', () => {
    const end = advancePlayback(initialPlayback, { type: 'jump', step: 4 }, lastStep);
    const reset = advancePlayback(end, { type: 'reset' }, lastStep);
    expect(reset.step).toBe(0);
    expect(deadlockView(reset.step).cycle).toBe(false);
  });

  it('6. keeps step and jump controls available in reduced motion', () => {
    expect(playbackAvailability(0, lastStep, true)).toEqual({ canAdvance: true, canPlay: false });
    const next = advancePlayback(initialPlayback, { type: 'step' }, lastStep);
    expect(next.step).toBe(1);
    const end = advancePlayback(next, { type: 'jump', step: 4 }, lastStep);
    expect(end.step).toBe(4);
  });
});
