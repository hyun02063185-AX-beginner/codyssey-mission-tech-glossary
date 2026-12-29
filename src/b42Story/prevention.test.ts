import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m08/story-r4-content-v0.1.md?raw';
import { compareRows, conditions, methodCopy, theoryCopy, evidenceCombination, preventionNotes } from './preventionCopy';
import { cellCount, cellWords, countCells, finishedAt, isCycle, methodIds, simulations, verdict } from './preventionState';

const section = (id: string) => manuscript.match(new RegExp('^## ' + id + '\\. .+\\r?\\n([\\s\\S]*?)(?=^## )', 'm'))![1];
const field = (body: string, label: string) => body.match(new RegExp('^- ' + label + ': (.+)$', 'm'))?.[1].trimEnd();
const rows = (body: string) => body.split('\n').filter(line => line.startsWith('|') && !/^\|\s*---/.test(line)).slice(1)
  .map(line => line.trim().slice(1, -1).split('|').map(cell => cell.trim()));

describe('B4-2 integrated theory and evidence copy', () => {
  it('matches the R4 views, step descriptions and comparison tables', () => {
    const sharing = section('9').split('### 공유 방식 비교표')[1];
    expect(compareRows).toEqual(rows(sharing));
    const dining = section('10').split('### 보기 · 식사하는 철학자들')[1].split('### 보기 · 프로세스')[0];
    expect(theoryCopy.dining.mark).toBe(field(dining, '표식'));
    expect(theoryCopy.dining.caution).toBe(field(dining, '주의'));
    expect(theoryCopy.dining.steps).toEqual([...dining.matchAll(/^#### 철학자 단계 \d+\. (.+)\r?\n\r?\n- 설명: (.+)$/gm)].map(match => ({ title: match[1], description: match[2] })));
    expect(conditions).toEqual(rows(dining));
    const process = section('10').split('### 보기 · 프로세스 사이의 교착상태')[1];
    expect(Object.values(theoryCopy.process)).toEqual(['표식', '제목', '설명', '주의'].map(label => field(process, label)));
    const body = section('12');
    const prevention = body.split('### 보기 · 예방 시뮬레이션')[1].split('### 방법 예방 없음')[0];
    const comparison = body.split('### 방법 비교표')[1].split('### 시뮬레이션')[0];
    const temporaryTitle = '임시 조치 · 실측';
    const fundamentalTitle = '근본 해결 · 이론적 제안';
    expect(theoryCopy.prevention).toEqual({
      mark: field(prevention, '표식'),
      description: field(prevention, '설명'),
      temporaryTitle,
      temporary: field(prevention, temporaryTitle),
      fundamentalTitle,
      fundamental: field(prevention, fundamentalTitle),
      comparisonTitle: field(comparison, '제목'),
      comparisonDescription: field(comparison, '설명'),
      caution: field(prevention, '주의'),
    });
    expect(preventionNotes).toEqual([...body.split('### 시뮬레이션 보충 설명')[1].matchAll(/^- (.+)$/gm)].map(match => match[1]));
    const fit = Object.fromEntries(rows(comparison));
    const blocks = [...body.matchAll(/^### 방법 (?!비교표)(.+)\r?\n\r?\n([\s\S]*?)(?=^### )/gm)];
    expect(blocks.map(block => block[1])).toEqual(methodIds.map(id => methodCopy[id].name));
    for (const [index, id] of methodIds.entries()) {
      const copy = methodCopy[id], block = blocks[index][2];
      expect(copy.condition).toBe(field(block, '없애는 조건'));
      expect(copy.kind).toBe(field(block, '구분'));
      expect(copy.fit).toBe(fit[copy.name]);
      expect(copy.text).toEqual(['규칙', '결과', '장점', '한계'].flatMap(label => field(block, label) ? [[label, field(block, label)]] : []));
    }
  });

  it('matches the evidence combination and its limits', () => {
    const body = section('11').split('### 단계 4.')[1];
    expect(evidenceCombination.rows).toEqual(rows(body));
    expect([evidenceCombination.connection, evidenceCombination.inference, evidenceCombination.limit]).toEqual(['결합', '추론', '한계'].map(label => field(body, label)));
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
