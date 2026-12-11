import { advancePlayback, initialPlayback, type PlaybackAction, type PlaybackState } from '../b41Pilot/simulation';

export const cpuSteps = 6;
export type CpuSituation = 'A' | 'B';
type Sim2State = { situation: CpuSituation; playback: PlaybackState };
export const initialSim2: Sim2State = { situation: 'A', playback: initialPlayback };

export function advanceSim2(state: Sim2State, action: PlaybackAction | { type: 'situation'; situation: CpuSituation }): Sim2State {
  if (action.type === 'situation') {
    return action.situation === state.situation ? state : { situation: action.situation, playback: initialPlayback };
  }
  return { ...state, playback: advancePlayback(state.playback, action, cpuSteps) };
}

export function cpuModel(situation: CpuSituation, step: number) {
  const jobs = situation === 'A' ? ['A', 'B', 'C'] : ['A'];
  const cores = situation === 'A' ? 1 : 6;
  const slots = Array.from({ length: cpuSteps }, (_, time) => {
    if (time >= step) return null;
    const job = jobs[time % jobs.length];
    return { job, waiting: jobs.filter(candidate => candidate !== job) };
  });
  const complete = step >= cpuSteps;
  return {
    slots,
    cores,
    complete,
    results: complete ? {
      jobs: jobs.map(job => ({
        job,
        percent: 100 * slots.filter(slot => slot?.job === job).length / cpuSteps,
      })),
      system: 100 * slots.filter(Boolean).length / (cores * cpuSteps),
    } : null,
  };
}
