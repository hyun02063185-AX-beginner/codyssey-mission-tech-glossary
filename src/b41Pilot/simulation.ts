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

export const cronCases = {
  normal: { called: true, appended: 1, exit: 0 },
  missing: { called: true, appended: 1, exit: 1 },
  early: { called: true, appended: 0, exit: 2 },
  missed: { called: false, appended: 0, exit: null },
} as const;
export type CronCase = keyof typeof cronCases;

export function cronLineCount(outcomes: readonly CronCase[], elapsedMinutes: number) {
  return outcomes.slice(0, elapsedMinutes).reduce((lines, outcome) => lines + cronCases[outcome].appended, 0);
}

export const rotationBoundary = 9 * 1024 * 1024;

export function rotationResult(bytes: number) {
  const rotated = bytes >= rotationBoundary;
  const archives = rotated ? Array.from({ length: 9 }, (_, index) => index + 1) : [];
  return { rotated, archives };
}
