import type { MethodId } from './preventionCopy';

/** 한 칸이 끝난 상태. held 가진 자원 · waits 기다리는 자원 */
export type Cell = {
  kind: 'idle' | 'hold' | 'work' | 'wait' | 'back' | 'done';
  held: readonly string[]; waits: readonly string[]; returned?: string;
};
export type Simulation = { one: readonly Cell[]; two: readonly Cell[]; start: number; last: number; split?: boolean };

export const cellCount = 10;
const idle: Cell = { kind: 'idle', held: [], waits: [] };
const done: Cell = { kind: 'done', held: [], waits: [] };
const hold = (...held: string[]): Cell => ({ kind: 'hold', held, waits: [] });
const work = (...held: string[]): Cell => ({ kind: 'work', held, waits: [] });
const wait = (held: string[], waits: string[]): Cell => ({ kind: 'wait', held, waits });
const back = (returned: string): Cell => ({ kind: 'back', held: [], waits: [], returned });
/** 마지막 상태가 끝까지 이어진다. */
const fill = (...cells: Cell[]) => [...cells, ...Array<Cell>(cellCount - cells.length).fill(cells[cells.length - 1])];

export const simulations: Record<MethodId, Simulation> = {
  none: { start: 4, last: 6,
    one: fill(hold('A'), hold('A'), wait(['A'], ['B'])),
    two: fill(idle, hold('B'), hold('B'), wait(['B'], ['A'])) },
  split: { start: 3, last: 5, split: true,
    one: fill(hold('A₁'), hold('A₁'), work('A₁', 'B₁'), done),
    two: fill(idle, hold('B₂'), hold('B₂'), work('A₂', 'B₂'), done) },
  batch: { start: 2, last: 7,
    one: fill(hold('A', 'B'), hold('A', 'B'), work('A', 'B'), done),
    two: fill(idle, wait([], ['A', 'B']), wait([], ['A', 'B']), hold('A', 'B'), hold('A', 'B'), work('A', 'B'), done) },
  rollback: { start: 3, last: 8,
    one: fill(hold('A'), hold('A'), back('A'), wait([], ['A']), hold('A'), hold('A'), work('A', 'B'), done),
    two: fill(idle, hold('B'), hold('B'), work('A', 'B'), done) },
  order: { start: 3, last: 7,
    one: fill(hold('A'), hold('A'), work('A', 'B'), done),
    two: fill(idle, wait([], ['A']), wait([], ['A']), hold('A'), hold('A'), work('A', 'B'), done) },
  recover: { start: 5, last: 10,
    one: fill(hold('A'), hold('A'), wait(['A'], ['B']), wait(['A'], ['B']), back('A'), wait([], ['A']), hold('A'), hold('A'), work('A', 'B'), done),
    two: fill(idle, hold('B'), hold('B'), wait(['B'], ['A']), wait(['B'], ['A']), work('A', 'B'), done) },
};

export const methodIds = Object.keys(simulations) as MethodId[];

export function isCycle({ one, two }: Simulation, step: number) {
  const a = one[step - 1], b = two[step - 1];
  return a.waits.some(name => b.held.includes(name)) && b.waits.some(name => a.held.includes(name));
}
export function finishedAt({ one, two }: Simulation) {
  const index = one.findIndex((cell, i) => cell.kind === 'done' && two[i].kind === 'done');
  return index < 0 ? null : index + 1;
}
export function countCells({ one, two }: Simulation, kind: Cell['kind']) {
  return [...one, ...two].filter(cell => cell.kind === kind).length;
}
export function cellWords({ kind, held, waits, returned }: Cell): readonly [string, string] {
  if (kind === 'idle') return ['시작 전', ''];
  if (kind === 'done') return ['완료', ''];
  if (kind === 'back') return ['되돌림', returned + ' 반납'];
  if (kind === 'wait') return [held.length ? held.join(' · ') + ' 확보' : '가진 것 없음', waits.join(' · ') + ' 대기'];
  return [held.join(' · ') + ' 확보', kind === 'work' ? '작업' : '준비'];
}
/** 관계도 가운데에 적는 결과 */
export function verdict(id: MethodId, step: number): readonly [string, string] {
  const simulation = simulations[id];
  const now = [simulation.one[step - 1], simulation.two[step - 1]];
  if (isCycle(simulation, step)) return ['교착상태', '순환 대기'];
  if (now.every(cell => cell.kind === 'done')) return ['모두 완료', ''];
  if (now.some(cell => cell.kind === 'back')) return ['되돌림', id === 'recover' ? '고리를 푼 뒤' : '고리가 생기기 전'];
  if (!now.some(cell => cell.kind === 'wait')) return ['', ''];
  // 다음 칸에 고리가 닫히는 상황을 "기다리면 풀린다"로 적지 않는다.
  return step < cellCount && isCycle(simulation, step + 1)
    ? ['고리가 열려 있다', '작업 2도 기다리면 닫힌다'] : ['고리 없음', '기다리면 풀린다'];
}
