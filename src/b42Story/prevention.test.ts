import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m08/story-dp-content-v0.2.md?raw';
import { deepScreens } from './navigation';
import { compareRows, conditions, methodCopy, preventionCopy } from './preventionCopy';
import { cellCount, cellWords, countCells, finishedAt, isCycle, methodIds, simulations, verdict } from './preventionState';

const section = (id: string) => manuscript.match(new RegExp('^## ' + id + '\\. .+\\r?\\n([\\s\\S]*?)(?=^## )', 'm'))![1];
const field = (body: string, label: string) => body.match(new RegExp('^- ' + label + ': (.+)$', 'm'))?.[1].trimEnd();
const rows = (body: string) => body.split('\n').filter(line => line.startsWith('|') && !/^\|\s*---/.test(line)).slice(1)
  .map(line => line.trim().slice(1, -1).split('|').map(cell => cell.trim()));

describe('B4-2 deadlock screens match the final manuscript', () => {
  it.each(deepScreens)('%s keeps every sentence', id => {
    const body = section(id), copy = preventionCopy[id];
    expect(manuscript).toContain(`## ${id}. ${copy.title}\n`);
    expect([copy.lead, copy.mark, copy.caution, copy.next]).toEqual(['핵심', '표식', '주의', '다음 단계'].map(label => field(body, label)));
    const steps = [...body.matchAll(/^### 단계 \d+\. (.+)\r?\n\r?\n- 설명: (.+)$/gm)].map(match => ({ title: match[1], description: match[2] }));
    expect(copy.steps).toEqual(id === 'DP-3' ? [{ title: '', description: field(body, '설명') }] : steps);
    const explanation = body.split('**P (설명 패널)**')[1];
    expect(copy.explanation).toEqual([...explanation.matchAll(/^- (.+)$/gm)].map(match => match[1].replaceAll('**', '')));
  });
  it('keeps the comparison, condition and method tables', () => {
    expect(compareRows).toEqual(rows(section('DP-1')));
    expect(conditions).toEqual(rows(section('DP-2')));
    const body = section('DP-3');
    const fit = Object.fromEntries(rows(body.split('### 비교표')[1].split('### 시뮬레이션')[0]));
    const blocks = [...body.matchAll(/^### 방법 (.+)\r?\n\r?\n([\s\S]*?)(?=^### )/gm)];
    expect(blocks.map(block => block[1])).toEqual(methodIds.map(id => methodCopy[id].name));
    for (const [index, id] of methodIds.entries()) {
      const copy = methodCopy[id], block = blocks[index][2];
      expect(copy.condition).toBe(field(block, '없애는 조건'));
      expect(copy.kind).toBe(field(block, '구분'));
      expect(copy.fit).toBe(fit[copy.name]);
      expect(copy.text).toEqual(['규칙', '결과', '장점', '한계'].flatMap(label => field(block, label) ? [[label, field(block, label)]] : []));
    }
  });
});

describe('deadlock prevention simulation', () => {
  it('never lets two tasks hold the same resource', () => {
    for (const id of methodIds) for (let i = 0; i < cellCount; i++) {
      const { one, two } = simulations[id];
      expect(one).toHaveLength(cellCount); expect(two).toHaveLength(cellCount);
      expect(one[i].held.filter(name => two[i].held.includes(name)), `${id} ${i + 1}칸`).toEqual([]);
    }
  });
  it('closes the ring only without prevention and before recovery', () => {
    const cycles = (id: typeof methodIds[number]) => Array.from({ length: cellCount }, (_, i) => i + 1).filter(step => isCycle(simulations[id], step));
    expect(cycles('none')).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(cycles('recover')).toEqual([4]);
    for (const id of ['split', 'batch', 'rollback', 'order'] as const) expect(cycles(id)).toEqual([]);
  });
  it('gives the finish, wait and rollback counts shown in the explanation', () => {
    expect(methodIds.map(id => finishedAt(simulations[id]))).toEqual([null, 5, 7, 8, 7, 10]);
    expect(methodIds.slice(1).map(id => countCells(simulations[id], 'wait'))).toEqual([0, 2, 1, 2, 5]);
    expect(methodIds.slice(1).map(id => countCells(simulations[id], 'back'))).toEqual([0, 0, 1, 0, 1]);
  });
  it('does not call a ring that is about to close harmless', () => {
    for (const id of ['none', 'recover'] as const) expect(verdict(id, 3)).toEqual(['고리가 열려 있다', '작업 2도 기다리면 닫힌다']);
    for (const id of methodIds) for (let step = 1; step < cellCount; step++) {
      if (isCycle(simulations[id], step + 1) && !isCycle(simulations[id], step)) expect(verdict(id, step)[0]).toBe('고리가 열려 있다');
    }
    expect(verdict('recover', 5)).toEqual(['되돌림', '고리를 푼 뒤']);
    expect(verdict('rollback', 3)).toEqual(['되돌림', '고리가 생기기 전']);
    expect(cellWords(simulations.batch.two[1])).toEqual(['가진 것 없음', 'A · B 대기']);
  });
});
