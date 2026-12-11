import { describe, expect, it } from 'vitest';
import { schedule } from './sq2';

describe('SQ-2 조건과 결과', () => {
  it('1. FCFS는 A부터 도착 순으로 각 작업을 끝낸다', () => {
    const outcome = schedule('FCFS');
    expect(outcome.slots.join('')).toBe('AAAAABBBBBCCCCC');
    expect(outcome.results.map(job => job.completion)).toEqual([5, 10, 15]);
    expect(outcome.averageWaiting).toBe(5);
    expect(outcome.averageResponse).toBe(5);
  });

  it('2. Round-Robin은 두 칸씩 번갈아 실행하고 마지막에 한 칸씩 남는다', () => {
    const outcome = schedule('Round-Robin');
    expect(outcome.slots.join('')).toBe('AABBCCAABBCCABC');
    expect(outcome.results.map(job => job.completion)).toEqual([13, 14, 15]);
    expect(outcome.averageWaiting).toBe(9);
    expect(outcome.averageResponse).toBe(2);
  });

  it('3. 비선점 Priority는 우선순위 C, B, A 순서로 실행한다', () => {
    const outcome = schedule('Priority');
    expect(outcome.slots.join('')).toBe('CCCCCBBBBBAAAAA');
    expect(outcome.results.map(job => job.completion)).toEqual([15, 10, 5]);
    expect(outcome.averageWaiting).toBe(5);
    expect(outcome.averageResponse).toBe(5);
  });
});
