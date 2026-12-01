import { describe, expect, it } from 'vitest';
import {
  advancePlayback, bootLastStep, bootStatus, connectionResult, cronLineCount, cronResult, folderAccess, healthChecks,
  initialPlayback, monitorExit, rotationBoundary, rotationResult, warningConditions, warningResult,
  type AgentState, type CronCase, type Port, type WarningCondition,
} from './simulation';

describe('B4-1 pilot simulation', () => {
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
    const outcomes = ['normal', 'agent-down', 'early-stop', 'cron-miss'] as const;
    expect(outcomes.map(outcome => cronResult(outcome).exit)).toEqual([0, 1, 2, null]);
    expect([0, 1, 2, 3, 4].map(minute => cronLineCount(outcomes, minute))).toEqual([0, 1, 2, 2, 2]);
    expect(cronResult('early-stop').called).toBe(true);
    expect(cronResult('cron-miss').called).toBe(false);
  });

  it('shows only the final archive slots from the inclusive 9 MiB boundary', () => {
    expect(rotationBoundary).toBe(9_437_184);
    expect(rotationResult(rotationBoundary - 1)).toEqual({ rotated: false, archives: [] });
    const rotated = { rotated: true, archives: [1, 2, 3, 4, 5, 6, 7, 8, 9] };
    expect(rotationResult(rotationBoundary)).toEqual(rotated);
    expect(rotationResult(rotationBoundary + 1)).toEqual(rotated);
  });
});

describe('scene 2 — connection gates', () => {
  const cases: [Port, AgentState, boolean, string | null, string, boolean, string][] = [
    [20022, 'running', true, 'sshd', 'connected', true, 'banner-only'],
    [15034, 'running', true, 'Agent', 'connected', false, 'not-ssh'],
    [15034, 'stopped', true, null, 'refused', false, 'not-ssh'],
    [15035, 'running', false, null, 'failed', false, 'connection-failed'],
    [22, 'running', false, null, 'failed', false, 'connection-failed'],
  ];

  it.each(cases)('port %s, Agent %s', (port, agent, allowed, listener, tcp, banner, sshAuthentication) => {
    expect(connectionResult(port, agent)).toEqual({ allowed, listener, tcp, banner, sshAuthentication });
  });
});

describe('scene 6 — warning inputs and agent verdict', () => {
  const cases: [WarningCondition, AgentState, string, string[], number][] = [
    ['none', 'running', 'OK', ['OK', 'OK'], 0],
    ['mem-equal', 'running', 'OK', ['OK', 'OK'], 0],
    ['mem-over', 'running', 'WARNING', ['OK', 'OK'], 0],
    ['cpu-rounded', 'running', 'WARNING', ['OK', 'OK'], 0],
    ['ufw-off', 'running', 'WARNING', ['OK', 'OK'], 0],
    ['none', 'stopped', 'OK', ['FAIL', 'FAIL'], 1],
    ['mem-equal', 'stopped', 'OK', ['FAIL', 'FAIL'], 1],
    ['mem-over', 'stopped', 'WARNING', ['FAIL', 'FAIL'], 1],
    ['cpu-rounded', 'stopped', 'WARNING', ['FAIL', 'FAIL'], 1],
    ['ufw-off', 'stopped', 'WARNING', ['FAIL', 'FAIL'], 1],
  ];

  it.each(cases)('%s, Agent %s', (condition, agent, item, checks, exit) => {
    expect(warningResult(condition, agent)).toEqual({ item, checks, exit });
  });

  it('compares the raw input when CPU rounds down to the displayed threshold', () => {
    const cpu = warningConditions['cpu-rounded'];
    expect(cpu.raw.toFixed(1)).toBe(cpu.displayed);
    expect(Number(cpu.displayed)).toBe(20);
    expect(warningResult('cpu-rounded', 'running').item).toBe('WARNING');
    expect(warningConditions['mem-equal'].raw).toBe(10);
    expect(warningResult('mem-equal', 'running').item).toBe('OK');
  });
});

describe('scene 8 — a complete record is independent of exit status', () => {
  const cases: [CronCase, AgentState, boolean, boolean, number, string | null, number | null][] = [
    ['normal', 'running', true, true, 1, 'number', 0],
    ['agent-down', 'stopped', true, true, 1, 'N/A', 1],
    ['early-stop', 'running', true, false, 0, null, 2],
    ['log-fail', 'running', true, true, 0, null, 2],
    ['log-fail', 'stopped', true, true, 0, null, 1],
    ['cron-miss', 'running', false, false, 0, null, null],
  ];

  it.each(cases)('%s, Agent %s', (scenario, agent, called, reachedResources, appended, pid, exit) => {
    expect(cronResult(scenario, agent)).toEqual({ called, reachedResources, appended, pid, exit });
  });
});
