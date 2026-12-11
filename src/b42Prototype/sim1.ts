import { b42Evidence } from './evidenceData';

type MemoryRun = typeof b42Evidence.sim1[number];
export type MemoryLimit = MemoryRun['limit'];

export const memoryOptions = [128, 200, 256, 300, 512] as const;
export const memoryOptionNote = '300 · 512: 같은 조건(80 / false)에서 누수가 아니라 CPU 부하 시나리오가 시작됨 — 5장';

export function findMemoryRun(limit: number | null) {
  return b42Evidence.sim1.find(run => run.limit === limit);
}

type MemoryState = {
  limit: MemoryLimit | null;
  completed: readonly MemoryLimit[];
};

export const initialMemoryState: MemoryState = { limit: null, completed: [] };

export function selectMemoryLimit(state: MemoryState, limit: number): MemoryState {
  const run = findMemoryRun(limit);
  return run && run.limit !== state.limit ? { ...state, limit: run.limit } : state;
}

export function finishMemoryRun(state: MemoryState, run: MemoryRun, step: number): MemoryState {
  if (run.limit !== state.limit || step < run.samples.length || state.completed.includes(run.limit)) return state;
  return { ...state, completed: [...state.completed, run.limit] };
}

export function memoryView(state: MemoryState, step: number) {
  const run = findMemoryRun(state.limit);
  const finished = run !== undefined && step >= run.samples.length;
  return {
    run,
    samples: run?.samples.slice(0, step) ?? [],
    termination: finished ? run : undefined,
    comparisons: b42Evidence.sim1.filter(run => run.limit !== state.limit && state.completed.includes(run.limit)),
    results: b42Evidence.sim1.map(run => ({
      run,
      shown: state.completed.includes(run.limit) || (finished && run.limit === state.limit),
    })),
  };
}

export const memoryXAxisEnd = 35;
