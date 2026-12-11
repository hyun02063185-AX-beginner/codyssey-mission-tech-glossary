export const schedulingMethods = ['FCFS', 'Round-Robin', 'Priority'] as const;
export type SchedulingMethod = typeof schedulingMethods[number];
export type Job = 'A' | 'B' | 'C';

export const jobs = [
  { id: 'A', burst: 5, priority: 1 },
  { id: 'B', burst: 5, priority: 2 },
  { id: 'C', burst: 5, priority: 3 },
] as const;
export const roundRobinQuantum = 2;

export function schedule(method: SchedulingMethod) {
  const queue = jobs.map(job => ({ ...job, remaining: Number(job.burst) }));
  if (method === 'Priority') queue.sort((first, second) => second.priority - first.priority);

  const slots: Job[] = [];
  const segments: { job: Job; start: number; end: number }[] = [];
  const firstRun: Partial<Record<Job, number>> = {};
  const completion: Partial<Record<Job, number>> = {};
  while (queue.length > 0) {
    const job = queue.shift()!;
    const slice = method === 'Round-Robin' ? Math.min(job.remaining, roundRobinQuantum) : job.remaining;
    const start = slots.length;
    firstRun[job.id] ??= start;
    for (let i = 0; i < slice; i++) slots.push(job.id);
    segments.push({ job: job.id, start, end: slots.length });
    job.remaining -= slice;
    if (job.remaining > 0) queue.push(job);
    else completion[job.id] = slots.length;
  }

  const results = jobs.map(({ id, burst }) => ({
    job: id, completion: completion[id]!, waiting: completion[id]! - burst, response: firstRun[id]!,
  }));
  const averageWaiting = results.reduce((sum, result) => sum + result.waiting, 0) / results.length;
  const averageResponse = results.reduce((sum, result) => sum + result.response, 0) / results.length;
  return { slots, segments, results, averageWaiting, averageResponse };
}

export const scheduleSteps = jobs.reduce((total, job) => total + job.burst, 0);
