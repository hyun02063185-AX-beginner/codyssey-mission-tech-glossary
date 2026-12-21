import { describe, expect, it } from 'vitest';
import { connectionCaseCopy, cronCopy, cronMinuteCopy, recordExamples } from './copy';
import {
  advancePlayback, bootLastStep, bootStatus, commandView, connectionResult, cronLastStep, cronLineCount, cronResult,
  cronTimeline, folderAccess, healthChecks,
  initialPlayback, monitorExit, monitorVerdict, recapSelection, rotationBoundary, rotationFill, rotationFillLastStep, rotationResult, rotationScene,
  warningConditions, warningResult,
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

  it.each([5, cronLastStep])('opens a completed timeline at step %i and replays from zero', lastStep => {
    const complete = advancePlayback(initialPlayback, { type: 'jump', step: lastStep }, lastStep);
    expect(complete).toEqual({ step: lastStep, phase: 'finished' });
    expect(advancePlayback(complete, { type: 'step' }, lastStep)).toBe(complete);
    const replay = advancePlayback(complete, { type: 'replay' }, lastStep);
    expect(replay).toEqual({ step: 0, phase: 'playing' });
    expect(advancePlayback(replay, { type: 'tick' }, lastStep)).toEqual({ step: 1, phase: 'playing' });
    expect(advancePlayback(complete, { type: 'reset' }, lastStep)).toEqual(initialPlayback);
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

  it('prioritizes FAIL and PENDING over ERROR, and ignores WARNING and UNKNOWN for the exit code', () => {
    expect(monitorExit(healthChecks.running)).toBe(0);
    expect(monitorExit(healthChecks.stopped)).toBe(1);
    expect(monitorExit(['ERROR', 'FAIL'])).toBe(1);
    expect(monitorExit(['PENDING', 'ERROR'])).toBe(1);
    expect(monitorExit(['ERROR', 'WARNING'])).toBe(2);
    expect(monitorExit(['OK', 'WARNING'])).toBe(0);
    expect(monitorExit(['OK', 'WARNING', 'UNKNOWN'])).toBe(0);
    expect(monitorExit(['ERROR', 'UNKNOWN'])).toBe(2);
    expect(monitorExit(['FAIL', 'UNKNOWN'])).toBe(1);
    expect(monitorVerdict(['FAIL', 'PENDING', 'ERROR', 'WARNING', 'UNKNOWN'])).toEqual({
      counts: { fail: 1, pending: 1, error: 1 }, ladder: 'v1', exit: 1,
    });
    expect(monitorVerdict(['ERROR', 'WARNING', 'UNKNOWN'])).toEqual({
      counts: { fail: 0, pending: 0, error: 1 }, ladder: 'v2', exit: 2,
    });
    expect(monitorVerdict(['OK', 'WARNING', 'UNKNOWN'])).toEqual({
      counts: { fail: 0, pending: 0, error: 0 }, ladder: 'v3', exit: 0,
    });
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

describe('scene 12 — measured operation and isolated rotation', () => {
  it('keeps the observed operation independent of the isolation input', () => {
    const measured = { bytes: 173_897, rotated: false, comparison: null };
    expect(rotationScene('operation', 'under')).toEqual(measured);
    expect(rotationScene('operation', 'boundary')).toEqual(measured);
  });

  it.each([
    ['under', 9_437_183, false, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
    ['boundary', 9_437_184, true, [1, 2, 3, 4, 5, 6, 7, 8, 9, null]],
  ] as const)('maps all ten files at the %s threshold', (size, bytes, rotated, after) => {
    const result = rotationScene('isolated', size);
    expect(result.bytes).toBe(bytes);
    expect(result.rotated).toBe(rotated);
    expect(result.comparison?.newActive).toBe(rotated);
    expect(result.comparison?.rows.map(row => row.before)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(result.comparison?.rows.map(row => row.after)).toEqual(after);
  });
});

describe('scene 12 — filling from an empty log', () => {
  it('starts with no archives and an empty active log', () => {
    expect(rotationFill(0)).toEqual({
      step: 0, rotations: 0, filled: false, active: 1, archives: Array(9).fill(null),
      deleted: null, moved: false, files: 1, estimatedMonths: 0,
    });
  });

  it('alternates filling and rotating, moving each batch one slot per rotation', () => {
    expect(rotationFill(1)).toMatchObject({ rotations: 0, filled: true, active: 1, files: 1, estimatedMonths: 3 });
    expect(rotationFill(2)).toMatchObject({ rotations: 1, filled: false, active: 2, moved: true, files: 2, deleted: null });
    expect(rotationFill(2).archives).toEqual([1, null, null, null, null, null, null, null, null]);
    expect(rotationFill(6).archives).toEqual([3, 2, 1, null, null, null, null, null, null]);
  });

  it('reaches ten files after nine rotations and deletes the oldest batch from the tenth', () => {
    const full = rotationFill(18);
    expect(full).toMatchObject({ rotations: 9, files: 10, deleted: null });
    expect(full.archives).toEqual([9, 8, 7, 6, 5, 4, 3, 2, 1]);
    const tenth = rotationFill(rotationFillLastStep);
    expect(rotationFillLastStep).toBe(20);
    expect(tenth).toMatchObject({ rotations: 10, files: 10, deleted: 1, active: 11, estimatedMonths: 30 });
    expect(tenth.archives).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2]);
  });

  it('never keeps more than ten files and clamps out-of-range steps', () => {
    for (let step = 0; step <= rotationFillLastStep; step++) expect(rotationFill(step).files).toBeLessThanOrEqual(10);
    expect(rotationFill(-3).step).toBe(0);
    expect(rotationFill(99).step).toBe(rotationFillLastStep);
  });
});

describe('scene 13 — recap selection', () => {
  it.each([
    ['all', null],
    ['1', [1, 2, 3, 4]],
    ['2', [5, 6]],
    ['3', [7, 8, 9]],
    ['4', [10, 11]],
  ] as const)('highlights the approved STEP cells for %s', (choice, expected) => {
    expect(recapSelection(choice)).toEqual(expected);
  });
});

describe('scene 1 — structure and command delivery', () => {
  it.each([
    ['all', ['A', 'B', 'C', 'D']],
    ['A', ['A']],
    ['B', ['B']],
    ['C', ['C']],
    ['D', ['D']],
  ] as const)('highlights the %s view', (view, zones) => {
    expect(commandView(view)).toEqual(zones);
  });

  it('ends after Mac input, Ubuntu execution and return to Mac, then resets', () => {
    let state = advancePlayback(initialPlayback, { type: 'play' }, 3);
    for (const step of [1, 2, 3]) {
      state = advancePlayback(state, { type: 'tick' }, 3);
      expect(state).toEqual({ step, phase: step === 3 ? 'finished' : 'playing' });
    }
    expect(advancePlayback(state, { type: 'tick' }, 3)).toBe(state);
    expect(advancePlayback(state, { type: 'reset' }, 3)).toEqual(initialPlayback);
  });
});

describe('scene 3 — connection gates', () => {
  const cases: [Port, AgentState, boolean, string | null, string, boolean, string, number, string][] = [
    [20022, 'running', true, 'sshd', 'connected', true, 'banner-only', 4, '실측 S1·S2'],
    [15034, 'running', true, 'Agent', 'connected', false, 'not-ssh', 3, '회귀 기록'],
    [15034, 'stopped', true, null, 'refused', false, 'not-ssh', 2, '회귀 기록'],
    [15035, 'running', false, null, 'failed', false, 'connection-failed', 1, '실측 S2'],
    [22, 'running', false, null, 'failed', false, 'connection-failed', 1, '실측 S2'],
  ];

  it.each(cases)('port %s, Agent %s', (port, agent, allowed, listener, tcp, banner, sshAuthentication, reach, basis) => {
    expect(connectionResult(port, agent)).toEqual({ allowed, listener, tcp, banner, sshAuthentication, reach });
    expect(connectionCaseCopy(port, agent).basis).toBe(basis);
  });
});

describe('scene 7 — startup progress', () => {
  it.each([
    ['directory', 0], ['directory', 1], ['directory', 2],
    ['directory', 3], ['directory', 4], ['file', 0],
  ] as const)('%s at step %i only passes completed gates', (path, step) => {
    expect([1, 2, 3, 4, 5].map(gate => bootStatus(path, step, gate))).toEqual([
      ...Array(step).fill('pass'), ...Array(5 - step).fill('waiting'),
    ]);
    expect(step).toBeLessThan(bootLastStep(path));
  });
});

describe('scene 8 — measured aggregation', () => {
  it.each([
    ['running', 0, 'v3', 0], ['stopped', 2, 'v1', 1],
  ] as const)('%s aggregates all checks and selects %s failures', (agent, fail, ladder, exit) => {
    expect(monitorVerdict([...healthChecks[agent], 'OK'])).toEqual({ counts: { fail, pending: 0, error: 0 }, ladder, exit });
  });
});

describe('scene 9 — warning inputs and agent verdict', () => {
  const cases: [WarningCondition, AgentState, string, number, string, string, string][] = [
    ['none', 'running', 'OK', 0, '실측 S6-A', '4.2', '4.0'],
    ['mem-equal', 'running', 'OK', 0, '해석', '4.2', '10.0'],
    ['mem-over', 'running', 'WARNING', 0, '해석', '4.2', '11.0'],
    ['cpu-rounded', 'running', 'WARNING', 0, '해석', '20.0', '4.0'],
    ['ufw-off', 'running', 'WARNING', 0, '회귀 기록', '4.2', '4.0'],
    ['none', 'stopped', 'OK', 1, '실측 S6-B', '0.0', '3.3'],
    ['mem-equal', 'stopped', 'OK', 1, '해석', '0.0', '10.0'],
    ['mem-over', 'stopped', 'WARNING', 1, '해석', '0.0', '11.0'],
    ['cpu-rounded', 'stopped', 'WARNING', 1, '해석', '20.0', '3.3'],
    ['ufw-off', 'stopped', 'WARNING', 1, '해석', '0.0', '3.3'],
  ];

  it.each(cases)('%s, Agent %s', (condition, agent, item, exit, basis, cpu, memory) => {
    const measured = agent === 'running' ? '실측 S6-A' : '실측 S6-B';
    const health = agent === 'running' ? 'OK' : 'FAIL';
    const firewallOff = condition === 'ufw-off';
    const memTrial = condition === 'mem-equal' || condition === 'mem-over';
    expect(warningResult(condition, agent)).toMatchObject({
      item, exit, basis, checks: [health, health], warningCount: Number(item === 'WARNING'),
      resources: {
        cpu: { display: cpu, item: condition === 'cpu-rounded' ? 'WARNING' : 'OK', basis: condition === 'cpu-rounded' ? '시험 입력 S7-D' : measured },
        memory: { display: memory, item: condition === 'mem-over' ? 'WARNING' : 'OK', basis: memTrial ? '시험 입력 S7-C' : measured },
        disk: { display: '0.2', item: 'OK', basis: measured },
      },
      firewall: { active: !firewallOff, item: firewallOff ? 'WARNING' : 'OK', basis: firewallOff ? '회귀 기록' : measured },
    });
  });

  it('lowers the memory threshold for the single demonstration without changing the measurement', () => {
    expect(warningResult('mem-low-threshold', 'running')).toMatchObject({
      exit: 0, warningCount: 1, resources: { memory: { raw: 4, threshold: 1, item: 'WARNING' } },
    });
    expect(warningResult('mem-low-threshold', 'stopped')).toMatchObject({ exit: 1, warningCount: 1 });
    expect(warningResult('none', 'running').resources.memory).toMatchObject({ raw: 4, threshold: 10, item: 'OK' });
  });

  it('compares the raw input when CPU rounds down to the displayed threshold', () => {
    const cpu = warningConditions['cpu-rounded'];
    expect(cpu.raw.toFixed(1)).toBe(cpu.displayed);
    expect(Number(cpu.displayed)).toBe(20);
    expect(warningResult('cpu-rounded', 'running').resources.cpu).toMatchObject({ raw: 20.04, display: '20.0', item: 'WARNING' });
    expect(warningConditions['mem-equal'].raw).toBe(10);
    expect(warningResult('mem-equal', 'running').item).toBe('OK');
  });
});

describe('scene 10 — one execution and three outputs', () => {
  it.each([
    ['running', '실측 S6-A', '[2026-11-18 16:20:45]', 'PID:180047', 'CPU:4.2% MEM:4.0% DISK_USED:0.2%', 0, 'HEALTHY'],
    ['stopped', '실측 S6-B', '[2026-11-18 16:25:33]', 'PID:N/A', 'CPU:0.0% MEM:3.3% DISK_USED:0.2%', 1, 'UNHEALTHY'],
  ] as const)('uses the measured %s record', (agent, basis, time, pid, resources, exit, verdict) => {
    const example = recordExamples[agent];
    expect(example).toMatchObject({ fields: [time, pid, resources], basis, exit });
    expect(example.console).toHaveLength(4);
    expect(example.console[2]).toContain(`CPU usage=${resources.split(' ')[0].slice(4)}`);
    expect(example.console[3]).toContain(`result=${verdict} exit=${exit}`);
  });
});

describe('scene 11 — a complete record is independent of exit status', () => {
  const cases: [CronCase, AgentState, boolean, boolean, number, string | null, number | null, string, string][] = [
    ['normal', 'running', true, true, 1, 'number', 0, '해석', '회귀 기록'],
    ['agent-down', 'stopped', true, true, 1, 'N/A', 1, '설정', '실측 S9 모양'],
    ['early-stop', 'running', true, false, 0, null, 2, '회귀 기록', '회귀 기록'],
    ['log-fail', 'running', true, true, 0, null, 2, '회귀 기록', '회귀 기록'],
    ['log-fail', 'stopped', true, true, 0, null, 1, '회귀 기록', '회귀 기록'],
    ['cron-miss', 'running', false, false, 0, null, null, '해석', '해석'],
  ];

  it.each(cases)('%s, Agent %s', (scenario, agent, called, reachedResources, appended, pid, exit, exitBasis, lineBasis) => {
    expect(cronResult(scenario, agent)).toEqual({ called, reachedResources, appended, pid, exit });
    const example = cronMinuteCopy(scenario);
    expect(example).toMatchObject({ called, appended, exitBasis, lineBasis });
    const shownPid = pid === 'number' ? 'PID:<Agent PID>' : pid === 'N/A' ? 'PID:N/A' : null;
    expect(example.pid).toBe(shownPid);
    expect(example.sample).toBe(shownPid ? `[2026-11-18 18:32:··] ${shownPid} CPU:…% MEM:…% DISK_USED:…%` : null);
    if (scenario === 'cron-miss') expect(cronCopy.missDiagnosis).toContain('monitor.log 새 줄 없음 + journal CRON … CMD 없음');
  });
});

describe('scene 11 — measured minutes precede the simulation', () => {
  it.each([
    [0, [], false],
    [1, ['18:26'], false],
    [2, ['18:26', '18:27'], false],
    [3, ['18:26', '18:27', '18:28'], false],
    [4, ['18:26', '18:27', '18:28', '18:29'], false],
    [5, ['18:26', '18:27', '18:28', '18:29', '18:30'], false],
    [6, ['18:26', '18:27', '18:28', '18:29', '18:30', '18:31'], false],
    [7, ['18:26', '18:27', '18:28', '18:29', '18:30', '18:31'], true],
  ] as const)('step %i exposes only the reached slots', (step, observed, showSimulation) => {
    let playback = initialPlayback;
    for (let i = 0; i < step; i++) playback = advancePlayback(playback, { type: 'step' }, cronLastStep);
    expect(cronTimeline(playback.step)).toEqual({ observed, showSimulation });
    expect(playback.phase === 'finished').toBe(showSimulation);
  });
});
