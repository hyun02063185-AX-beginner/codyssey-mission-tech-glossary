import { describe, expect, it } from 'vitest';
import {
  advancePlayback, bootLastStep, bootStatus, cronCases, cronLineCount, folderAccess, healthChecks, initialPlayback,
  monitorExit, rotationBoundary, rotationResult,
} from './simulation';

describe('B4-1 S2-P1 simulation', () => {
  it('plays, pauses, resumes, stops at the final step and resets', () => {
    const playing = advancePlayback(initialPlayback, { type: 'play' }, 2);
    const first = advancePlayback(playing, { type: 'tick' }, 2);
    expect(first).toEqual({ step: 1, phase: 'playing' });

    const paused = advancePlayback(first, { type: 'pause' }, 2);
    expect(advancePlayback(paused, { type: 'tick' }, 2)).toBe(paused);
    const resumed = advancePlayback(paused, { type: 'play' }, 2);
    const finished = advancePlayback(resumed, { type: 'tick' }, 2);
    expect(finished).toEqual({ step: 2, phase: 'finished' });
    expect(advancePlayback(finished, { type: 'play' }, 2)).toBe(finished);
    expect(advancePlayback(finished, { type: 'reset' }, 2)).toEqual(initialPlayback);
  });

  it('allows manual steps without auto-advance and bounds timeline jumps', () => {
    const first = advancePlayback(initialPlayback, { type: 'step' }, 4);
    expect(first).toEqual({ step: 1, phase: 'paused' });
    expect(advancePlayback(first, { type: 'jump', step: 9 }, 4)).toEqual({ step: 4, phase: 'finished' });
    expect(advancePlayback(first, { type: 'jump', step: -1 }, 4)).toEqual({ step: 0, phase: 'paused' });
  });

  it('allows agent-test to read/write only upload_files', () => {
    expect([0, 1, 2].map(folderAccess)).toEqual([
      ['rw', 'rw', 'rw'],
      ['rw', 'rw', 'rw'],
      ['rw', 'denied', 'denied'],
    ]);
  });

  it('stops the file-path example only at step 2 and skips the remaining checks', () => {
    const stages = [1, 2, 3, 4, 5];
    expect(stages.map(stage => bootStatus('file', 1, stage))).toEqual(['pass', 'waiting', 'waiting', 'waiting', 'waiting']);
    expect(stages.map(stage => bootStatus('file', bootLastStep('file'), stage)))
      .toEqual(['pass', 'fail', 'skipped', 'skipped', 'skipped']);
    expect(stages.map(stage => bootStatus('directory', bootLastStep('directory'), stage)))
      .toEqual(['pass', 'pass', 'pass', 'pass', 'pass']);
  });

  it('prioritizes FAIL and PENDING over ERROR, and ignores WARNING for the exit code', () => {
    expect(monitorExit(healthChecks.running)).toBe(0);
    expect(monitorExit(healthChecks.stopped)).toBe(1);
    expect(monitorExit(['ERROR', 'FAIL'])).toBe(1);
    expect(monitorExit(['PENDING', 'ERROR'])).toBe(1);
    expect(monitorExit(['ERROR', 'WARNING'])).toBe(2);
    expect(monitorExit(['OK', 'WARNING'])).toBe(0);
  });

  it('appends lines only when the monitor call reaches the log write', () => {
    const outcomes = ['normal', 'missing', 'early', 'missed'] as const;
    expect(outcomes.map(outcome => cronCases[outcome].exit)).toEqual([0, 1, 2, null]);
    expect([0, 1, 2, 3, 4].map(minute => cronLineCount(outcomes, minute))).toEqual([0, 1, 2, 2, 2]);
    expect(cronCases.early.called).toBe(true);
    expect(cronCases.missed.called).toBe(false);
  });

  it('shows only the final archive slots from the inclusive 9 MiB boundary', () => {
    expect(rotationBoundary).toBe(9_437_184);
    expect(rotationResult(rotationBoundary - 1)).toEqual({ rotated: false, archives: [] });
    const rotated = { rotated: true, archives: [1, 2, 3, 4, 5, 6, 7, 8, 9] };
    expect(rotationResult(rotationBoundary)).toEqual(rotated);
    expect(rotationResult(rotationBoundary + 1)).toEqual(rotated);
  });
});
