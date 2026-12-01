export type PlaybackState = { step: number; phase: 'idle' | 'playing' | 'paused' | 'finished' };
export const initialPlayback: PlaybackState = { step: 0, phase: 'idle' };

export type PlaybackAction =
  | { type: 'play' | 'pause' | 'tick' | 'step' | 'reset' }
  | { type: 'jump'; step: number };

export function advancePlayback(state: PlaybackState, action: PlaybackAction, lastStep: number): PlaybackState {
  switch (action.type) {
    case 'reset':
      return initialPlayback;
    case 'play':
      return state.step < lastStep ? { ...state, phase: 'playing' } : state;
    case 'pause':
      return state.phase === 'playing' ? { ...state, phase: 'paused' } : state;
    case 'tick':
    case 'step': {
      if (state.step >= lastStep || (action.type === 'tick' && state.phase !== 'playing')) return state;
      const step = state.step + 1;
      const phase = step === lastStep ? 'finished' : action.type === 'tick' ? 'playing' : 'paused';
      return { step, phase };
    }
    case 'jump': {
      const step = Math.max(0, Math.min(action.step, lastStep));
      return { step, phase: step === lastStep ? 'finished' : 'paused' };
    }
  }
}

export const memberships = [
  ['common', 'core'],
  ['common', 'core'],
  ['common'],
] as const;

export const folderGroups = ['common', 'core', 'core'] as const;

export function folderAccess(account: number) {
  const groups: readonly string[] = memberships[account];
  return folderGroups.map(group => groups.includes(group) ? 'rw' : 'denied');
}

export type KeyPath = 'directory' | 'file';
export type BootStatus = 'waiting' | 'pass' | 'fail' | 'skipped';

export function bootLastStep(path: KeyPath) {
  return path === 'file' ? 2 : 5;
}

export function bootStatus(path: KeyPath, step: number, stage: number): BootStatus {
  if (path === 'file' && step >= 2) {
    if (stage === 2) return 'fail';
    if (stage > 2) return 'skipped';
  }
  return stage <= step ? 'pass' : 'waiting';
}

type Check = 'OK' | 'FAIL' | 'PENDING' | 'ERROR' | 'WARNING';

export function monitorExit(checks: readonly Check[]) {
  if (checks.includes('FAIL') || checks.includes('PENDING')) return 1;
  return checks.includes('ERROR') ? 2 : 0;
}

export const healthChecks = {
  running: ['OK', 'OK'],
  stopped: ['FAIL', 'FAIL'],
} as const satisfies Record<string, readonly Check[]>;

export type AgentState = keyof typeof healthChecks;
export const ports = [20022, 15034, 15035, 22] as const;
export type Port = typeof ports[number];

export function connectionResult(port: Port, agent: AgentState) {
  const listener = port === 20022 ? 'sshd' : port === 15034 && agent === 'running' ? 'Agent' : null;
  return {
    allowed: port === 20022 || port === 15034,
    listener,
    tcp: listener ? 'connected' : port === 15034 ? 'refused' : 'failed',
    banner: listener === 'sshd',
    sshAuthentication: port === 20022 ? 'banner-only' : port === 15034 ? 'not-ssh' : 'connection-failed',
  } as const;
}

const normalResources = { cpu: 0.2, memory: 3.1, disk: 0.2 } as const;
export const resourceThresholds = { cpu: 20, memory: 10, disk: 80 } as const;
export const warningConditions = {
  none: { kind: 'baseline', resources: normalResources },
  'mem-equal': { kind: 'memory', raw: 10, displayed: '10.0' },
  'mem-over': { kind: 'memory', raw: 11, displayed: '11.0' },
  'cpu-rounded': { kind: 'cpu', raw: 20.04, displayed: '20.0' },
  'ufw-off': { kind: 'firewall' },
} as const;
export type WarningCondition = keyof typeof warningConditions;

export function warningResult(condition: WarningCondition, agent: AgentState) {
  const input = warningConditions[condition];
  const warning = input.kind === 'firewall' ||
    ('raw' in input && input.raw > resourceThresholds[input.kind]);
  const item = warning ? 'WARNING' : 'OK';
  const checks = healthChecks[agent];
  return { item, checks, exit: monitorExit([...checks, item]) } as const;
}

export const cronCases = ['normal', 'agent-down', 'early-stop', 'log-fail', 'cron-miss'] as const;
export type CronCase = typeof cronCases[number];

export function cronResult(scenario: CronCase, agent: AgentState = 'running') {
  switch (scenario) {
    case 'normal':
      return { called: true, reachedResources: true, appended: 1, pid: 'number', exit: 0 } as const;
    case 'agent-down':
      return { called: true, reachedResources: true, appended: 1, pid: 'N/A', exit: 1 } as const;
    case 'early-stop':
      return { called: true, reachedResources: false, appended: 0, pid: null, exit: 2 } as const;
    case 'log-fail':
      return { called: true, reachedResources: true, appended: 0, pid: null, exit: monitorExit([...healthChecks[agent], 'ERROR']) } as const;
    case 'cron-miss':
      return { called: false, reachedResources: false, appended: 0, pid: null, exit: null } as const;
  }
}

export function cronLineCount(outcomes: readonly CronCase[], elapsedMinutes: number) {
  return outcomes.slice(0, elapsedMinutes).reduce((lines, outcome) => lines + cronResult(outcome).appended, 0);
}

export const rotationBoundary = 9 * 1024 * 1024;

export function rotationResult(bytes: number) {
  const rotated = bytes >= rotationBoundary;
  const archives = rotated ? Array.from({ length: 9 }, (_, index) => index + 1) : [];
  return { rotated, archives };
}
