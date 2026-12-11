import { b42Evidence } from './evidenceData';

export const deadlockSteps = b42Evidence.deadlock.steps;

export type LockNode = 'T1' | 'T2' | 'A' | 'B';
export type LockEdge = {
  from: LockNode;
  to: LockNode;
  kind: 'held' | 'waiting';
};

const logEdges: readonly LockEdge[] = [
  { from: 'A', to: 'T1', kind: 'held' },
  { from: 'B', to: 'T2', kind: 'held' },
  { from: 'T1', to: 'B', kind: 'waiting' },
  { from: 'T2', to: 'A', kind: 'waiting' },
];

export const deadlockConditions = ['상호 배제', '점유 대기', '비선점', '순환 대기'] as const;

export function deadlockView(step: number) {
  const cycle = step >= deadlockSteps.length;
  return {
    edges: logEdges.slice(0, step),
    log: deadlockSteps[step - 1],
    cycle,
    conditions: cycle ? deadlockConditions : [],
  };
}
