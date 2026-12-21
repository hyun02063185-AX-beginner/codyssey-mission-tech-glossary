export type PlaybackState = { step: number; phase: 'idle' | 'playing' | 'paused' | 'finished' };
export const initialPlayback: PlaybackState = { step: 0, phase: 'idle' };

export type PlaybackAction =
  | { type: 'play' | 'replay' | 'pause' | 'tick' | 'step' | 'reset' }
  | { type: 'jump'; step: number };

export function advancePlayback(state: PlaybackState, action: PlaybackAction, lastStep: number): PlaybackState {
  switch (action.type) {
    case 'reset':
      return initialPlayback;
    case 'play':
      return state.step < lastStep ? { ...state, phase: 'playing' } : state;
    case 'replay':
      return { step: 0, phase: 'playing' };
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

export const commandZones = ['A', 'B', 'C', 'D'] as const;
type CommandZone = typeof commandZones[number];
export type CommandView = 'all' | CommandZone;

export function commandView(view: CommandView): readonly CommandZone[] {
  return view === 'all' ? commandZones : [view];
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

type Check = 'OK' | 'FAIL' | 'PENDING' | 'ERROR' | 'WARNING' | 'UNKNOWN';

export function monitorVerdict(checks: readonly Check[]) {
  const counts = { fail: 0, pending: 0, error: 0 };
  for (const check of checks) {
    if (check === 'FAIL') counts.fail++;
    if (check === 'PENDING') counts.pending++;
    if (check === 'ERROR') counts.error++;
  }
  if (counts.fail || counts.pending) return { counts, ladder: 'v1', exit: 1 } as const;
  if (counts.error) return { counts, ladder: 'v2', exit: 2 } as const;
  return { counts, ladder: 'v3', exit: 0 } as const;
}

export function monitorExit(checks: readonly Check[]) {
  return monitorVerdict(checks).exit;
}

export const healthChecks = {
  running: ['OK', 'OK'],
  stopped: ['FAIL', 'FAIL'],
} as const satisfies Record<string, readonly Check[]>;

export type AgentState = keyof typeof healthChecks;
export const ports = [20022, 15034, 15035, 22] as const;
export type Port = typeof ports[number];

export function connectionResult(port: Port, agent: AgentState) {
  const allowed = port === 20022 || port === 15034;
  const listener = port === 20022 ? 'sshd' : port === 15034 && agent === 'running' ? 'Agent' : null;
  const banner = listener === 'sshd';
  const reach = !allowed ? 1 : !listener ? 2 : banner ? 4 : 3;
  return {
    allowed,
    listener,
    tcp: listener ? 'connected' : port === 15034 ? 'refused' : 'failed',
    banner,
    reach,
    sshAuthentication: port === 20022 ? 'banner-only' : port === 15034 ? 'not-ssh' : 'connection-failed',
  } as const;
}

const measuredResources = {
  running: { cpu: 4.2, memory: 4.0, disk: 0.2 },
  stopped: { cpu: 0.0, memory: 3.3, disk: 0.2 },
} as const;
export const monitorMeasurements = { running: '실측 S6-A', stopped: '실측 S6-B' } as const;
export const resourceThresholds = { cpu: 20, memory: 10, disk: 80 } as const;
export const warningConditions = {
  none: { kind: 'baseline' },
  'mem-low-threshold': { kind: 'threshold' },
  'mem-equal': { kind: 'memory', raw: 10, displayed: '10.0', basis: '시험 입력 S7-C' },
  'mem-over': { kind: 'memory', raw: 11, displayed: '11.0', basis: '시험 입력 S7-C' },
  'cpu-rounded': { kind: 'cpu', raw: 20.04, displayed: '20.0', basis: '시험 입력 S7-D' },
  'ufw-off': { kind: 'firewall' },
} as const;
export type WarningCondition = keyof typeof warningConditions;

export function warningResult(condition: WarningCondition, agent: AgentState) {
  const input = warningConditions[condition];
  const measured = monitorMeasurements[agent];
  function resource(name: keyof typeof resourceThresholds) {
    const trial = input.kind === name && 'raw' in input ? input : undefined;
    const raw = trial?.raw ?? measuredResources[agent][name];
    const threshold = condition === 'mem-low-threshold' && name === 'memory' ? 1 : resourceThresholds[name];
    return {
      raw,
      threshold,
      display: trial?.displayed ?? raw.toFixed(1),
      item: raw > threshold ? 'WARNING' : 'OK',
      basis: trial?.basis ?? measured,
    } as const;
  }
  const resources = { cpu: resource('cpu'), memory: resource('memory'), disk: resource('disk') };
  const firewall = input.kind === 'firewall'
    ? { active: false, item: 'WARNING', basis: '회귀 기록' } as const
    : { active: true, item: 'OK', basis: measured } as const;
  const warningCount = [...Object.values(resources), firewall].filter(check => check.item === 'WARNING').length;
  const item = warningCount > 0 ? 'WARNING' : 'OK';
  const checks = healthChecks[agent];
  const basis = condition === 'none' ? measured : condition === 'ufw-off' && agent === 'running' ? '회귀 기록' : '해석';
  return { item, checks, resources, firewall, warningCount, basis, ...monitorVerdict([...checks, item]) } as const;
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

export const cronObservedMinutes = ['18:26', '18:27', '18:28', '18:29', '18:30', '18:31'] as const;
export const cronLastStep = cronObservedMinutes.length + 1;

export function cronTimeline(step: number) {
  return {
    observed: cronObservedMinutes.slice(0, Math.max(0, step)),
    showSimulation: step >= cronLastStep,
  };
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

export type RotationMode = 'operation' | 'isolated';
export type RotationSize = 'under' | 'boundary';
export const rotationSlots = Array.from({ length: 10 }, (_, index) => index);

export function rotationScene(mode: RotationMode, size: RotationSize) {
  const isolated = mode === 'isolated';
  const bytes = isolated ? rotationBoundary - (size === 'under' ? 1 : 0) : 173_897;
  const { rotated } = rotationResult(bytes);
  const comparison = isolated ? {
    rows: rotationSlots.map(before => ({
      before,
      after: rotated ? before === 9 ? null : before + 1 : before,
    })),
    newActive: rotated,
  } : null;
  return { bytes, rotated, comparison };
}

export type RotationView = 'fill' | 'cycle';
export const rotationFillLastStep = 20;
export const rotationFillMonthsPerBatch = 3;

// Concept sequence from an empty log: odd steps fill the active log to the 9 MiB boundary,
// even steps rotate it. Batch k is the k-th 9 MiB of records; it moves .1 → .9 and is deleted
// by the 10th rotation, which keeps at most 10 files (active + 9 archives).
export function rotationFill(step: number) {
  const current = Math.max(0, Math.min(Math.trunc(step), rotationFillLastStep));
  const rotations = Math.floor(current / 2);
  const filled = current % 2 === 1;
  const archives = rotationSlots.slice(1).map(slot => {
    const batch = rotations - slot + 1;
    return batch >= 1 ? batch : null;
  });
  const deleted = !filled && rotations >= 10 ? rotations - 9 : null;
  return {
    step: current,
    rotations,
    filled,
    active: rotations + 1,
    archives,
    deleted,
    moved: !filled && rotations > 0,
    files: 1 + archives.filter(batch => batch !== null).length,
    estimatedMonths: (rotations + (filled ? 1 : 0)) * rotationFillMonthsPerBatch,
  };
}

const recapHighlights = {
  '1': [1, 2, 3, 4],
  '2': [5, 6],
  '3': [7, 8, 9],
  '4': [10, 11],
} as const;
export type RecapChoice = 'all' | keyof typeof recapHighlights;

export function recapSelection(choice: RecapChoice): readonly number[] | null {
  return choice === 'all' ? null : recapHighlights[choice];
}
