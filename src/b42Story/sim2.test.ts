import { describe, expect, it } from 'vitest';
import { advanceSim2, cpuModel, cpuSteps, initialSim2 } from './sim2';
import { playbackAvailability } from './playback';

describe('SIM-2 조건과 결과', () => {
  it('1. 상황 A, 빈 시간축으로 시작한다', () => {
    expect(initialSim2.situation).toBe('A');
    expect(initialSim2.playback.step).toBe(0);
    expect(cpuModel('A', 0).slots).toEqual([null, null, null, null, null, null]);
    expect(cpuModel('A', 0).results).toBeNull();
  });

  it('2. 첫 칸에서 A가 실행되고 B와 C가 기다린다', () => {
    const state = advanceSim2(initialSim2, { type: 'step' });
    expect(cpuModel('A', state.playback.step).slots[0]).toEqual({ job: 'A', waiting: ['B', 'C'] });
  });

  it('3. 상황 A의 한 CPU를 세 작업이 나눠 쓴다', () => {
    const model = cpuModel('A', cpuSteps);
    expect(model.slots.map(slot => slot?.job)).toEqual(['A', 'B', 'C', 'A', 'B', 'C']);
    expect(model.results?.jobs.map(result => result.percent)).toEqual([100 / 3, 100 / 3, 100 / 3]);
    expect(model.results?.system).toBe(100);
  });

  it('4. 상황 B에서 여섯 CPU 중 CPU 하나만 실행한다', () => {
    const model = cpuModel('B', cpuSteps);
    expect(model.cores).toBe(6);
    expect(model.slots.map(slot => slot?.job)).toEqual(['A', 'A', 'A', 'A', 'A', 'A']);
    expect(model.results?.jobs).toEqual([{ job: 'A', percent: 100 }]);
    expect(model.results?.system).toBeCloseTo(100 / 6);
  });

  it('5. 재생 중 상황을 바꾸면 새 상황의 초기 상태가 된다', () => {
    const playing = advanceSim2(initialSim2, { type: 'play' });
    const running = advanceSim2(playing, { type: 'tick' });
    expect(advanceSim2(running, { type: 'situation', situation: 'B' })).toEqual({
      situation: 'B', playback: { phase: 'idle', step: 0 },
    });
  });

  it('6. 동작 줄이기에서는 수동 한 단계와 끝으로 이동이 가능하다', () => {
    expect(playbackAvailability(0, cpuSteps, true)).toEqual({ canAdvance: true, canPlay: false });
    expect(advanceSim2(initialSim2, { type: 'step' }).playback.step).toBe(1);
    expect(advanceSim2(initialSim2, { type: 'jump', step: cpuSteps }).playback.step).toBe(6);
  });
});
