import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { advancePlayback, initialPlayback } from '../b41Pilot/simulation';
import { RssChart } from './figures';
import { playbackAvailability } from './playback';
import {
  findMemoryRun, finishMemoryRun, initialMemoryState, memoryOptionNote, memoryOptions, memoryView,
  selectMemoryLimit, type MemoryLimit,
} from './sim1';

function complete(limit: MemoryLimit, memory = initialMemoryState) {
  const run = findMemoryRun(limit)!;
  const selected = selectMemoryLimit(memory, limit);
  const step = advancePlayback(initialPlayback, { type: 'jump', step: run.samples.length }, run.samples.length).step;
  return finishMemoryRun(selected, run, step);
}

describe('SIM-1 보호 한도', () => {
  it('1. starts without a limit, plotted samples, results, or playback', () => {
    const view = memoryView(initialMemoryState, 0);
    expect(view.run).toBeUndefined();
    expect(view.samples).toEqual([]);
    expect(view.results.map(result => result.shown)).toEqual([false, false, false]);
    expect(playbackAvailability(0, 0, false).canPlay).toBe(false);
  });

  it.each([
    { row: 2, limit: 128, first: 18_348, last: 146_368, guard: '150MB >= 128MB', duration: 17_467 },
    { row: 3, limit: 200, first: 18_456, last: 197_684, guard: '200MB >= 200MB', duration: 23_480 },
    { row: 4, limit: 256, first: 18_424, last: 274_464, guard: '275MB >= 256MB', duration: 32_709 },
  ] as const)('$row. displays the recorded samples, Heap guard, and exact duration for $limit',
    ({ row, limit, first, last, guard, duration }) => {
      const run = findMemoryRun(limit)!;
      const memory = selectMemoryLimit(initialMemoryState, limit);
      const playing = advancePlayback(initialPlayback, { type: 'play' }, run.samples.length);
      const ended = row === 4
        ? advancePlayback(initialPlayback, { type: 'jump', step: run.samples.length }, run.samples.length)
        : run.samples.reduce(state => advancePlayback(state, { type: 'tick' }, run.samples.length), playing);
      expect(ended.phase).toBe('finished');
      expect(memoryView(memory, 1).samples).toEqual([run.samples[0]]);
      expect(memoryView(memory, ended.step - 1).termination).toBeUndefined();
      const view = memoryView(memory, ended.step);
      expect(view.samples[0][1]).toBe(first);
      expect(view.samples.at(-1)?.[1]).toBe(last);
      expect(view.termination?.guard[0].text).toContain(guard);
      expect(view.termination?.guard).toHaveLength(2);
      expect(view.termination?.durationMs).toBe(duration);
    },
  );

  it('4a. overlays finished runs on the same axis and labels each termination', () => {
    const memory = complete(256, complete(200, complete(128)));
    const run = findMemoryRun(256)!;
    const view = memoryView(memory, run.samples.length);
    expect(view.comparisons.map(({ limit }) => limit)).toEqual([128, 200]);
    expect(view.comparisons[0].samples[0][0]).toBe(0.217);
    expect(view.samples[0][0]).toBe(0.215);
    const chart = renderToStaticMarkup(createElement(RssChart, {
      label: 'worker RSS',
      series: [
        { samples: view.samples, variant: 'measured', termination: view.termination },
        ...view.comparisons.map(run => ({
          samples: run.samples,
          variant: `comparison-${run.limit}` as const,
          termination: run,
        })),
      ],
    }));
    expect(chart).toContain('b42-series-comparison-128');
    expect(chart).toContain('b42-series-comparison-200');
    expect(chart.match(/class="b42-end-mark"/g)).toHaveLength(3);
    expect(chart).toContain('128 · 17.467초');
    expect(chart).toContain('200 · 23.480초');
    expect(chart).toContain('256 · 32.709초');
  });

  it('5. lists 300 and 512 as unavailable and exposes the reason before selection', () => {
    expect(memoryOptions.filter(limit => !findMemoryRun(limit))).toEqual([300, 512]);
    expect(selectMemoryLimit(initialMemoryState, 300)).toBe(initialMemoryState);
    expect(selectMemoryLimit(initialMemoryState, 512)).toBe(initialMemoryState);
    expect(memoryOptionNote).toContain('CPU 부하 시나리오');
  });

  it('6. preserves ascending measured durations after playing all three runs', () => {
    const memory = complete(256, complete(200, complete(128)));
    const view = memoryView(memory, 0);
    expect(view.results.filter(result => result.shown).map(({ run }) => run.durationMs))
      .toEqual([17_467, 23_480, 32_709]);
  });

  it('7. discards an unfinished run on selection, saves completed curves, and clears all on reset', () => {
    const memory = selectMemoryLimit(complete(128), 200);
    const run = findMemoryRun(200)!;
    const playing = advancePlayback(initialPlayback, { type: 'play' }, run.samples.length);
    const progress = advancePlayback(playing, { type: 'tick' }, run.samples.length);
    expect(finishMemoryRun(memory, run, progress.step)).toBe(memory);
    const switched = selectMemoryLimit(memory, 256);
    const reset = advancePlayback(progress, { type: 'reset' }, run.samples.length);
    expect(reset).toEqual(initialPlayback);
    expect(memoryView(switched, reset.step).samples).toEqual([]);
    expect(memoryView(switched, reset.step).comparisons.map(({ limit }) => limit)).toEqual([128]);
    expect(memoryView(initialMemoryState, reset.step).comparisons).toEqual([]);
  });

  it('8. disables only automatic playback in reduced motion while a run is selected', () => {
    const last = findMemoryRun(128)!.samples.length;
    expect(playbackAvailability(0, last, true)).toEqual({ canAdvance: true, canPlay: false });
    expect(advancePlayback(initialPlayback, { type: 'step' }, last).step).toBe(1);
    expect(advancePlayback(initialPlayback, { type: 'jump', step: last }, last).step).toBe(last);
  });

  it('9. draws the RSS plot without Heap threshold labels at any playback step', () => {
    const run = findMemoryRun(128)!;
    const memory = selectMemoryLimit(initialMemoryState, run.limit);
    for (const step of [0, 1, run.samples.length - 1, run.samples.length]) {
      const view = memoryView(memory, step);
      const termination = view.termination;
      const chart = renderToStaticMarkup(createElement(RssChart, {
        label: 'worker RSS',
        series: [{ samples: view.samples, variant: 'measured', termination }],
      }));
      expect(chart).not.toMatch(/Heap|\bMB\b|limit exceeded/);
      expect(chart.match(/<line\b/g)).toHaveLength(termination ? 8 : 7);
    }
    expect(memoryView(memory, run.samples.length).termination?.guard[0].text).toContain('128MB');
  });
});
